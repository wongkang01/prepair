"""prepair's drill harness: runs inside Pyodide, one interpreter per worker thread.

The worker imports this module next to the content checker's own runner, `pyrun`
(scripts/content/pyrun.py), and calls `handle(job_json)` for each job, which returns JSON. A
checkpoint value, a stdout comparison and a forbidden word therefore mean exactly what they mean
in `bun run content:check`. Job kinds:

- run: run a program as __main__ and report stdout, stderr and the exception, with a traceback
  limited to the program's own files. Player code and content programs alike.
- trace: run a content program with probes through pyrun.run_job (trusted content only).
- test: one hidden test's call against a solution, in a fresh namespace, as the checker runs it.
  The job carries only the setup and the call: the expected value and the reference solution
  never enter an interpreter that runs player code. It reports the returned value, encoded with
  exact builtin types only, or the exception raised.
- compare: encoded returned values against the tests' expected values, with ==, as the checker
  compares them. Runs in a content interpreter, so player code cannot reach the verdict.
- names: the top-level names a reference solution defines that shadow a builtin.
- check: the forbidden words a solution uses, and its first file that does not compile.
- values: typed checkpoint answers against recorded expected values, with pyrun.same_value.

Timeouts come from outside: the worker's interrupt buffer raises KeyboardInterrupt, and the
pool kills the worker when that does not end the job. Output past OUTPUT_LIMIT characters is
dropped, so printing in a loop cannot grow memory.
"""

import ast
import builtins
import collections
import contextlib
import importlib.machinery
import io
import json
import math
import os
import py_compile
import re
import shutil
import sys
import tempfile
import traceback

import pyrun

OUTPUT_LIMIT = 64 * 1024
RECURSION_LIMIT = 3000  # As in pyrun.main, so deep recursion means the same in both.
TRACEBACK_FRAMES = 30
HOME = os.getcwd()

# The builtins as they were before any player code ran. Player code may assign to `builtins`;
# each test starts from this copy, and expected values are evaluated against it.
PRISTINE = dict(builtins.__dict__)


class Capped(io.TextIOBase):
    """A text sink that keeps the first `limit` characters and drops the rest."""

    def __init__(self, limit=OUTPUT_LIMIT):
        self.parts = []
        self.size = 0
        self.limit = limit
        self.truncated = False

    def writable(self):
        return True

    def write(self, s):
        if not isinstance(s, str):
            raise TypeError(f"write() argument must be str, not {type(s).__name__}")
        room = self.limit - self.size
        if len(s) > room:
            self.truncated = True
            s = s[: max(room, 0)]
        if s:
            self.parts.append(s)
            self.size += len(s)
        return len(s)

    def value(self):
        return "".join(self.parts)


# ---------------------------------------------------------------------------------------------
# A fresh directory per job, and the interpreter state each job starts from


class Workspace:
    """Writes a job's files to a new directory, puts it first on sys.path and makes it the
    working directory; on exit removes it and every module imported from it."""

    def __init__(self, files):
        self.files = files

    def __enter__(self):
        self.root = os.path.realpath(tempfile.mkdtemp(prefix="job-")) + os.sep
        self.sources = pyrun.write_files(self.root, self.files)
        sys.path.insert(0, self.root)
        os.chdir(self.root)
        return self

    def __exit__(self, *exc):
        os.chdir(HOME)
        if self.root in sys.path:
            sys.path.remove(self.root)
        for name in list(sys.modules):
            if (getattr(sys.modules[name], "__file__", None) or "").startswith(self.root):
                del sys.modules[name]
        shutil.rmtree(self.root, ignore_errors=True)
        return False


def reset_interpreter():
    """Undoes what earlier player code in this interpreter may have changed globally."""
    sys.settrace(None)
    sys.setprofile(None)
    sys.setrecursionlimit(RECURSION_LIMIT)
    current = builtins.__dict__
    if current != PRISTINE:
        current.clear()
        current.update(PRISTINE)


def safe_str(e):
    try:
        return str(e)[:2000]
    except BaseException:
        return "(the exception's message could not be read)"


def describe(e, root):
    """An exception as the player reads it: type, message, where in their files, and a
    traceback that shows only their own frames, with paths relative to their files."""
    file, line = pyrun.located(e, root)
    # The innermost frames only: a RecursionError can carry tens of thousands, and formatting
    # them all takes longer than the job's deadline.
    frames = [
        f
        for f in traceback.extract_tb(e.__traceback__, limit=-TRACEBACK_FRAMES)
        if (f.filename or "").startswith(root)
    ]
    lines = ["Traceback (most recent call last):\n"] if frames else []
    lines += traceback.format_list(frames)
    try:
        lines += traceback.format_exception_only(type(e), e)
    except BaseException:
        lines.append(f"{type(e).__name__}: {safe_str(e)}\n")
    text = "".join(lines).replace(root, "")
    return {
        "type": type(e).__name__,
        "message": safe_str(e),
        "file": file,
        "line": line,
        "traceback": text[-4000:],
    }


# ---------------------------------------------------------------------------------------------
# Jobs


def run_job(job):
    """Runs `entry` as __main__, as pyrun.run_job does without probes, and also reports stderr
    and a readable traceback."""
    with Workspace(job["files"]) as ws:
        entry = os.path.join(ws.root, job["entry"])
        out, err = Capped(), Capped()
        g = {"__name__": "__main__", "__file__": entry, "__builtins__": builtins}
        exception = None
        try:
            with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
                exec(compile(ws.sources[entry], entry, "exec"), g)
        except BaseException as e:
            exception = describe(e, ws.root)
        return {
            "stdout": out.value(),
            "stdoutTruncated": out.truncated,
            "stderr": err.value(),
            "exception": exception,
        }


def trace_job(job):
    """A content program with probes, through the checker's own run_job."""
    with Workspace([]) as ws:
        return pyrun.run_job(job, ws.root)


# The builtin classes a returned value may be (`type(x)` tests return one), by name. The encoder
# runs after reset_interpreter, so the builtins it uses are the real ones.
BUILTIN_TYPES = {
    t: t.__name__
    for t in (int, float, complex, bool, str, bytes, list, tuple, dict, set, frozenset, range,
              type(None), object, type)
}
BUILTIN_TYPES.update({c: c.__name__ for c in vars(builtins).values()
                      if isinstance(c, type) and issubclass(c, BaseException)})
TYPES_BY_NAME = {name: t for t, name in BUILTIN_TYPES.items()}
# Containers by exact class, compared with `is` so a metaclass cannot pose as one.
CONTAINERS = (
    (list, "list"),
    (tuple, "tuple"),
    (set, "set"),
    (frozenset, "frozenset"),
    (dict, "dict"),
    (collections.deque, "deque"),
    (collections.Counter, "Counter"),
    (collections.OrderedDict, "OrderedDict"),
    (collections.defaultdict, "defaultdict"),
)
MAPPINGS = ("dict", "Counter", "OrderedDict", "defaultdict")
ENCODE_NODES = 200_000
ENCODE_CHARS = 8_000_000
ENCODE_DEPTH = 1000


class Unencodable(Exception):
    pass


def encode(value, root):
    """A returned value as JSON-ready data that only exact builtin and collections types can
    produce. Anything else (an object of the player's own class, which could decide == itself,
    or an object that contains itself) raises Unencodable with a description for the player."""
    budget = {"nodes": 0, "chars": 0}
    active = set()

    def enc(v, depth):
        budget["nodes"] += 1
        if budget["nodes"] > ENCODE_NODES or depth > ENCODE_DEPTH:
            raise Unencodable("a value too large to compare")
        t = type(v)
        if v is None:
            return ["none"]
        if t is bool:
            return ["bool", v]
        if t is int:
            return ["int", hex(v)]
        if t is float:
            return ["float", float.__repr__(v)]
        if t is complex:
            return ["complex", float.__repr__(v.real), float.__repr__(v.imag)]
        if t is str or t is bytes:
            budget["chars"] += len(v)
            if budget["chars"] > ENCODE_CHARS:
                raise Unencodable("a value too large to compare")
            return ["str", str.__str__(v)] if t is str else ["bytes", bytes.hex(v)]
        if t is range:
            return ["range", hex(v.start), hex(v.stop), hex(v.step)]
        if t is type and any(v is k for k in BUILTIN_TYPES):
            return ["type", BUILTIN_TYPES[v]]
        tag = next((n for k, n in CONTAINERS if k is t), None)
        if tag is not None:
            if id(v) in active:
                raise Unencodable("a value that contains itself")
            active.add(id(v))
            try:
                if tag in MAPPINGS:
                    items = [[enc(k, depth + 1), enc(x, depth + 1)]
                             for k, x in list(dict.items(v))]
                    return [tag, items]
                if tag == "deque":
                    return ["deque", [enc(x, depth + 1) for x in list(v)], v.maxlen]
                return [tag, [enc(x, depth + 1) for x in list(v)]]
            finally:
                active.discard(id(v))
        module = sys.modules.get(getattr(t, "__module__", None) or "")
        if (getattr(module, "__file__", None) or "").startswith(root):
            raise Unencodable(f"a {t.__name__} object from your code")
        raise Unencodable(f"a {t.__name__} object, which the tests cannot compare")

    return enc(value, 0)


def decode(data):
    """The value `encode` described, built from scratch in this interpreter."""
    tag = data[0]
    if tag == "none":
        return None
    if tag == "bool":
        return bool(data[1])
    if tag == "int":
        return int(data[1], 16)
    if tag == "float":
        return float(data[1])
    if tag == "complex":
        return complex(float(data[1]), float(data[2]))
    if tag == "str":
        return str(data[1])
    if tag == "bytes":
        return bytes.fromhex(data[1])
    if tag == "range":
        return range(int(data[1], 16), int(data[2], 16), int(data[3], 16))
    if tag == "type":
        return TYPES_BY_NAME[data[1]]
    if tag in ("dict", "Counter", "OrderedDict", "defaultdict"):
        pairs = [(decode(k), decode(v)) for k, v in data[1]]
        if tag == "defaultdict":
            return collections.defaultdict(None, pairs)
        return {"dict": dict, "Counter": collections.Counter,
                "OrderedDict": collections.OrderedDict}[tag](pairs)
    if tag == "deque":
        return collections.deque((decode(x) for x in data[1]), data[2])
    kinds = {"list": list, "tuple": tuple, "set": set, "frozenset": frozenset}
    return kinds[tag](decode(x) for x in data[1])


def shield(ns, keep):
    """Removes names that shadow a builtin, unless the reference solution defines them too: a
    player's own `sorted` or `type` must not change what a test's call means."""
    for name in list(ns):
        if name in PRISTINE and name not in keep and not name.startswith("__"):
            del ns[name]


def top_level_names(source):
    try:
        tree = ast.parse(source)
    except SyntaxError:
        return set()
    names = set()
    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            names.add(node.name)
        elif isinstance(node, (ast.Assign, ast.AnnAssign, ast.AugAssign)):
            targets = node.targets if isinstance(node, ast.Assign) else [node.target]
            for t in targets:
                names.update(n.id for n in ast.walk(t) if isinstance(n, ast.Name))
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            names.update((a.asname or a.name).split(".")[0] for a in node.names)
    return names


def names_job(job):
    """The names a reference solution defines that are also builtins (content only)."""
    return {"names": sorted(n for n in top_level_names(job["source"]) if n in PRISTINE)}


# The workspace of the hidden test being run. prepare_job opens it and removes the one before;
# test_job runs in it. They are separate jobs so the player's time limit, which applies to
# test_job only, does not count writing and removing files, which on a slow machine (x86_64 under
# Rosetta) can take longer than the test itself.
open_workspace = None


def prepare_job(job):
    """Removes the last test's workspace and the modules imported from it, then writes this
    test's files to a fresh one. It also does the import system's own work that runs none of the
    player's code: compiling the files to bytecode and listing the folder, so `from solution
    import *` in test_job only loads the bytecode and runs it."""
    global open_workspace
    if open_workspace is not None:
        open_workspace.__exit__(None, None, None)
        open_workspace = None
    open_workspace = Workspace(job["files"]).__enter__()
    for path in open_workspace.sources:
        if path.endswith(".py"):
            try:
                py_compile.compile(path, doraise=True)
            except py_compile.PyCompileError:
                pass  # The import in test_job raises the SyntaxError, as before.
    importlib.machinery.PathFinder.find_spec("solution", [open_workspace.root])
    return {}


def test_job(job):
    """One hidden test, run the way pyrun.tests_job runs it: a fresh namespace, `from solution
    import *` for a single file, the setup, then the call, in the workspace prepare_job made.
    Reports what the call returned or raised; whether that passes is decided by compare_job in
    another interpreter."""
    test = job["test"]
    ws = open_workspace
    if ws is None:
        raise RuntimeError("test_job without prepare_job")
    reset_interpreter()
    # The test's own namespace gets its own copy of the builtins, so a player's module that
    # assigns to `builtins` while it is imported cannot change what the call means.
    ns = {"__builtins__": dict(PRISTINE), "__name__": "__test__"}
    out = Capped()
    result = {}
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(Capped(0)):
            if job["single"]:
                exec("from solution import *", ns)
                shield(ns, job["keep"])
            if test.get("setup"):
                exec(test["setup"], ns)
            got = eval(test["call"], ns)
    except BaseException as e:
        reset_interpreter()
        result = {
            "outcome": "raised",
            "error": describe(e, ws.root),
            "exception": {"name": type(e).__name__, "counts": raised_as(type(e))},
        }
    else:
        reset_interpreter()
        try:
            result = {"outcome": "returned", "value": encode(got, ws.root)}
        except Unencodable as e:
            result = {"outcome": "foreign", "detail": e.args[0]}
        except BaseException:
            result = {"outcome": "foreign", "detail": "a value the tests cannot read"}
    result["stdout"] = out.value()
    result["stdoutTruncated"] = out.truncated
    return result


def raised_as(kind):
    """The exception names a test may expect for `kind`: a builtin's own name only, so endless
    recursion is no RuntimeError; for a player's class, its name and those of the classes it
    extends. A class of the player's own that takes a builtin's name does not count as it."""
    if kind is PRISTINE.get(kind.__name__):
        return [kind.__name__]
    return [c.__name__ for c in kind.__mro__ if PRISTINE.get(c.__name__, c) is c]


def compare_job(job):
    """Returned values against expected ones, as pyrun.tests_job compares them (content only).
    `shown` is each returned value's repr, cut to SHOWN_CHARS: the player's own value, to show
    them what their code returned."""
    out, shown = [], []
    for item in job["items"]:
        expected = eval(item["expected"], {"__builtins__": PRISTINE})
        try:
            got = decode(item["got"])
            same = bool(got == expected)
            text = repr(got)
        except Exception:
            same, text = False, "a value that cannot be shown"
        out.append(same)
        shown.append(text if len(text) <= SHOWN_CHARS else text[: SHOWN_CHARS - 3] + "...")
    return {"same": out, "shown": shown}


SHOWN_CHARS = 300


def check_job(job):
    """Forbidden words, read from the source as the checker reads them, and the first file
    that does not compile. A parser that gives up (MemoryError, RecursionError on deeply nested
    code) counts as code that does not compile."""
    for f in job["files"]:
        try:
            compile(f["code"], f["path"], "exec")
        except BaseException as e:
            if not isinstance(e, Exception):
                raise
            text = "".join(traceback.format_exception_only(type(e), e))
            message = e.msg if isinstance(e, SyntaxError) else safe_str(e) or "the parser gave up"
            return {
                "forbidden": [],
                "syntaxError": {
                    "type": type(e).__name__,
                    "message": message,
                    "file": f["path"],
                    "line": e.lineno if isinstance(e, SyntaxError) else None,
                    "traceback": text[-4000:],
                },
            }
    sources = [f["code"] for f in job["files"]]
    return {"forbidden": pyrun.forbidden_uses(sources, job["forbidden"]), "syntaxError": None}


# Calls a typed answer may make, on literals only, for values no literal can write.
SAFE_CALLS = {
    name: PRISTINE[name]
    for name in ("set", "frozenset", "tuple", "list", "dict", "float", "int", "str", "bool")
}
LITERAL_NODES = (
    ast.Expression,
    ast.Constant,
    ast.List,
    ast.Tuple,
    ast.Set,
    ast.Dict,
    ast.UnaryOp,
    ast.UAdd,
    ast.USub,
    ast.Load,
)


# Lower-case spellings of Python's constants, read as the constants themselves.
SPELLINGS = {"true": True, "false": False, "none": None, "inf": math.inf, "infinity": math.inf}


class Spellings(ast.NodeTransformer):
    """Reads names as constants: SPELLINGS always, any other name as a string when `words`."""

    def __init__(self, words):
        self.words = words

    def visit_Call(self, node):
        # The name of the function called is not a value.
        node.args = [self.visit(a) for a in node.args]
        return node

    def visit_Name(self, node):
        if node.id.lower() in SPELLINGS:
            return ast.copy_location(ast.Constant(SPELLINGS[node.id.lower()]), node)
        return ast.copy_location(ast.Constant(node.id), node) if self.words else node


def parse_value(text, words=False):
    """A typed answer as a Python value: a literal, or one of SAFE_CALLS on literals, such as
    `set()` or `float("inf")`. `true`, `false`, `none` and `inf` mean the constants, and with
    `words` any other name is a string: `[d, r]` is `['d', 'r']`. Raises ValueError for
    anything else."""
    try:
        tree = ast.parse(text.strip(), mode="eval")
    except SyntaxError as e:
        raise ValueError(f"not a Python value: {e.msg}") from None
    tree = ast.fix_missing_locations(Spellings(words).visit(tree))
    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            if not (isinstance(node.func, ast.Name) and node.func.id in SAFE_CALLS) or node.keywords:
                raise ValueError("not a Python value: only literals and set(), float() and the like")
        elif isinstance(node, ast.Name):
            if node.id not in SAFE_CALLS:
                raise ValueError(f"not a Python value: `{node.id}` is a name")
        elif not isinstance(node, LITERAL_NODES):
            raise ValueError("not a Python value: write the value itself, not an expression")
    try:
        return eval(compile(tree, "<answer>", "eval"), {"__builtins__": {}}, dict(SAFE_CALLS))
    except Exception as e:
        raise ValueError(f"not a Python value: {safe_str(e)}") from None


def as_lists(v):
    """`v` with every tuple made a list, to tell a bracket slip from a wrong value."""
    if isinstance(v, (list, tuple)):
        return [as_lists(x) for x in v]
    if isinstance(v, dict):
        return {k: as_lists(x) for k, x in v.items()}
    return v


# Shown for any answer that is not a Python value, in place of the parser's own message.
NOT_A_VALUE = (
    "Not a Python value. Write it as Python prints it: text in quotes, [ ] for a list, "
    "( ) for a tuple"
)
# `count = 2`, `count: 2`, `i is 3` or `cost[8] = 14`: a name, then its value.
NAMED = re.compile(
    r"^[A-Za-z_]\w*(?:\.\w+|\[[^\[\]]*\]|\([^()]*\))*\s*(?:=|:|\bis\b)\s*([^\s=].*)$", re.S
)
NUMERAL = re.compile(r"[\d._+-]+")
# Words people put around a value: `the elif`, `only x`, `on Mid`, `then 5`, `the Mid class`.
LEADING = re.compile(r"^(?:(?:the|a|an|only|just|still|on|in|at|then|and|both|class)\s+)+", re.I)
TRAILING = re.compile(r"\s+(?:branch|class|node|page|frame)$", re.I)
NUMBER_WORDS = {
    w: n
    for n, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve".split())
}
NUMBER_WORDS.update(once=1, twice=2)
# A number in a phrase: a numeral, or a number word.
NUMBER = re.compile(rf"[-+]?\d+(?:\.\d+)?|{'|'.join(NUMBER_WORDS)}", re.I)
# `8, once per post` or `2 - Mon and Tue`: a number, then a reason of two words or more that
# holds no other number and does not take it back.
NUMBER_REASON = re.compile(r"([^,]*?)\s*(?:,|\s-+\s)\s*([a-z]\S*\s+\S.*)", re.I | re.S)
OTHER_NUMBER = re.compile(
    rf"\d|\b(?:or|not|then|maybe|{'|'.join(w for w in NUMBER_WORDS if w not in ('one', 'once'))})\b",
    re.I,
)
# How many words may go with it, and what they look like: `calls`, `next-node`, `Alarm's`.
UNIT_WORDS = 5
PLAIN_WORD = re.compile(r"[A-Za-z][a-z_]*(?:'s|-[a-z]+)?")
# Words that leave a number open or make another one of it: `3 or 4`, `less than 4`, `not 4`.
HEDGES = set(
    "not never none neither no without except but or to than and plus minus less fewer more most "
    "least about around roughly approximately nearly almost maybe perhaps between over under above "
    "below past before after up half hundred thousand million percent".split()
)
YES_NO = {"yes": True, "no": False}
# `No, it returns at index 3` or `yes (same object)`: yes or no, then the reason.
YES_NO_REASON = re.compile(r"(yes|no|true|false)\s*(?:[,.;:(]|-+\s)(.*)", re.I | re.S)
TAKEN_BACK = re.compile(r"\b(?:yes|no|true|false|but|unless|maybe)\b", re.I)
# The module frame in a call stack, which Python names `<module>`.
MODULE_FRAME = re.compile(
    r"^(?:module|module level|top level|__main__|main|main\.py|global)$", re.I
)
OK = {"ok": True, "valid": True}
NO_VALUE = {"ok": False, "valid": False, "message": NOT_A_VALUE}


def parses(text):
    try:
        parse_value(text)
        return True
    except ValueError:
        return False


def is_word(text):
    """A bare word for a string: not a value itself, and not a numeral such as `07`."""
    if text == "" or NUMERAL.fullmatch(text):
        return False
    # `float` is a name parse_value reads (float() is allowed), but typed alone it is a word.
    return (text.isidentifier() and text.lower() not in SPELLINGS) or not parses(text)


def top_level(text, stop):
    """The indexes of the characters of `text` for which stop(text, i) holds outside quotes and
    brackets. An apostrophe inside a word, as in `Alarm's`, opens no quote."""
    found, depth, quote = [], 0, None
    for i, ch in enumerate(text):
        if quote:
            if ch == quote:
                quote = None
        elif ch in "'\"" and not text[max(i - 1, 0) : i].isalnum():
            quote = ch
        elif ch in "([{":
            depth += 1
        elif ch in ")]}":
            depth -= 1
        elif depth == 0 and stop(text, i):
            found.append(i)
    return found


# What people put between the values of a sequence, besides a space.
SEPARATOR = re.compile(r"\s*(?:,|;|->|→|\s(?:and|then)\s)\s*")


def split_top(text, separator=SEPARATOR):
    """`text` split at each `separator` outside quotes and brackets, the way people list values:
    `5 and 3`, `<module>, report, spread`, `4, then 7` or `19 -> 82`."""
    pieces, end = [], 0
    for i in top_level(text, separator.match):
        if i >= end:
            pieces.append(text[end:i])
            end = separator.match(text, i).end()
    return [p.strip() for p in [*pieces, text[end:]] if p.strip() != ""]


def plain(text):
    """`text` without backticks, and without a full stop that ends a sentence."""
    t = text.replace("`", "").strip()
    # `10.` alone is a float; `b is 10.` is a sentence.
    if t.endswith(".") and (" " in t or not t[-2:-1].isdigit()):
        t = t[:-1].rstrip()
    return t


def tidy(text):
    """plain(text) without a leading `the`, `only` or `both`, or a trailing `branch` or `class`."""
    return TRAILING.sub("", LEADING.sub("", plain(text))).strip()


def head(text):
    """`text` up to an explanation after the value: `[1, 1, 1, 1]: a junction ...`,
    `True because ...` or `8. The tree has ...`."""
    cuts = top_level(
        text,
        lambda t, i: (t[i] in ":;" and t[i + 1 : i + 2] in (" ", ""))
        or (t[i] == "." and t[i + 1 : i + 2] == " ")
        or t.startswith(" because ", i),
    )
    return text[: cuts[0]].strip() if cuts else text


def lone_number(text):
    """The number in a phrase that holds exactly one and leaves no doubt about it, else "":
    `15 calls`, `index 0`, `2 (Mon and Tue)`, `8, once per post`, `7 + 6 = 13`. `no swaps`
    is 0."""
    m = NUMBER_REASON.fullmatch(text)
    if m and not OTHER_NUMBER.search(m.group(2)):
        text = m.group(1)
    # Without what is in brackets after a name or at the end: `fib(4) is 3`, `2 (once per call)`.
    text = re.sub(r"(?<=[A-Za-z_])(?:\([^()]*\)|\[[^\[\]]*\])", "", text.rstrip(" ."))
    if text.endswith(")") and not re.search(r"\((?:or|maybe|not sure)\b", text, re.I):
        text = re.sub(r"\s*\([^()]*\)$", "", text)
    sides = text.split("=")
    if len(sides) == 2:
        # The result of some working, on either side of it.
        working = [bool(re.search(r"[\w)]\s*[-+*/×]", s)) for s in sides]
        return lone_number(sides[working.index(False)]) if sum(working) == 1 else ""
    if re.fullmatch(r"no( [a-z]+){1,2}", text, re.I) and not NUMBER.search(text):
        return "0"
    words = text.split()
    at = [i for i, w in enumerate(words) if NUMBER.fullmatch(w)]
    if len(at) != 1:
        return ""
    others = words[: at[0]] + words[at[0] + 1 :]
    if any(w.lower() in HEDGES or not PLAIN_WORD.fullmatch(w) for w in others):
        return ""
    # `2 n` is not 2, and a number somewhere in a long sentence is not its answer.
    if len(others) > UNIT_WORDS or any(len(w) == 1 and w.lower() != "a" for w in others):
        return ""
    return words[at[0]]


def lone_brackets(text):
    """What is in brackets after a word or two that name it: `the cell (0, 2)`, else ""."""
    m = re.fullmatch(r"((?:[A-Za-z]+\s+){1,3})([(\[{].*)", text, re.S)
    return m.group(2) if m and not HEDGES.intersection(m.group(1).lower().split()) else ""


def yes_or_no(text):
    """The yes, no, true or false that `text` starts with and then gives a reason for, else ""."""
    m = YES_NO_REASON.fullmatch(text)
    return m.group(1) if m and not TAKEN_BACK.search(m.group(2)) else ""


def class_name(text):
    """The name in a type as Python prints it, `<class 'float'>`, else ""."""
    m = re.fullmatch(r"<class '(?:\w+\.)*(\w+)'>", text)
    return m.group(1) if m else ""


def has_string(v):
    """Whether a value is or holds a string."""
    if isinstance(v, dict):
        return any(has_string(x) for x in (*v, *v.values()))
    if isinstance(v, (list, tuple, set, frozenset)):
        return any(map(has_string, v))
    return isinstance(v, str)


def word_value(text, expected):
    """True when `text` is a word people use for `expected`: `yes` for True, `three` or `once`
    for 3, `module` for the frame `<module>`, `empty` for an empty list, set or dict."""
    word = text.lower()
    if type(expected) is bool:
        return YES_NO.get(word) is expected
    if type(expected) is int:
        return word in NUMBER_WORDS and NUMBER_WORDS[word] == expected
    if isinstance(expected, str):
        return expected == "<module>" and MODULE_FRAME.match(text) is not None
    if type(expected) in (list, tuple, set, frozenset, dict) and len(expected) == 0:
        words = word.split()
        return words[:1] in (["empty"], ["nothing"]) and words[1:] in ([], [type(expected).__name__])
    return False


def mark_strict(text, expected):
    """`text` read as one Python value (or a bare word for a string): {ok, valid, message?}."""
    # A bare word where the value is a string: `float` is right for 'float', and `int` is a
    # wrong answer there, not a slip in how a value is written.
    if isinstance(expected, str) and is_word(text):
        if text == expected:
            return OK
        if text.isidentifier():
            return {"ok": False, "valid": True}
    try:
        # Inside brackets too a bare word is a string, where the value holds one: `[d, r]`.
        typed = parse_value(text, words=has_string(expected))
    except ValueError:
        return NO_VALUE
    # A list written as the recorded answers write one, without its brackets: `0, 4, 2, 4`.
    if type(expected) is list and type(typed) is tuple and not text.startswith("("):
        typed = list(typed)
    if pyrun.same_value(typed, expected):
        return OK
    if pyrun.same_value(as_lists(typed), as_lists(expected)):
        return {
            "ok": False,
            "valid": True,
            "message": "The values are right, but a list and a tuple are not the same: check the brackets",
        }
    try:
        equal = bool(as_lists(typed) == as_lists(expected))
    except Exception:
        equal = False
    if equal:
        return {
            "ok": False,
            "valid": True,
            "message": "Equal in value, but a number has another type: Python prints 2, 2.0 and True differently",
        }
    return {"ok": False, "valid": True}


def unnamed(text):
    """`text` without a leading `name =`, `name:` or `name is`."""
    m = NAMED.match(text)
    return m.group(1).strip() if m else text


def mark_one(text, expected):
    """`text` read as one value: as it is, without a leading `name =`, as the number, the
    brackets or the yes or no in a phrase, or as a word from word_value."""
    forms = [text, unnamed(text)]
    if type(expected) in (int, float):
        forms.append(lone_number(text))
    if type(expected) is bool:
        forms.append(yes_or_no(text))
    if isinstance(expected, str):
        forms.append(class_name(text))
    if type(expected) in (list, tuple, set, dict):
        forms.append(lone_brackets(text))
    return best(
        [
            OK if word_value(f, expected) else mark_strict(f, expected)
            for f in dict.fromkeys(forms)
            if f
        ]
    )


def best(marks):
    """The first right mark, else the first for an answer that is a value, else the first."""
    right = next((m for m in marks if m["ok"]), None)
    return right or next((m for m in marks if m["valid"]), marks[0])


def mark_piece(text, expected):
    """mark_one for one of several values, also without the words tidy drops."""
    return best([mark_one(f, expected) for f in (text, plain(text), tidy(text)) if f] or [NO_VALUE])


def mark_set(pieces, expected):
    """Items listed in words against a set: each piece a different item, in any order."""
    left = list(expected)
    for p in pieces:
        k = next((i for i, e in enumerate(left) if mark_piece(p, e)["ok"]), None)
        if k is None:
            return False
        left.pop(k)
    return not left


def key_and_value(text):
    """The ways to read `text` as one dict entry: split at a `:` or `=` outside brackets, or
    failing that at a space, as in `A 0`."""
    cuts = top_level(text, lambda t, i: t[i] in ":=") or top_level(text, lambda t, i: t[i] == " ")
    return [(text[:i].strip(), text[i + 1 :].strip()) for i in cuts]


def mark_dict(pieces, expected):
    """Entries listed in words against a dict: `A 0, B 5` or `plate: 2, sear: 1`, in any order."""
    left = list(expected)
    for p in pieces:
        k = next(
            (
                i
                for key, value in key_and_value(p)
                for i, e in enumerate(left)
                if key and value and mark_piece(key, e)["ok"] and mark_piece(value, expected[e])["ok"]
            ),
            None,
        )
        if k is None:
            return False
        left.pop(k)
    return not left


def mark_form(text, expected):
    """mark_value for one way of reading the typed text."""
    whole = mark_one(text, expected)
    if whole["ok"] or type(expected) not in (list, tuple, set, frozenset, dict):
        return whole
    pieces = split_top(text)
    if type(expected) in (list, tuple):
        if len(pieces) != len(expected):
            # Values with only spaces between them: `(0, 1) (1, 2)`, `yes no yes`.
            pieces = split_top(text, re.compile(r"\s+"))
        if len(pieces) < 2 or len(pieces) != len(expected):
            return whole
        marks = [mark_piece(p, e) for p, e in zip(pieces, expected)]
        if all(m["ok"] for m in marks):
            return OK
        # `07, 15` for ('07', '15'): the characters are right, the type is not.
        if all(
            m["ok"] or (isinstance(e, str) and unnamed(p) == e)
            for m, p, e in zip(marks, pieces, expected)
        ):
            return {
                "ok": False,
                "valid": True,
                "message": "The characters are right, but Python has strings here: write them in quotes",
            }
    elif type(expected) is dict:
        if pieces and mark_dict(pieces, expected):
            return OK
    elif len(pieces) > 1 and mark_set(pieces, expected):
        return OK
    return whole


def mark_value(typed_text, expected):
    """One typed checkpoint answer against its expected value: {ok, valid, message?}. Besides a
    Python value it takes the value as people write it in words: `count = 2`, a number with its
    unit or working, yes or no with a reason, a tuple or list as `i = 3, count = 2`, `5 and 3`
    or `<module> -> report`, a set or dict without its braces, a string without its quotes,
    `three` for 3, wrapped in backticks or after `the`, and followed by an explanation. Every
    value must still be there, in order and of the right type."""
    text = typed_text.strip()
    forms = (text, plain(text), tidy(text), head(text), plain(head(text)), tidy(head(text)))
    return best([mark_form(f, expected) for f in dict.fromkeys(forms) if f] or [NO_VALUE])


def same_loosely(typed, expected, free):
    """same_value, with the outer `free` levels of brackets being any: a list for a tuple."""
    if free > 0 and isinstance(typed, (list, tuple)) and isinstance(expected, (list, tuple)):
        return len(typed) == len(expected) and all(
            same_loosely(t, e, free - 1) for t, e in zip(typed, expected)
        )
    return pyrun.same_value(typed, expected)


def mark_free(typed_text, expected, free):
    """mark_value where the outer `free` levels of brackets are the content's own way of holding
    several values (items.ts freeBrackets): any brackets or none are right there, `[2, 2]` or
    `2 2` for (2, 2), and inside them the value must be as Python has it."""
    mark = mark_value(typed_text, expected)
    if mark["ok"] or free < 1 or not isinstance(expected, (list, tuple)):
        return mark
    text = plain(typed_text)
    try:
        if same_loosely(parse_value(text, words=has_string(expected)), expected, free):
            return OK
    except ValueError:
        pass
    # One pair of brackets round the whole answer, if they are a pair: not `(1, 2), (3, 4)`.
    if text[:1] in ("(", "[") and not top_level(text[:-1], lambda t, i: i > 0):
        text = text[1:-1].strip()
    for pieces in (split_top(text), split_top(text, re.compile(r"\s+"))):
        if len(pieces) == len(expected) and all(
            mark_free(p, e, free - 1)["ok"] for p, e in zip(pieces, expected)
        ):
            return OK
    return mark


# A call stack may also be written `module > run > lend`.
STACK_SEPARATOR = re.compile(rf"{SEPARATOR.pattern}|\s*>\s*")


def is_stack(v):
    return type(v) is list and v[:1] == ["<module>"]


def mark_stack(typed_text, stacks):
    """A call stack as people write one: `main.py -> Alarm.report() -> sound`. `stacks` are the
    lists the check takes. A class in front of a name counts only where one of them has it."""
    typed = split_top(plain(typed_text).replace("<module>", "module"), STACK_SEPARATOR)
    names = [re.sub(r"\(.*\)$", "", tidy(p)) for p in typed]
    if len(names) != len(stacks[0]) or not MODULE_FRAME.match(names[0]):
        return False
    for name, frames in zip(names[1:], list(zip(*stacks))[1:]):
        qualified = any("." in f for f in frames)
        if name not in frames and (qualified and "." in name or name.split(".")[-1] not in frames):
            return False
    return True


def mark_accepted(typed_text, value, free):
    """mark_free against one of a check's `accept` entries. A word there is the answer in the
    question's own terms, not a value the program holds, so its case does not count: `Elif`."""
    mark = mark_free(typed_text, value, free)
    if not mark["ok"] and isinstance(value, str) and tidy(typed_text).lower() == value.lower():
        return OK
    return mark


def values_job(job):
    """Each typed answer against its expected value and the other values its check accepts. A
    wrong answer gets the mark of the first form it is a valid answer in, so a wrong word for a
    question that takes a word is wrong, not "not a Python value"."""
    out = []
    scope = {"__builtins__": PRISTINE, "math": math}
    for item in job["items"]:
        expected, *accept = [eval(e, scope) for e in [item["expected"], *item.get("accept", [])]]
        free = item.get("freeBrackets", 0)
        marks = [mark_free(item["typed"], expected, free)]
        marks += [mark_accepted(item["typed"], a, free) for a in accept]
        stacks = [v for v in (expected, *accept) if is_stack(v)]
        if stacks and mark_stack(item["typed"], stacks):
            marks.append(OK)
        out.append(best(marks))
    return {"results": out}


# Modules that lead from Python into the worker's JavaScript, and from there to the machine.
BLOCKED = {"js", "pyodide_js", "pyodide", "_pyodide", "_pyodide_core", "micropip"}
# Where the worker writes this file and pyrun.py; see block_runtime_modules.
HARNESS_DIR = "/prepair"


class Blocker:
    """Refuses to import BLOCKED modules. A guard against ordinary use, not a sandbox: code that
    edits sys.meta_path can remove it."""

    def find_spec(self, name, path=None, target=None):
        if name.split(".")[0] in BLOCKED:
            raise ImportError(f"{name} is not available in prepair")
        return None


def block_runtime_modules():
    """Called by the worker once the harness is loaded. Also takes this module and pyrun out
    of import's reach: their functions keep working through the references the worker holds,
    but player code cannot `import harness`. That alone is no sandbox either (a frame's globals
    still lead here), which is why no answer is ever sent to an interpreter running player code."""
    sys.meta_path.insert(0, Blocker())
    for name in list(sys.modules):
        if name.split(".")[0] in BLOCKED or name in ("harness", "pyrun"):
            del sys.modules[name]
    while HARNESS_DIR in sys.path:
        sys.path.remove(HARNESS_DIR)
    shutil.rmtree(HARNESS_DIR, ignore_errors=True)


JOBS = {
    "run": run_job,
    "trace": trace_job,
    "prepare": prepare_job,
    "test": test_job,
    "compare": compare_job,
    "names": names_job,
    "check": check_job,
    "values": values_job,
}


def handle(job_json):
    """Runs one job. Anything that escapes a job, an interrupt landing in the harness itself
    included, comes back as harnessError instead of breaking the worker."""
    try:
        job = json.loads(job_json)
        result = JOBS[job["kind"]](job)
        return json.dumps(result, default=repr)
    except BaseException as e:
        try:
            text = "".join(traceback.format_exception(type(e), e, e.__traceback__))[-4000:]
        except BaseException:
            text = type(e).__name__
        return json.dumps({"harnessError": text, "type": type(e).__name__})


sys.setrecursionlimit(RECURSION_LIMIT)
