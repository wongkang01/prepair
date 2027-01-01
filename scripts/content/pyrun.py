"""Runs one content-check job and prints its result as JSON.

Used by scripts/content/check.ts and steps.ts, one process per job, with the job as JSON on
stdin and a fresh directory to run in as the only argument. Job kinds:

- run: run a program, capture stdout and the final exception, and read probe values.
- tests: run hidden tests against one solution.
- steps: trace a visualisation preset and derive each view's state at every step.
- eval: evaluate standalone expressions, for the arithmetic in system design answers.

Values leave this process as JSON: tuples and lists become arrays, sets become sorted arrays,
dicts become arrays of [key, value] pairs, a float JSON cannot hold exactly (a whole number such
as 3.0, or inf and nan) becomes {"float": repr}, and anything else becomes its repr.
"""

import _thread
import ast
import builtins
import contextlib
import copy
import inspect
import io
import json
import math
import os
import signal
import symtable
import sys
import threading
import types

TEST_SECONDS = 2.0


class Timeout(BaseException):
    """Raised by the per-test alarm. A BaseException, so `except Exception` in a solution cannot
    swallow it."""


def _on_alarm(signum, frame):
    raise Timeout()


# Windows has no alarm signal: there a timer thread sends the interrupt instead.
_ALARM = getattr(signal, "SIGALRM", signal.SIGINT)
_timer = None
signal.signal(_ALARM, _on_alarm)


def set_alarm(seconds):
    """Raises Timeout in the main thread after `seconds`; 0 calls it off."""
    global _timer
    if hasattr(signal, "setitimer"):
        signal.setitimer(signal.ITIMER_REAL, seconds)
        return
    if _timer:
        _timer.cancel()
    _timer = threading.Timer(seconds, _thread.interrupt_main, [_ALARM]) if seconds else None
    if _timer:
        _timer.daemon = True
        _timer.start()


def value(v, depth=0):
    """A Python value as JSON."""
    if depth > 8:
        return repr(v)
    if v is None or isinstance(v, (bool, int, str)):
        return v
    if isinstance(v, float):
        return v if math.isfinite(v) and not v.is_integer() else {"float": repr(v)}
    if isinstance(v, (list, tuple)) or type(v).__name__ == "deque":
        return [value(x, depth + 1) for x in v]
    if isinstance(v, (set, frozenset)):
        return [value(x, depth + 1) for x in sorted(v, key=sort_key)]
    if isinstance(v, dict):
        return [[value(k, depth + 1), value(x, depth + 1)] for k, x in v.items()]
    text = repr(v)
    # A default repr holds a memory address, which changes from run to run.
    return f"<{type(v).__name__} object>" if " at 0x" in text else text


def sort_key(x):
    return (type(x).__name__, repr(x))


def error(e):
    return {"$error": f"{type(e).__name__}: {e}"}


def snapshot(v):
    """A copy of v that later mutation cannot change, for comparing after the run."""
    try:
        return copy.deepcopy(v)
    except Exception:
        return v


# ---------------------------------------------------------------------------------------------
# Tracing


class Tracer:
    """Calls back on every line of user code, and again once that line has run.

    A line has run at the next event in its own frame: its next line, its return or an
    exception. Calls it makes run first, so a line such as `x = f(y)` is done once `x` is
    assigned. Consecutive line events on the same line of one frame, as an inlined comprehension
    gives, are one line run. Frames of generator expressions and lambdas are not traced.

    When one traced frame calls a function, `on_call` gets a context for the new frame, with its
    arguments bound, before its first line runs; `on_return` gets the frame and its value.

    The active frames are a linked chain, `(frame, outer, depth)`, so a context holds the chain in
    constant time; `frames_of` and `stack_of` walk it only when a step needs it. Deep recursion
    therefore costs linear time, not quadratic.
    """

    def __init__(self, root, sources, on_line, on_done, on_call=None, on_return=None):
        self.root = root
        self.on_line = on_line
        self.on_done = on_done
        self.on_call = on_call
        self.on_return = on_return
        self.top = None
        self.pending = {}
        # Frames already entered once, kept alive so their ids stay unique: a generator's frame
        # is "called" again each time it resumes.
        self.entered = {}
        self.loops = {}
        self.loop_state = {}
        for path, code in sources.items():
            spans = []
            try:
                tree = ast.parse(code)
            except SyntaxError:
                tree = ast.Module(body=[], type_ignores=[])
            for node in ast.walk(tree):
                if isinstance(node, (ast.For, ast.AsyncFor)):
                    spans.append((node.lineno, node.body[0].lineno, node.body[-1].end_lineno))
            self.loops[path] = spans

    def traced(self, frame):
        code = frame.f_code
        return code.co_filename.startswith(self.root) and (
            code.co_name == "<module>" or not code.co_name.startswith("<")
        )

    def start(self):
        sys.settrace(self.global_trace)

    def stop(self):
        sys.settrace(None)
        for frame in reversed(list(self.pending)):
            self.finish(frame, None, None)

    def global_trace(self, frame, event, arg):
        if not self.traced(frame):
            return None
        first = id(frame) not in self.entered
        self.entered[id(frame)] = frame
        is_call = first and self.top is not None and bool(frame.f_code.co_flags & inspect.CO_OPTIMIZED)
        self.top = (frame, self.top, self.top[2] + 1 if self.top else 1)
        if first:
            lines = {line for _, _, line in frame.f_code.co_lines() if line}
            spans = self.loops.get(frame.f_code.co_filename, [])
            self.loop_state[frame] = {h: [False, 0, f, last] for h, f, last in spans if h in lines}
        if is_call and self.on_call:
            ctx = self.context(frame, frame.f_lineno)
            ctx["event"] = "call"
            self.on_call(ctx)
        return self.local_trace

    def local_trace(self, frame, event, arg):
        if event == "line":
            line = frame.f_lineno
            held = self.pending.get(frame)
            if held is not None and held["line"] == line:
                return self.local_trace
            self.finish(frame, event, arg)
            for header, state in self.loop_state.get(frame, {}).items():
                if line == header:
                    if state[0]:
                        state[1] += 1
                    else:
                        state[0], state[1] = True, 1
                elif not state[2] <= line <= state[3]:
                    state[0] = False
            ctx = self.context(frame, line)
            self.on_line(ctx)
            self.pending[frame] = ctx
        elif event == "exception":
            self.finish(frame, event, arg)
        elif event == "return":
            if self.on_return and frame.f_code.co_flags & inspect.CO_OPTIMIZED:
                self.on_return(frame, arg)
            self.finish(frame, event, arg)
            if self.top is not None and self.top[0] is frame:
                self.top = self.top[1]
        return self.local_trace

    def context(self, frame, line):
        return {
            "frame": frame,
            "line": line,
            "event": "line",
            "file": os.path.relpath(frame.f_code.co_filename, self.root),
            "top": self.top,
            "next_line": None,
            "returning": None,
            "returns": False,
            "raises": None,
            "exhausted": set(),
        }

    def finish(self, frame, event, arg):
        """Completes the frame's pending line with what its next event says about it."""
        ctx = self.pending.pop(frame, None)
        if ctx is None:
            return
        if event == "line":
            ctx["next_line"] = frame.f_lineno
        elif event == "return" and frame.f_code.co_flags & inspect.CO_OPTIMIZED:
            # Only a function returns a value; a module or a class body just ends.
            ctx["returning"], ctx["returns"] = arg, True
        elif event == "exception":
            ctx["raises"] = arg[0].__name__
        state = self.loop_state.get(frame, {}).get(ctx["line"])
        if state and (event != "line" or not ctx["line"] <= frame.f_lineno <= state[3]):
            ctx["exhausted"].add(ctx["line"])
        self.on_done(ctx)

    def namespace(self, ctx):
        frame = ctx["frame"]
        loops = self.loop_state.get(frame, {})

        def loop_index(header):
            state = loops.get(header)
            if not state or not state[0] or header in ctx["exhausted"]:
                return None
            return state[1] - 1

        def call_stack():
            return [f.f_code.co_name for f in frames_of(ctx)]

        ns = {
            "loop_index": loop_index,
            "call_stack": call_stack,
            "next_line": ctx["next_line"],
            "returning": ctx["returning"],
        }
        ns.update(frame.f_globals)
        ns.update(frame.f_locals)
        return ns


def frames_of(ctx):
    """The active frames when the context was made, outermost first."""
    frames, node = [], ctx["top"]
    while node is not None:
        frames.append(node[0])
        node = node[1]
    return frames[::-1]


def stack_of(ctx):
    """Every active call as {function, line}. Read during the callback: the innermost frame's line
    is the context's line, and outer frames sit on their calls."""
    stack = [{"function": f.f_code.co_name, "line": f.f_lineno} for f in frames_of(ctx)]
    if stack:
        stack[-1]["line"] = ctx["line"]
    return stack


def depth_of(ctx):
    return ctx["top"][2] if ctx["top"] else 0


def evaluate(expr, ns):
    return eval(compile(expr, "<check>", "eval"), dict(ns))


def bound(expr, ns, absent):
    """Evaluates a binding. A name not yet assigned, as before its first line runs, is absent."""
    try:
        return evaluate(expr, ns)
    except NameError:
        return absent


# ---------------------------------------------------------------------------------------------
# Running programs


def write_files(root, files):
    sources = {}
    for f in files:
        path = os.path.join(root, f["path"])
        with open(path, "w") as out:
            out.write(f["code"])
        sources[path] = f["code"]
    return sources


def user_frame_of(tb, root):
    found = None
    while tb is not None:
        if tb.tb_frame.f_code.co_filename.startswith(root):
            found = tb
        tb = tb.tb_next
    return found


def located(e, root):
    """The user file and line an exception came from, or None for each when it has none."""
    if isinstance(e, SyntaxError) and (e.filename or "").startswith(root):
        return os.path.relpath(e.filename, root), e.lineno
    frame = user_frame_of(e.__traceback__, root)
    if frame is None:
        return None, None
    return os.path.relpath(frame.tb_frame.f_code.co_filename, root), frame.tb_lineno


def run_job(job, root):
    sources = write_files(root, job["files"])
    entry = os.path.join(root, job["entry"])
    probes = job.get("probes", [])
    hits = [[] for _ in probes]
    # The first error each probe's `when` raised; reported when the point is never hit.
    when_errors = [None] * len(probes)
    whens = []
    for i, p in enumerate(probes):
        when = (p.get("at") or {}).get("when")
        try:
            whens.append(compile(when, "<when>", "eval") if when else None)
        except SyntaxError as e:
            whens.append(None)
            when_errors[i] = error(e)["$error"]

    def record(ctx, moment):
        for i, p in enumerate(probes):
            at = p.get("at")
            if not at or at["moment"] != moment:
                continue
            if at["line"] != ctx["line"] or at.get("file", job["entry"]) != ctx["file"]:
                continue
            ns = tracer.namespace(ctx)
            if at.get("when"):
                if whens[i] is None:
                    continue
                try:
                    if not eval(whens[i], dict(ns)):
                        continue
                except Exception as e:
                    when_errors[i] = when_errors[i] or error(e)["$error"]
                    continue
            try:
                v = evaluate(p["expr"], ns)
                hits[i].append({"value": snapshot(v), "repr": repr(v), "depth": depth_of(ctx)})
            except Exception as e:
                hits[i].append({"error": f"{type(e).__name__}: {e}", "depth": depth_of(ctx)})

    # Tracing is slow, so a run with no probe at a point is not traced.
    traced = any(p.get("at") for p in probes)
    tracer = Tracer(root, sources, lambda c: record(c, "before"), lambda c: record(c, "after"))
    g = {"__name__": "__main__", "__file__": entry, "__builtins__": builtins}
    out = io.StringIO()
    exception = None
    with contextlib.redirect_stdout(out):
        try:
            code = compile(sources[entry], entry, "exec")
            if traced:
                tracer.start()
            exec(code, g)
        except BaseException as e:
            tracer.stop()
            file, line = located(e, root)
            exception = {"type": type(e).__name__, "message": str(e), "file": file, "line": line}
        finally:
            tracer.stop()

    results = []
    for p, found, when_error in zip(probes, hits, when_errors):
        if when_error and not found:
            results.append({"ok": False, "message": f"cannot evaluate when {p['at']['when']!r}: {when_error}"})
        else:
            results.append(probe_result(p, found, g))
    return {"stdout": out.getvalue(), "exception": exception, "probes": results}


def probe_result(p, found, g):
    try:
        expected = eval(p["expected"], {"__builtins__": builtins})
    except Exception as e:
        return {"ok": False, "message": f"cannot evaluate expected {p['expected']!r}: {error(e)['$error']}"}
    at = p.get("at")
    if not at:
        try:
            v = evaluate(p["expr"], g)
        except Exception as e:
            return {"ok": False, "message": f"cannot evaluate {p['expr']!r} after the run: {e!r}"}
        return compare(v, repr(v), expected)
    if at.get("hit") == "count":
        return compare(len(found), repr(len(found)), expected)
    if not found:
        return {"ok": False, "message": f"line {at['line']} was never reached with that condition"}
    errors = [h for h in found if "error" in h]
    hit = at.get("hit")
    if hit == "all":
        if errors:
            return {"ok": False, "message": f"cannot evaluate {p['expr']!r}: {errors[0]['error']}"}
        values = [h["value"] for h in found]
        return compare(values, repr(values), expected)
    if hit is None:
        if len(found) != 1:
            return {"ok": False, "message": f"the point is hit {len(found)} times; set at.hit"}
        chosen = found[0]
    elif hit == "last":
        chosen = found[-1]
    elif hit == "deepest":
        chosen = max(found, key=lambda h: h["depth"])
    else:
        if hit > len(found):
            return {"ok": False, "message": f"hit {hit} asked for, the point is hit {len(found)} times"}
        chosen = found[hit - 1]
    if "error" in chosen:
        return {"ok": False, "message": f"cannot evaluate {p['expr']!r}: {chosen['error']}"}
    return compare(chosen["value"], chosen["repr"], expected)


def compare(actual, actual_repr, expected):
    return {"ok": same_value(actual, expected), "actual": actual_repr}


NUMBERS = (bool, int, float, complex)


def same_value(a, b):
    """a == b, with numbers of the same type in the same places: 3 is not 3.0, 1 is not True."""
    try:
        if not a == b:
            return False
    except Exception:
        return False
    return same_kinds(a, b, 0)


def same_kinds(a, b, depth):
    if depth > 20:
        return True
    if isinstance(a, NUMBERS) and isinstance(b, NUMBERS):
        return type(a) is type(b)
    if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
        return all(same_kinds(x, y, depth + 1) for x, y in zip(a, b))
    if isinstance(a, (set, frozenset)) and isinstance(b, (set, frozenset)):
        # Pair each item with the equal item of b: {True} == {1}, but they differ in kind.
        theirs = {y: y for y in b}
        return all(x in theirs and same_kinds(x, theirs[x], depth + 1) for x in a)
    if isinstance(a, dict) and isinstance(b, dict):
        keys = {k: k for k in b}
        return all(
            k in keys and same_kinds(k, keys[k], depth + 1) and same_kinds(a[k], b[k], depth + 1)
            for k in a
        )
    return True


# Keywords a code task may forbid, and the syntax each one means.
KEYWORDS = {
    "if": (ast.If, ast.IfExp),
    "for": (ast.For, ast.AsyncFor, ast.comprehension),
    "while": (ast.While,),
    "import": (ast.Import, ast.ImportFrom),
}


def outside_names(table, own=None):
    """The bare names a module's code reads that it does not define itself: built-ins and names
    from a star import. A variable, parameter or function of the player's own is not one, even
    when it shares a built-in's name."""
    if own is None:
        own = {s.get_name() for s in table.get_symbols() if s.is_assigned() or s.is_namespace()}
    found = set()
    for s in table.get_symbols():
        name = s.get_name()
        if not s.is_referenced():
            continue
        if table.get_type() in ("module", "class") and s.is_assigned():
            # `min = min` here reads the built-in before it binds the name.
            if hasattr(builtins, name) and not s.is_namespace():
                found.add(name)
        elif s.is_global() and name not in own:
            found.add(name)
    for child in table.get_children():
        found |= outside_names(child, own)
    return found


def forbidden_uses(sources, forbidden):
    """The forbidden names and keywords a solution's source uses, in the order given. A bare name
    counts only when it is not the solution's own (see outside_names); a method counts on any
    object."""
    used = set()
    for code in sources:
        try:
            tree = ast.parse(code)
            used |= outside_names(symtable.symtable(code, "solution.py", "exec"))
        except SyntaxError:
            continue  # It fails its tests instead.
        for node in ast.walk(tree):
            if isinstance(node, ast.ImportFrom) and node.module:
                used.update(node.module.split("."))
            if isinstance(node, ast.Attribute):
                used.add(node.attr)
            elif isinstance(node, ast.alias):
                used.update(node.name.split("."))
            for word, kinds in KEYWORDS.items():
                if isinstance(node, kinds):
                    used.add(word)
    return [word for word in forbidden if word in used]


# ---------------------------------------------------------------------------------------------
# Hidden tests


def raised_as(kind):
    """The names a test may expect for an exception class, as raised_as in harness.py."""
    if kind is getattr(builtins, kind.__name__, None):
        return [kind.__name__]
    return [c.__name__ for c in kind.__mro__ if getattr(builtins, c.__name__, c) is c]


def tests_job(job, root):
    sources = write_files(root, job["files"])
    results = []
    for test in job["tests"]:
        for name in list(sys.modules):
            mod = sys.modules[name]
            if (getattr(mod, "__file__", None) or "").startswith(root):
                del sys.modules[name]
        ns = {"__builtins__": builtins, "__name__": "__test__"}
        sink = io.StringIO()
        set_alarm(TEST_SECONDS)
        try:
            with contextlib.redirect_stdout(sink):
                if job["single"]:
                    exec("from solution import *", ns)
                if test.get("setup"):
                    exec(test["setup"], ns)
                got = eval(test["call"], ns)
            set_alarm(0)
            if "raises" in test:
                results.append({"ok": False, "detail": f"returned {got!r} instead of raising"})
            else:
                expected = eval(test["expected"], {"__builtins__": builtins})
                try:
                    same = bool(got == expected)
                except Exception:
                    same = False
                results.append({"ok": same, "detail": f"returned {got!r}"})
        except Timeout:
            results.append({"ok": False, "detail": f"took longer than {TEST_SECONDS} seconds"})
        except BaseException as e:
            set_alarm(0)
            ok = "raises" in test and test["raises"] in raised_as(type(e))
            results.append({"ok": ok, "detail": f"raised {type(e).__name__}: {e}"})
        # A solution that must fail stops at its first failure, so a starter that loops for
        # ever costs one timeout, not one per test.
        if job.get("stopAtFailure") and not results[-1]["ok"]:
            break
    return {"tests": results, "forbidden": forbidden_uses(sources.values(), job.get("forbidden", []))}


# ---------------------------------------------------------------------------------------------
# Visualisation steps


class Labels:
    """Stable ids for objects across one run, in the order they are first seen."""

    def __init__(self, prefix):
        self.prefix = prefix
        self.ids = {}
        self.keep = []

    def of(self, obj):
        key = id(obj)
        if key not in self.ids:
            self.ids[key] = f"{self.prefix}{len(self.ids) + 1}"
            self.keep.append(obj)
        return self.ids[key]

    def order(self, label):
        return int(label[len(self.prefix):])


def derive_sequence(b, ns):
    arrays = []
    for a in b["arrays"]:
        item = {}
        try:
            v = bound(a["expr"], ns, [])
            item["cells"] = [value(x) for x in v]
        except Exception as e:
            item["cells"] = error(e)
        item["pointers"] = {}
        for p in a.get("pointers", []):
            try:
                i = bound(p["expr"], ns, None)
                item["pointers"][p["name"]] = i if i is None or isinstance(i, int) else repr(i)
            except Exception as e:
                item["pointers"][p["name"]] = error(e)
        if a.get("range"):
            try:
                ends = [bound(a["range"][k], ns, None) for k in ("from", "to")]
                item["range"] = None if None in ends else ends
            except Exception as e:
                item["range"] = error(e)
        arrays.append(item)
    vars_ = {}
    for v in b.get("vars", []):
        try:
            vars_[v["name"]] = value(bound(v["expr"], ns, None))
        except Exception as e:
            vars_[v["name"]] = error(e)
    return {"arrays": arrays, "vars": vars_}


def derive_mapping(b, ns):
    tables = []
    for t in b["tables"]:
        try:
            v = bound(t["expr"], ns, [])
            if t["kind"] == "set":
                tables.append({"items": value(set(v))})
            elif t["kind"] == "dict":
                tables.append({"entries": [[value(k), value(x)] for k, x in dict(v).items()]})
            else:
                tables.append({"rows": [[value(c) for c in row] for row in v]})
        except Exception as e:
            tables.append(error(e))
    return {"tables": tables}


def is_user_class(obj, modules):
    return isinstance(obj, type) and obj.__module__ in modules


def derive_frames(b, ctx, labels, modules):
    objects = {}
    order = []

    def slot(v):
        if v is None or isinstance(v, (bool, int, float, str)):
            return value(v)
        visit(v)
        return {"ref": labels.of(v)}

    def visit(v):
        label = labels.of(v)
        if label in objects:
            return
        objects[label] = None
        order.append(label)
        if isinstance(v, (list, tuple, set, frozenset)) or type(v).__name__ == "deque":
            kind = "tuple" if isinstance(v, tuple) else "set" if isinstance(v, (set, frozenset)) else "list"
            items = sorted(v, key=sort_key) if kind == "set" else list(v)
            objects[label] = {"id": label, "kind": kind, "items": [slot(x) for x in items]}
        elif isinstance(v, dict):
            objects[label] = {"id": label, "kind": "dict", "entries": [[slot(k), slot(x)] for k, x in v.items()]}
        elif is_user_class(v, modules):
            bases = [labels.of(c) for c in v.__bases__ if is_user_class(c, modules)]
            for c in v.__bases__:
                if is_user_class(c, modules):
                    visit(c)
            methods = [n for n, x in v.__dict__.items() if isinstance(x, (types.FunctionType, staticmethod, classmethod, property))]
            attrs = [
                {"name": n, "value": slot(x)}
                for n, x in v.__dict__.items()
                if not n.startswith("__") and n not in methods
            ]
            objects[label] = {"id": label, "kind": "class", "name": v.__name__, "bases": bases, "methods": methods, "attrs": attrs}
        elif hasattr(v, "__dict__") and not isinstance(v, (types.FunctionType, types.ModuleType, type)):
            cls = type(v)
            if is_user_class(cls, modules):
                visit(cls)
            attrs = [{"name": n, "value": slot(x)} for n, x in vars(v).items()]
            objects[label] = {"id": label, "kind": "instance", "class": cls.__name__, "attrs": attrs}
        else:
            objects[label] = {"id": label, "kind": "list", "items": [repr(v)]}

    frames = []
    names = b.get("names")
    for f in frames_of(ctx):
        local = f.f_globals if f.f_code.co_name == "<module>" else f.f_locals
        shown = []
        for name, v in list(local.items()):
            if names is not None and name not in names:
                continue
            if names is None and (
                name.startswith("__")
                or isinstance(v, (types.FunctionType, types.ModuleType, types.BuiltinFunctionType))
                or (isinstance(v, type) and not is_user_class(v, modules))
            ):
                continue
            shown.append({"name": name, "value": slot(v)})
        if names is not None:
            shown.sort(key=lambda s: names.index(s["name"]))
        frames.append({"name": "global" if f.f_code.co_name == "<module>" else f.f_code.co_name, "vars": shown})
    ordered = sorted(order, key=labels.order)
    return {"frames": frames, "objects": [objects[label] for label in ordered]}


def derive_linked(b, ns, labels):
    nodes = {}
    pointers = {}

    def walk(node):
        while node is not None and labels.of(node) not in nodes:
            label = labels.of(node)
            nxt = getattr(node, b["next"], None)
            entry = {"id": label, "value": value(getattr(node, b["value"], None)), "next": labels.of(nxt) if nxt is not None else None}
            if b.get("prev"):
                prev = getattr(node, b["prev"], None)
                entry["prev"] = labels.of(prev) if prev is not None else None
                nodes[label] = entry
                walk(prev)
            nodes[label] = entry
            node = nxt

    for p in b["pointers"]:
        try:
            target = bound(p["expr"], ns, None)
        except Exception as e:
            pointers[p["name"]] = error(e)
            continue
        pointers[p["name"]] = labels.of(target) if target is not None else None
        walk(target)
    ordered = sorted(nodes, key=labels.order)
    return {"nodes": [nodes[label] for label in ordered], "pointers": pointers}


TREE_MARKS = ("active", "done", "found", "dim")
GRID_MARKS = ("active", "done", "read", "dim")


def derive_marks(expr, ns, key, allowed):
    """A marks binding: a dict from node or cell to a mark name, or None for no mark."""
    try:
        got = dict(bound(expr, ns, {}))
    except Exception as e:
        return error(e)
    out = {}
    for k, mark in got.items():
        if mark is None:
            continue
        if mark not in allowed:
            return {"$error": f"{mark!r} is not one of {', '.join(allowed)}"}
        out[key(k)] = mark
    return out


class CallTree:
    """Every call of one function so far, as a tree: each call is a child of the call it was
    made from. A node's value is the binding's expression, read when the call starts; its note
    is the value it returned, once it has."""

    def __init__(self, binding):
        self.binding = binding
        self.nodes = []
        self.active = {}
        self.error = None

    def called(self, ctx, ns):
        frame = ctx["frame"]
        if frame.f_code.co_name != self.binding["function"]:
            return
        # The nearest enclosing call of the function, walking out from the caller.
        parent, node = None, ctx["top"][1]
        while node is not None and parent is None:
            parent = self.active.get(id(node[0]))
            node = node[1]
        if parent is None and self.nodes:
            self.error = f"{self.binding['function']} is called twice from outside itself; trace one call"
        try:
            v = value(bound(self.binding["expr"], ns, None))
        except Exception as e:
            v = error(e)
        node = {"id": f"c{len(self.nodes) + 1}", "value": v, "children": [], "frame": frame}
        if parent is not None:
            parent["children"].append(node["id"])
        self.nodes.append(node)
        self.active[id(frame)] = node

    def returned(self, frame, result):
        node = self.active.pop(id(frame), None)
        if node is not None:
            node["done"] = True
            if result is not None:
                node["note"] = value(result)

    def derive(self, ctx):
        if self.error:
            return {"root": {"$error": self.error}, "nodes": [], "pointers": {}}
        live = {id(f) for f in frames_of(ctx)}
        nodes = []
        for n in self.nodes:
            out = {"id": n["id"], "value": n["value"], "children": list(n["children"])}
            if "note" in n:
                out["note"] = n["note"]
            # Drafted marks: calls still running are active, finished ones are done.
            out["mark"] = "done" if n.get("done") else "active" if id(n["frame"]) in live else None
            nodes.append(out)
        return {"root": nodes[0]["id"] if nodes else None, "nodes": nodes, "pointers": {}}


def derive_tree(b, ns, labels):
    try:
        root = bound(b["expr"], ns, [] if b["shape"] == "heap" else None)
    except Exception as e:
        return {"root": error(e), "nodes": [], "pointers": {}}
    pointers = {}
    if b["shape"] == "heap":
        heap = list(root)
        nodes = [
            {"id": f"h{i}", "value": value(x), "children": [f"h{c}" for c in (2 * i + 1, 2 * i + 2) if c < len(heap)]}
            for i, x in enumerate(heap)
        ]
        for p in b.get("pointers", []):
            try:
                i = bound(p["expr"], ns, None)
                pointers[p["name"]] = f"h{i}" if isinstance(i, int) else None
            except Exception as e:
                pointers[p["name"]] = error(e)
        out = {"root": "h0" if heap else None, "nodes": nodes, "pointers": pointers}
        if b.get("marks"):
            out["marks"] = derive_marks(b["marks"], ns, lambda i: f"h{i}", TREE_MARKS)
        return out

    nodes = {}

    def kids(node):
        if b["shape"] == "binary":
            return [getattr(node, name, None) for name in b["children"]]
        held = getattr(node, b["children"][0], None) or []
        return list(held.values()) if isinstance(held, dict) else list(held)

    def walk(node):
        if node is None or labels.of(node) in nodes:
            return
        label = labels.of(node)
        children = kids(node)
        nodes[label] = {
            "id": label,
            "value": value(getattr(node, b["value"], None)),
            "children": [labels.of(c) if c is not None else None for c in children],
        }
        for c in children:
            walk(c)

    walk(root)
    for p in b.get("pointers", []):
        try:
            target = bound(p["expr"], ns, None)
            pointers[p["name"]] = labels.of(target) if target is not None else None
        except Exception as e:
            pointers[p["name"]] = error(e)
    ordered = sorted(nodes, key=labels.order)
    out = {
        "root": labels.of(root) if root is not None else None,
        "nodes": [nodes[label] for label in ordered],
        "pointers": pointers,
    }
    if b.get("marks"):
        out["marks"] = derive_marks(b["marks"], ns, labels.of, TREE_MARKS)
    return out


def derive_grid(b, ns):
    out = {}
    try:
        out["rows"] = [[value(c) for c in row] for row in bound(b["expr"], ns, [])]
    except Exception as e:
        out["rows"] = error(e)
    out["pointers"] = {}
    for p in b.get("pointers", []):
        try:
            cell = bound(p["expr"], ns, None)
            out["pointers"][p["name"]] = None if cell is None else [cell[0], cell[1]]
        except Exception as e:
            out["pointers"][p["name"]] = error(e)
    if b.get("marks"):
        marks = derive_marks(b["marks"], ns, lambda cell: (cell[0], cell[1]), GRID_MARKS)
        out["marks"] = marks if "$error" in marks else [
            {"cell": [r, c], "mark": m} for (r, c), m in sorted(marks.items())
        ]
    return out


def derive_graph(b, ns):
    try:
        adjacency = dict(bound(b["edges"], ns, {}))
    except Exception as e:
        return {"nodes": error(e)}
    nodes, edges, seen = [], [], set()
    directed = b.get("directed", True)
    for node, outs in adjacency.items():
        if str(node) not in nodes:
            nodes.append(str(node))
        for item in outs:
            if isinstance(item, (tuple, list)) and len(item) == 2:
                edge = {"from": str(node), "to": str(item[0]), "label": value(item[1])}
            else:
                edge = {"from": str(node), "to": str(item)}
            if edge["to"] not in nodes:
                nodes.append(edge["to"])
            # An undirected graph lists each edge under both ends: draw it once.
            key = (edge["from"], edge["to"]) if directed else frozenset((edge["from"], edge["to"]))
            if key not in seen:
                seen.add(key)
                edges.append(edge)
    out = {"nodes": nodes, "edges": edges}
    if b.get("values"):
        try:
            out["values"] = {str(k): value(v) for k, v in dict(bound(b["values"], ns, {})).items()}
        except Exception as e:
            out["values"] = error(e)
    if b.get("marks"):
        out["marks"] = derive_marks(b["marks"], ns, str, TREE_MARKS)
    return out


def derive_intervals(b, ns):
    rows = []
    for r in b["rows"]:
        try:
            rows.append([[value(s), value(e)] for s, e in bound(r["expr"], ns, [])])
        except Exception as e:
            rows.append(error(e))
    return {"rows": rows}


def hint(ctx, seen):
    """A short note for a drafted caption: what the step changed."""
    frame = ctx["frame"]
    local = frame.f_globals if frame.f_code.co_name == "<module>" else frame.f_locals
    now = {
        n: short(v)
        for n, v in list(local.items())
        if not n.startswith("__") and not isinstance(v, (types.FunctionType, types.ModuleType, type))
    }
    before = seen.get(id(frame), {})
    seen[id(frame)] = now
    if ctx["event"] == "call":
        args = inspect.getargvalues(frame)
        shown = ", ".join(short(args.locals.get(a)) for a in args.args)
        return f"call {frame.f_code.co_name}({shown})"
    parts = [f"{n} = {v}" for n, v in now.items() if before.get(n) != v]
    if ctx["raises"]:
        parts.append(f"raises {ctx['raises']}")
    elif ctx["returns"]:
        parts.append(f"returns {short(ctx['returning'])}")
    return ", ".join(parts)


def short(v):
    text = value(v)
    text = text if isinstance(text, str) and not isinstance(v, str) else repr(v)
    return text if len(text) <= 40 else text[:37] + "..."


def steps_job(job, root):
    files = [{"path": "main.py", "code": job["code"]}]
    sources = write_files(root, files)
    entry = os.path.join(root, "main.py")
    modules = {"__main__"}
    labels = {kind: Labels(prefix) for kind, prefix in (("frames", "o"), ("linked-list", "n"), ("tree", "t"))}
    trees = {i: CallTree(b) for i, b in enumerate(job["bind"]) if b["type"] == "tree" and b["shape"] == "calls"}
    want = job.get("want")
    mode = job["mode"]
    steps = []
    seen = {}
    state = {"k": 0, "error": None, "extra": 0}

    def derive(ctx, ns):
        views = []
        for i, b in enumerate(job["bind"]):
            t = b["type"]
            if t == "sequence":
                views.append(derive_sequence(b, ns))
            elif t == "mapping":
                views.append(derive_mapping(b, ns))
            elif t == "frames":
                views.append(derive_frames(b, ctx, labels["frames"], modules))
            elif t == "linked-list":
                views.append(derive_linked(b, ns, labels["linked-list"]))
            elif t == "tree":
                views.append(trees[i].derive(ctx) if i in trees else derive_tree(b, ns, labels["tree"]))
            elif t == "grid":
                views.append(derive_grid(b, ns))
            elif t == "graph":
                views.append(derive_graph(b, ns))
            elif t == "intervals":
                views.append(derive_intervals(b, ns))
            else:
                views.append(None)
        step = {"line": ctx["line"], "stack": stack_of(ctx), "views": views}
        if ctx["event"] == "call":
            step["event"] = "call"
        if ctx["returns"]:
            step["returns"] = value(ctx["returning"])
        if ctx["raises"]:
            step["raises"] = ctx["raises"]
        return step

    def describe(line, event):
        return f"the call on line {line}" if event == "call" else f"line {line}"

    def on_step(ctx):
        if ctx["file"] != "main.py":
            return
        ns = tracer.namespace(ctx)
        if mode == "draft":
            step = derive(ctx, ns)
            step["hint"] = hint(ctx, seen)
            steps.append(step)
            return
        if state["error"]:
            return
        k = state["k"]
        if k >= len(want):
            state["extra"] += 1
            return
        w = want[k]
        event = w.get("event", "line")
        match = ctx["line"] == w["line"] and ctx["event"] == event
        if match and w.get("when"):
            try:
                match = bool(evaluate(w["when"], ns))
            except Exception:
                match = False
        if not match:
            if mode == "all":
                state["error"] = (
                    f"step {k}: the run is on {describe(ctx['line'], ctx['event'])}, "
                    f"the step says {describe(w['line'], event)}"
                )
            return
        step = derive(ctx, ns)
        for key in ("ask", "result"):
            check = w.get(key)
            if not check:
                continue
            try:
                got = evaluate(check["expr"], ns)
                if key == "result":
                    step["result"] = {"value": value(got)}
                else:
                    expected = eval(check["expected"], {"__builtins__": builtins})
                    step["ask"] = {"ok": same_value(got, expected), "actual": repr(got)}
            except Exception as e:
                step[key] = {"ok": False, "actual": error(e)["$error"], "value": error(e)}
        steps.append(step)
        state["k"] = k + 1

    def on_call(ctx):
        ns = tracer.namespace(ctx)
        for tree in trees.values():
            tree.called(ctx, ns)
        on_step(ctx)

    def on_return(frame, result):
        for tree in trees.values():
            tree.returned(frame, result)

    tracer = Tracer(root, sources, lambda ctx: None, on_step, on_call, on_return)
    g = {"__name__": "__main__", "__file__": entry, "__builtins__": builtins}
    out = io.StringIO()
    exception = None
    with contextlib.redirect_stdout(out):
        try:
            code = compile(sources[entry], entry, "exec")
            if job.get("call"):
                exec(code, g)
                if job.get("setup"):
                    exec(job["setup"], g)
                tracer.start()
                eval(compile(job["call"], "<call>", "eval"), g)
            else:
                if job.get("setup"):
                    exec(job["setup"], g)
                tracer.start()
                exec(code, g)
        except BaseException as e:
            exception = f"{type(e).__name__}: {e}"
        finally:
            tracer.stop()

    result = {"steps": steps, "stdout": out.getvalue(), "exception": exception}
    if mode != "draft":
        result["error"] = state["error"]
        if not state["error"] and state["k"] < len(want):
            w = want[state["k"]]
            result["error"] = (
                f"step {state['k']}: {describe(w['line'], w.get('event', 'line'))} is not reached "
                "in order after the step before it" + (" with its `when` true" if w.get("when") else "")
            )
        if mode == "all" and state["extra"]:
            result["error"] = result["error"] or f"the run has {state['extra']} more steps after the last one"
    return result


def eval_job(job):
    """Evaluates standalone expressions, such as the arithmetic behind a system design answer."""
    results = []
    for expr in job["exprs"]:
        try:
            v = eval(compile(expr, "<calc>", "eval"), {"__builtins__": builtins, "math": math})
            number = isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)
            results.append({"value": v if number else None, "repr": repr(v)})
        except Exception as e:
            results.append({"value": None, "repr": error(e)["$error"]})
    return {"results": results}


def main():
    """Runs the job on stdin in the empty directory given as the only argument. The caller makes
    the directory and removes it, so it goes even when this process is killed."""
    job = json.load(sys.stdin)
    sys.setrecursionlimit(3000)
    root = os.path.realpath(sys.argv[1]) + os.sep
    sys.path.insert(0, root)
    os.chdir(root)
    kind = job["kind"]
    if kind == "run":
        result = run_job(job, root)
    elif kind == "tests":
        result = tests_job(job, root)
    elif kind == "eval":
        result = eval_job(job)
    else:
        result = steps_job(job, root)
    sys.stdout.write(json.dumps(result))


if __name__ == "__main__":
    main()
