// DSA-G6.1 Modules and Imports: what runs on import, what each imported name refers to, and the main guard.
import { py, type SubconceptInput } from "../../../schema";

/** Captures what an import or a run prints, for the hidden tests of the multi-file tasks. */
const quietly = (statement: string): string =>
  `import contextlib, io, runpy\nbuf = io.StringIO()\nwith contextlib.redirect_stdout(buf):\n    ${statement}\n`;

type Slot = number | string | { ref: string };

/**
 * One `frames` state for the visualisation: the module's global frame, an optional `fare` call
 * frame, and the list `bands` refers to, drawn as object o1, when it has been bound.
 */
const frameState = (globals: [string, Slot][], list?: number[], call?: [string, Slot][]) => ({
  type: "frames" as const,
  frames: [
    { name: "global", vars: globals.map(([name, value]) => ({ name, value })) },
    ...(call ? [{ name: "fare", vars: call.map(([name, value]) => ({ name, value })) }] : []),
  ],
  objects: list ? [{ id: "o1", kind: "list" as const, items: list }] : [],
});

/** Preset A's global frame: `__name__`, `bands` once bound, then `before` and `after`. */
const mainFrame = (list?: number[], before?: number, after?: number) => {
  const globals: [string, Slot][] = [["__name__", "__main__"]];
  if (list) globals.push(["bands", { ref: "o1" }]);
  if (before !== undefined) globals.push(["before", before]);
  if (after !== undefined) globals.push(["after", after]);
  return frameState(globals, list);
};

/** Presets B and C: the fares module's globals under the given `__name__`. */
const faresFrame = (name: string, stops?: number) =>
  frameState(
    [
      ["__name__", name],
      ["RATE", 3],
    ],
    undefined,
    stops === undefined ? undefined : [["stops", stops]],
  );

/** The two modules of the circular import exercise, as given to the player. */
const ACCOUNTS = py`
  from notify import send

  balances = {}


  def deposit(name, amount):
      balances[name] = balances.get(name, 0) + amount
      send(name, "deposit " + str(amount))
`;

const NOTIFY = py`
  from accounts import balances

  outbox = []


  def send(name, message):
      outbox.append(name + ": " + message + " (balance " + str(balances[name]) + ")")
`;

/** The bike hire script the split exercise starts from. */
const HIRE_SCRIPT = py`
  class Bike:
      def __init__(self, code, kind, rate):
          self.code = code
          self.kind = kind
          self.rate = rate

      def __repr__(self):
          return "Bike(" + repr(self.code) + ")"


  class Hire:
      def __init__(self, bike, hours):
          self.bike = bike
          self.hours = hours

      def cost(self):
          return self.bike.rate * self.hours


  bikes = {}
  hires = []


  def add_bike(bike):
      if bike.code in bikes:
          raise ValueError("duplicate bike " + bike.code)
      bikes[bike.code] = bike


  def hire_out(code, hours):
      bike = bikes.pop(code)
      hire = Hire(bike, hours)
      hires.append(hire)
      return hire


  def available(kind):
      return sorted(code for code, bike in bikes.items() if bike.kind == kind)


  def takings():
      total = 0
      for hire in hires:
          total += hire.cost()
      return total


  add_bike(Bike("R1", "road", 6))
  add_bike(Bike("R2", "road", 6))
  add_bike(Bike("M1", "mountain", 9))
  print(available("road"))
  print(hire_out("M1", 3).cost())
  print(hire_out("R2", 2).cost())
  print(available("road"), takings())
`;

const MODELS = py`
  class Bike:
      def __init__(self, code, kind, rate):
          self.code = code
          self.kind = kind
          self.rate = rate

      def __repr__(self):
          return "Bike(" + repr(self.code) + ")"


  class Hire:
      def __init__(self, bike, hours):
          self.bike = bike
          self.hours = hours

      def cost(self):
          return self.bike.rate * self.hours
`;

const STORAGE = py`
  from models import Hire

  bikes = {}
  hires = []


  def add_bike(bike):
      if bike.code in bikes:
          raise ValueError("duplicate bike " + bike.code)
      bikes[bike.code] = bike


  def hire_out(code, hours):
      bike = bikes.pop(code)
      hire = Hire(bike, hours)
      hires.append(hire)
      return hire


  def available(kind):
      return sorted(code for code, bike in bikes.items() if bike.kind == kind)


  def takings():
      total = 0
      for hire in hires:
          total += hire.cost()
      return total
`;

const HIRE_MAIN = py`
  from models import Bike
  from storage import add_bike, available, hire_out, takings

  if __name__ == "__main__":
      add_bike(Bike("R1", "road", 6))
      add_bike(Bike("R2", "road", 6))
      add_bike(Bike("M1", "mountain", 9))
      print(available("road"))
      print(hire_out("M1", 3).cost())
      print(hire_out("R2", 2).cost())
      print(available("road"), takings())
`;

/** The demo's output when main.py is run directly. */
const HIRE_OUTPUT = "\"['R1', 'R2']\\n27\\n12\\n['R1'] 39\\n\"";

export default {
  id: "dsa.program-structure.modules-and-imports",
  code: "DSA-G6.1",
  track: "dsa",
  tier: "gold",
  subtier: 3,
  pattern: "Program Structure",
  name: "Modules and Imports",
  summary:
    "Read a program spread over several files: what runs when a module is imported, which object each imported name refers to, what the main guard skips, and whose globals a function reads.",
  buildsOn: [
    "dsa.functions.functions-and-scope",
    "dsa.sequences.mutability-and-aliasing",
    "dsa.python-in-depth.memory-model-and-call-frames",
  ],
  followedBy: [],

  triggers: [
    "defined in another file",
    "imported from",
    "runs when imported",
    "shared configuration",
  ],

  primer: {
    body: [
      {
        kind: "text",
        text: "A module is a `.py` file, and `import` runs it. The first import of a module runs its top-level code from top to bottom and stores the finished module object in a cache, `sys.modules`, under the module's name. A later import of that name, from any file, takes the module from the cache and runs nothing.",
      },
      {
        kind: "code",
        language: "python",
        code: py`
          # units.py
          MILE = 1609

          # route.py
          import units            # binds units to the module
          from units import MILE  # binds route's own MILE to what units.MILE holds now
        `,
      },
      {
        kind: "text",
        text: "`import units` binds one name to the module, so `units.MILE` is looked up inside the module each time code reads it. `from units import MILE` gives the importer its own global `MILE`, bound to the object `units.MILE` held at that moment. Rebinding either name later leaves the other alone. A list or dictionary that both names refer to is still one object, so a change made to it through one name is seen through the other.",
      },
      {
        kind: "text",
        text: "Every module has its own globals. A function reads globals from the module where it was defined, whichever module calls it.",
      },
      {
        kind: "text",
        text: 'Python sets `__name__` to `"__main__"` in the file you run, and to the module\'s name in a file that is imported. Code under `if __name__ == "__main__":` runs only in the first case, so it is the place for demos and quick checks.',
      },
      {
        kind: "text",
        text: "A module goes into the cache as soon as its import starts, so a module it imports can receive it half-built.",
      },
    ],
    links: [
      {
        title: "Python tutorial: Modules",
        url: "https://docs.python.org/3/tutorial/modules.html",
      },
    ],
    references: [],
  },

  rubric: {
    subskills: [
      {
        id: "runs-once",
        title: "Runs once, then cached",
        statement:
          "Explain that importing a module runs its top-level code once and caches the result.",
        opening:
          '"Four modules each begin with `import catalogue`, and the first line of `catalogue.py` prints `stock read`. When the app starts, how many times is `stock read` printed, and what does the second import do?"',
        level4:
          '"Once. The first import runs `catalogue.py` from top to bottom and stores the finished module in `sys.modules` under the name `catalogue`. Every later `import catalogue` finds it there, binds the name and runs nothing, so it costs a dictionary lookup instead of a rerun. One edge case: if `catalogue.py` is also the file being run, it is `__main__`, and an `import catalogue` elsewhere runs it a second time as a new module. Another: while the first import is still running, the cached module is half-built, so a module it imports that does `from catalogue import x` can fail. If I really need it to run again, `importlib.reload(catalogue)` does that, but names bound earlier with `from catalogue import ...` keep the old objects."',
        belowLevel4:
          "The player says each import runs the file, or knows the file runs once but cannot say where the module is kept or what that means for a circular import.",
        followUps: [
          {
            when: "The player says the file runs once per importing module.",
            ask: '"The second module to import it gets the same module object as the first. Where did that object come from?"',
          },
        ],
      },
      {
        id: "import-forms",
        title: "import m or from m",
        statement:
          "Distinguish `import m` from `from m import x`, and predict what each name refers to after a reassignment.",
        opening:
          '"`limits.py` sets `MAX_ROWS = 40`. `export.py` does `import limits`, and `preview.py` does `from limits import MAX_ROWS`. A test then sets `limits.MAX_ROWS = 80`. What does each file read now?"',
        level4:
          '"`export.py` looks up `limits.MAX_ROWS` each time it uses it, so it now gets 80. `preview.py` has its own global `MAX_ROWS`, bound to 40 when it was imported, and the test rebinds the name inside `limits` only, so preview still reads 40. If `MAX_ROWS` were a list and the test appended to it, both files would see the change, because both names refer to the one list. So I use `import limits` for settings that can change while the program runs, and `from ... import` for functions and constants. The same rule says where a test must patch: the name in the module that does the lookup."',
        belowLevel4:
          "The player thinks `from m import x` makes a live link to `m.x`, or cannot separate rebinding the module's name from mutating a shared object.",
        followUps: [
          {
            when: "The player says preview now reads 80.",
            ask: '"Which module\'s globals hold the name `MAX_ROWS` that `preview.py` reads, and which statement changed it?"',
          },
        ],
      },
      {
        id: "main-guard",
        title: "The main guard",
        statement:
          'Predict what runs under `if __name__ == "__main__":` when a file is imported and when it is run.',
        opening:
          '"`poster.py` ends with `if __name__ == "__main__": draw()`. What is `__name__` inside `poster.py` when you run `python poster.py`, and when another file runs `import poster`? What runs in each case?"',
        level4:
          '"Run directly, `__name__` is `"__main__"`, so the whole file runs, `draw()` included. Imported, `__name__` is `"poster"`, the module\'s own name, so the guard is false and `draw()` is skipped. Everything above the guard still runs on import: the `def` lines and any top-level prints or assignments, so a slow call left up there still costs every importer. Edge case: if some module imports the running script by name, the file runs a second time as `poster`, with the guard false. The guard is the light fix; for real tests I would call the functions from a separate test file."',
        belowLevel4:
          "The player says nothing in the file runs on import, or cannot say what `__name__` holds in each case.",
      },
      {
        id: "whose-globals",
        title: "Whose globals",
        statement:
          "Trace a call chain that crosses three files and say which module's globals each function sees.",
        opening:
          '"`grow.py` has `STEP = 17` and `def bump(x): return x + STEP`. `plan.py` does `from grow import bump`, sets `STEP = 43` and defines `def again(x): return bump(bump(x))`. `main.py` sets `STEP = 31` and prints `plan.again(19)`. What prints, and which `STEP` does each function see?"',
        level4:
          "\"It prints 53. `bump` was defined in `grow.py`, so its global lookups go to `grow`'s globals: it adds 17 twice, 36 and then 53. `again` lives in `plan.py` and reads `bump` from `plan`'s globals, where the `from` import bound it; it never reads `STEP`. The 43 in plan and the 31 in main are other modules' globals, so nothing reads them. A name is looked up locally, then in the globals of the module that defined the function, then in the built-ins, never in the caller. If callers should choose the step, I would pass it as an argument rather than have them set `grow.STEP`, which changes it for every importer.\"",
        belowLevel4:
          "The player answers with the caller's value, or cannot say which module's globals a function reads.",
        followUps: [
          {
            when: "The player says `bump` reads 43 because `plan.py` called it.",
            ask: '"Where was `bump` defined, and where does a function look for a name it does not bind itself?"',
          },
        ],
      },
    ],
  },

  drills: [
    {
      id: "load-order",
      type: "trace",
      title: "A scoreboard over three files",
      subskills: ["runs-once", "whose-globals"],
      prompt: [
        "`main.py` imports `bonus`, which imports `scores`. Trace `main.py` by hand and answer each question.",
      ],
      tag: "trace:multi-file",
      program: [
        {
          path: "scores.py",
          code: py`
            print("scores loading")
            board = []


            def record(name, points):
                board.append((name, points))
                return len(board)
          `,
        },
        {
          path: "bonus.py",
          code: py`
            import scores

            print("bonus loading")
            scores.record("warm-up", 3)


            def double(name, points):
                return scores.record(name, 2 * points)
          `,
        },
        {
          path: "main.py",
          code: py`
            print("main starts")
            import bonus
            import scores
            from bonus import double

            print(scores.record("ana", 4))
            print(double("ben", 5))
            import bonus

            print(scores.board)
          `,
        },
      ],
      checkpoints: [
        {
          question: "What is printed, in order?",
          answer:
            "`main starts`, `scores loading`, `bonus loading`, `2`, `3`, then `[('warm-up', 3), ('ana', 4), ('ben', 10)]`.",
          check: {
            kind: "stdout",
            expected:
              "main starts\nscores loading\nbonus loading\n2\n3\n[('warm-up', 3), ('ana', 4), ('ben', 10)]\n",
          },
        },
        {
          question:
            "When `main.py` reaches line 3, what is in `board`? (`bonus.scores` is the scores module, reached through the name `bonus` gave it.)",
          answer:
            "`[('warm-up', 3)]`: importing `bonus` ran its top-level code, which recorded the warm-up.",
          check: {
            kind: "value",
            expr: "bonus.scores.board",
            expected: "[('warm-up', 3)]",
            at: { line: 3 },
          },
        },
        {
          question:
            "`main.py` names `bonus` in an import on lines 2, 4 and 8. How many times does line 3 of `bonus.py` run?",
          answer: "Once, during the import on line 2. The later imports find `bonus` in the cache.",
          check: { kind: "runs", file: "bonus.py", line: 3, expected: 1 },
        },
        {
          question: 'When `record` runs for `"ben"`, what is `points`?',
          answer: "10: `double` passes `2 * points`, so `record` receives 10, not 5.",
          check: {
            kind: "value",
            expr: "points",
            expected: "10",
            at: { file: "scores.py", line: 6, when: 'name == "ben"' },
          },
        },
        {
          question:
            "Line 3 of `main.py` imports `scores`. Why is `scores loading` not printed again?",
          answer:
            "`bonus.py` already imported `scores` while `main.py` was on line 2. The module is cached under its name, so the second import binds the name `scores` in `main.py` and runs nothing.",
          check: { kind: "judged" },
        },
        {
          question: "If lines 2 and 3 of `main.py` are swapped, does the output change? Why?",
          answer:
            "No. `scores` runs first either way: imported directly, or imported by `bonus` before `bonus` prints. Every later import of it is a cache hit.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "half-built",
      type: "predict",
      title: "Two modules that import each other",
      subskills: ["runs-once"],
      prompt: [
        "`ledger.py` and `audit.py` import each other. `main.py` imports `ledger` first.",
        "Give the output without running the code.",
      ],
      program: [
        {
          path: "ledger.py",
          code: py`
            import audit

            entries = []


            def add(x):
                entries.append(x)
                audit.note(x)
          `,
        },
        {
          path: "audit.py",
          code: py`
            import ledger

            log = []


            def note(x):
                log.append((x, len(ledger.entries)))
          `,
        },
        {
          path: "main.py",
          code: py`
            import ledger
            import audit

            ledger.add(5)
            ledger.add(7)
            print(audit.log)
          `,
        },
      ],
      expected: { kind: "prints", stdout: "[(5, 1), (7, 2)]\n" },
      explanation: [
        "`import ledger` puts `ledger` in the cache and starts running it. Its first line imports `audit`, whose first line imports `ledger` again: that finds the half-built module in the cache and binds it without running anything.",
        "`audit` only reads `ledger.entries` inside `note`, at call time. By then `ledger` has finished, so the lookup works.",
      ],
      followUps: [
        {
          question:
            "Change line 1 of `audit.py` to `from ledger import entries`. What happens now?",
          file: "audit.py",
          line: 1,
          replacement: "from ledger import entries",
          expected: { kind: "raises", exception: "ImportError", stdout: "" },
        },
      ],
    },
    {
      id: "theme",
      type: "predict",
      title: "Two names for a theme setting",
      subskills: ["import-forms"],
      prompt: [
        '`theme.py` holds two settings: `colour = "blue"` and `sizes = [12, 14]`.',
        "Give the output of `main.py` without running the code.",
      ],
      program: [
        {
          path: "theme.py",
          code: py`
            colour = "blue"
            sizes = [12, 14]
          `,
        },
        {
          path: "main.py",
          code: py`
            import theme
            from theme import colour, sizes

            theme.colour = "green"
            theme.sizes.append(16)
            print(colour, theme.colour)
            print(sizes)
            colour = "red"
            sizes = [10]
            print(theme.colour, theme.sizes)
          `,
        },
      ],
      expected: {
        kind: "prints",
        stdout: "blue green\n[12, 14, 16]\ngreen [12, 14, 16]\n",
      },
      explanation: [
        "Line 2 binds `main.py`'s own `colour` and `sizes` to the objects `theme` held then. Line 4 rebinds the name inside `theme` only, so `colour` stays `blue`.",
        "Line 5 changes the list itself, and both names refer to that one list, so `sizes` shows the 16.",
        "Lines 8 and 9 rebind `main.py`'s names, which `theme` never reads.",
      ],
      followUps: [
        {
          question:
            "Change line 5 so that `theme.sizes` still ends up as `[12, 14, 16]` but the second line printed is `[12, 14]`.",
          line: 5,
          replacement: "theme.sizes = theme.sizes + [16]",
          expected: { kind: "prints", stdout: "blue green\n[12, 14]\ngreen [12, 14, 16]\n" },
        },
      ],
    },
    {
      id: "reset-list",
      type: "predict",
      title: "A reset the checkout never sees",
      subskills: ["import-forms"],
      prompt: [
        "`cart.py` keeps a module-level list. `global items` inside `reset` lets that function rebind the module's own `items`. `checkout.py` imports the list by name.",
        "Give the output of `main.py` without running the code.",
      ],
      program: [
        {
          path: "cart.py",
          code: py`
            items = []


            def add(x):
                items.append(x)


            def reset():
                global items
                items = []
          `,
        },
        {
          path: "checkout.py",
          code: py`
            from cart import items


            def count():
                return len(items)
          `,
        },
        {
          path: "main.py",
          code: py`
            import cart
            import checkout

            cart.add("tea")
            cart.add("jam")
            print(checkout.count())
            cart.reset()
            cart.add("oat")
            print(checkout.count(), len(cart.items))
          `,
        },
      ],
      expected: { kind: "prints", stdout: "2\n2 1\n" },
      explanation: [
        "`checkout.items` and `cart.items` start as one list, so both adds are visible to `count`.",
        "`reset` binds `cart.items` to a new empty list. `checkout.items` still refers to the old list, which holds `tea` and `jam`, and the `oat` goes into the new one.",
      ],
      followUps: [
        {
          question: "Change one line of `cart.py` so that the program prints `2` and then `1 1`.",
          file: "cart.py",
          line: 10,
          replacement: "items.clear()",
          expected: { kind: "prints", stdout: "2\n1 1\n" },
        },
      ],
    },
    {
      id: "live-limit",
      type: "implement",
      title: "can_borrow reads the current limit",
      subskills: ["import-forms"],
      prompt: [
        "A library app keeps its loan limit in `rules.py`. An admin page can change `rules.MAX_LOANS` while the app runs, and `policy.py` keeps using the old limit.",
        "Rewrite `policy.py` so that `can_borrow(on_loan)` always compares with the current `rules.MAX_LOANS`. A member may borrow while `on_loan` is below the limit. Do not change `rules.py`.",
      ],
      starter: [
        { path: "rules.py", code: "MAX_LOANS = 3\n" },
        {
          path: "policy.py",
          code: py`
            from rules import MAX_LOANS


            def can_borrow(on_loan):
                return on_loan < MAX_LOANS
          `,
        },
      ],
      tests: [
        {
          setup: "import rules, policy",
          call: "(policy.can_borrow(2), policy.can_borrow(3))",
          expected: "(True, False)",
        },
        {
          setup: "import rules, policy\nrules.MAX_LOANS = 5",
          call: "policy.can_borrow(4)",
          expected: "True",
        },
        {
          setup: "import policy, rules\nrules.MAX_LOANS = 1",
          call: "policy.can_borrow(1)",
          expected: "False",
        },
        {
          setup: "import rules\nrules.MAX_LOANS = 6\nimport policy",
          call: "policy.can_borrow(5)",
          expected: "True",
        },
        { setup: "import rules", call: "rules.MAX_LOANS", expected: "3" },
      ],
      reference: [
        { path: "rules.py", code: "MAX_LOANS = 3\n" },
        {
          path: "policy.py",
          code: py`
            import rules


            def can_borrow(on_loan):
                return on_loan < rules.MAX_LOANS
          `,
        },
      ],
      alsoAccepted: [
        [
          { path: "rules.py", code: "MAX_LOANS = 3\n" },
          {
            path: "policy.py",
            code: py`
              def can_borrow(on_loan):
                  from rules import MAX_LOANS

                  return on_loan < MAX_LOANS
            `,
          },
        ],
      ],
      wrong: [
        {
          why: "Imports the module but copies the limit into a global of `policy` at import time, so a later change is never seen.",
          code: [
            { path: "rules.py", code: "MAX_LOANS = 3\n" },
            {
              path: "policy.py",
              code: py`
                import rules

                MAX_LOANS = rules.MAX_LOANS


                def can_borrow(on_loan):
                    return on_loan < MAX_LOANS
              `,
            },
          ],
        },
        {
          why: "Reads the limit in a default argument, which is evaluated once when the `def` runs, at import time.",
          code: [
            { path: "rules.py", code: "MAX_LOANS = 3\n" },
            {
              path: "policy.py",
              code: py`
                import rules


                def can_borrow(on_loan, limit=rules.MAX_LOANS):
                    return on_loan < limit
              `,
            },
          ],
        },
        {
          why: "Uses `from rules import *`, which binds `policy`'s own `MAX_LOANS` just like the original import.",
          code: [
            { path: "rules.py", code: "MAX_LOANS = 3\n" },
            {
              path: "policy.py",
              code: py`
                from rules import *


                def can_borrow(on_loan):
                    return on_loan < MAX_LOANS
              `,
            },
          ],
        },
      ],
    },
    {
      id: "whose-globals",
      type: "trace",
      title: "Three modules, three RATEs",
      subskills: ["whose-globals"],
      prompt: [
        "Each of the three files binds a global named `RATE`. Trace `main.py` by hand and answer each question.",
      ],
      tag: "trace:multi-file",
      program: [
        {
          path: "fees.py",
          code: py`
            RATE = 10


            def fee(amount):
                return amount * RATE // 100
          `,
        },
        {
          path: "billing.py",
          code: py`
            from fees import fee

            RATE = 25
            LABEL = "billing"


            def total(amount):
                extra = fee(amount)
                return LABEL, amount + extra + RATE
          `,
        },
        {
          path: "main.py",
          code: py`
            import billing

            RATE = 99
            LABEL = "main"
            print(billing.total(200))
            billing.RATE = 0
            print(billing.total(200))
          `,
        },
      ],
      checkpoints: [
        {
          question:
            "Inside `fee`, which frames are active, outermost first? Give the function names, separated by commas, starting with `module`.",
          answer:
            "`main.py`'s top-level code, then `total`, then `fee`. The chain crosses all three files.",
          check: {
            kind: "value",
            expr: "call_stack()",
            expected: "['<module>', 'total', 'fee']",
            at: { file: "fees.py", line: 5, hit: 1 },
          },
        },
        {
          question: "What value does `fee` read for `RATE` on the first call, and on the second?",
          answer: "10 both times: `fee` was defined in `fees.py`, so it reads `fees.py`'s globals.",
          check: {
            kind: "value",
            expr: "RATE",
            expected: "[10, 10]",
            accept: ["10", "'10 both times'", "'10 each time'"],
            at: { file: "fees.py", line: 5, hit: "all" },
          },
        },
        {
          question: "What are `extra` and `RATE` each time `total` reaches its `return`?",
          answer:
            "`(20, 25)` on the first call and `(20, 0)` on the second: line 6 of `main.py` rebinds `billing`'s own `RATE`.",
          check: {
            kind: "value",
            expr: "(extra, RATE)",
            expected: "[(20, 25), (20, 0)]",
            at: { file: "billing.py", line: 9, hit: "all" },
          },
        },
        {
          question: "What is printed?",
          answer: "`('billing', 245)`, then `('billing', 220)`.",
          check: { kind: "stdout", expected: "('billing', 245)\n('billing', 220)\n" },
        },
        {
          question: "`main.py` binds `RATE` and `LABEL` too. Why does neither reach the output?",
          answer:
            "They are `main.py`'s globals. `total` reads the globals of `billing.py`, where it was defined, and `fee` reads those of `fees.py`. A function never looks in its caller's module.",
          check: { kind: "judged" },
        },
        {
          question:
            "If line 1 of `billing.py` were `from fees import fee, RATE`, what would `fee` read, and what would `total` read?",
          answer:
            "`fee` would still read 10 from `fees.py`. `billing.py` would bind its own `RATE` to 10 on line 1 and then rebind it to 25 on line 3, so `total` reads 25, as before.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "name-check",
      type: "trace",
      title: "__name__ in two files",
      subskills: ["main-guard"],
      prompt: [
        "Both files print `__name__` and end with a main guard. You run `main.py`. Trace it by hand and answer each question.",
      ],
      tag: "trace:multi-file",
      program: [
        {
          path: "tools.py",
          code: py`
            print("tools:", __name__)


            def shout(s):
                return s.upper() + "!"


            if __name__ == "__main__":
                print(shout("tools test"))
          `,
        },
        {
          path: "main.py",
          code: py`
            import tools

            print("main:", __name__)
            if __name__ == "__main__":
                print(tools.shout("hi"))
          `,
        },
      ],
      checkpoints: [
        {
          question: "What is `__name__` when line 1 of `tools.py` runs?",
          answer: "`'tools'`: an imported file gets its module name.",
          check: {
            kind: "value",
            expr: "__name__",
            expected: "'tools'",
            at: { file: "tools.py", line: 1 },
          },
        },
        {
          question: "How many times does line 9 of `tools.py` run?",
          answer: "Never: inside `tools.py` the guard compares `'tools'` with `'__main__'`.",
          check: { kind: "runs", file: "tools.py", line: 9, expected: 0 },
        },
        {
          question: "What is printed?",
          answer: "`tools: tools`, `main: __main__`, then `HI!`.",
          check: { kind: "stdout", expected: "tools: tools\nmain: __main__\nHI!\n" },
        },
        {
          question: "What does running `tools.py` on its own print?",
          answer:
            "`tools: __main__`, then `TOOLS TEST!`. The file you run is always `__main__`, so its guard is true.",
          check: { kind: "judged" },
        },
        {
          question: "A test file does `import main`. What does that print?",
          answer:
            "`tools: tools`, then `main: main`. `main.py` is now an imported module named `main`, so its guard is false and `HI!` is not printed.",
          check: { kind: "judged" },
        },
      ],
    },
    {
      id: "main-twice",
      type: "predict",
      title: "A helper that imports the script",
      subskills: ["main-guard", "runs-once"],
      prompt: [
        "You run `main.py`. `helpers.py` imports `main` to reach something in it.",
        "Give the output without running the code.",
      ],
      program: [
        {
          path: "main.py",
          code: py`
            print("start", __name__)
            import helpers

            if __name__ == "__main__":
                print("run", helpers.twice(4))
          `,
        },
        {
          path: "helpers.py",
          code: py`
            import main


            def twice(x):
                return 2 * x


            print("helpers ready")
          `,
        },
      ],
      expected: {
        kind: "prints",
        stdout: "start __main__\nstart main\nhelpers ready\nrun 8\n",
      },
      explanation: [
        "The file you run is cached as `__main__`, not as `main`. So `import main` in `helpers.py` finds nothing under that name and runs `main.py` a second time, as a new module whose `__name__` is `main`.",
        "That second run imports `helpers`, which is already in the cache, half-built, so nothing runs again. Its guard is false, so it prints only `start main`.",
        "`helpers.py` then finishes, and the first run reaches its guard, which is true.",
      ],
    },
    {
      id: "guard-the-demo",
      type: "implement",
      title: "Move the checks under the guard",
      subskills: ["main-guard"],
      prompt: [
        "`convert.py` holds two conversion functions and two checks at the bottom. `weather.py` imports one of the functions, and every import prints the checks.",
        "Change `convert.py` so that the two checks run when `convert.py` is run directly and not when it is imported. Keep both functions importable, and do not change `weather.py`.",
      ],
      starter: [
        {
          path: "convert.py",
          code: py`
            def to_fahrenheit(c):
                return c * 9 / 5 + 32


            def to_celsius(f):
                return (f - 32) * 5 / 9


            print(to_fahrenheit(100))
            print(to_celsius(212))
          `,
        },
        {
          path: "weather.py",
          code: py`
            from convert import to_fahrenheit


            def describe(c):
                return str(c) + " C is " + str(to_fahrenheit(c)) + " F"
          `,
        },
      ],
      tests: [
        { setup: quietly("import weather"), call: "buf.getvalue()", expected: "''" },
        {
          setup: quietly('runpy.run_path("convert.py", run_name="__main__")'),
          call: "buf.getvalue()",
          expected: "'212.0\\n100.0\\n'",
        },
        { setup: "import weather", call: "weather.describe(0)", expected: "'0 C is 32.0 F'" },
        { setup: "import convert", call: "convert.to_celsius(50)", expected: "10.0" },
      ],
      reference: [
        {
          path: "convert.py",
          code: py`
            def to_fahrenheit(c):
                return c * 9 / 5 + 32


            def to_celsius(f):
                return (f - 32) * 5 / 9


            if __name__ == "__main__":
                print(to_fahrenheit(100))
                print(to_celsius(212))
          `,
        },
        {
          path: "weather.py",
          code: py`
            from convert import to_fahrenheit


            def describe(c):
                return str(c) + " C is " + str(to_fahrenheit(c)) + " F"
          `,
        },
      ],
      wrong: [
        {
          why: "Deletes the checks, so running `convert.py` directly checks nothing.",
          code: [
            {
              path: "convert.py",
              code: py`
                def to_fahrenheit(c):
                    return c * 9 / 5 + 32


                def to_celsius(f):
                    return (f - 32) * 5 / 9
              `,
            },
            {
              path: "weather.py",
              code: py`
                from convert import to_fahrenheit


                def describe(c):
                    return str(c) + " C is " + str(to_fahrenheit(c)) + " F"
              `,
            },
          ],
        },
        {
          why: 'Compares `__name__` with `"convert"`, which is true exactly when the file is imported, so the guard is the wrong way round.',
          code: [
            {
              path: "convert.py",
              code: py`
                def to_fahrenheit(c):
                    return c * 9 / 5 + 32


                def to_celsius(f):
                    return (f - 32) * 5 / 9


                if __name__ == "convert":
                    print(to_fahrenheit(100))
                    print(to_celsius(212))
              `,
            },
            {
              path: "weather.py",
              code: py`
                from convert import to_fahrenheit


                def describe(c):
                    return str(c) + " C is " + str(to_fahrenheit(c)) + " F"
              `,
            },
          ],
        },
        {
          why: "Puts the function definitions under the guard as well, so an importer finds no `to_fahrenheit`.",
          code: [
            {
              path: "convert.py",
              code: py`
                if __name__ == "__main__":

                    def to_fahrenheit(c):
                        return c * 9 / 5 + 32

                    def to_celsius(f):
                        return (f - 32) * 5 / 9

                    print(to_fahrenheit(100))
                    print(to_celsius(212))
              `,
            },
            {
              path: "weather.py",
              code: py`
                from convert import to_fahrenheit


                def describe(c):
                    return str(c) + " C is " + str(to_fahrenheit(c)) + " F"
              `,
            },
          ],
        },
      ],
    },
    {
      id: "where-is-it-bound",
      type: "trigger",
      title: "Eight unlabelled statements",
      subskills: ["import-forms", "whose-globals", "runs-once", "main-guard"],
      prompt: [
        "Each statement is shown without a label.",
        "Name the subconcept and the words that decided it. For the import ones, say in which file the name in question is actually bound, or which code runs.",
      ],
      statements: [
        {
          text: "A test file needs two helper functions from the reporting file, but the whole monthly report runs when imported, every time the tests start.",
          answer: "Modules and imports: the report call is top-level code in the reporting file",
          subconcept: "dsa.program-structure.modules-and-imports",
          why: '"Runs when imported": an import runs the file\'s top-level code, so the report belongs under the main guard.',
        },
        {
          text: "Checkout uses a `discount` that is defined in another file. An admin screen changes that file's `discount` while the shop is open, and checkout keeps charging the old discount.",
          answer:
            "Modules and imports: the `discount` checkout reads is bound in checkout's own file",
          subconcept: "dsa.program-structure.modules-and-imports",
          why: '"Defined in another file" but never updated: checkout bound its own name with `from ... import discount`, and the admin screen rebinds the other module\'s name.',
        },
        {
          text: "A traceback points at `format_money`, imported from `utils`, but `utils.py` has no `def format_money` anywhere.",
          answer:
            "Modules and imports: `utils.py` binds the name with an import of its own; the `def` is in the module that import names",
          subconcept: "dsa.program-structure.modules-and-imports",
          why: '"Imported from" a module that does not define it: follow each `from ... import` until a file binds the name with `def`.',
        },
        {
          text: "Three services read the timeout from one shared configuration module. A test raises the timeout, and two services use the new value while the third keeps the old one.",
          answer:
            "Modules and imports: the third service's `timeout` is bound in its own file, at import time",
          subconcept: "dsa.program-structure.modules-and-imports",
          why: '"Shared configuration" seen by some readers only: the two that see it look up `config.timeout`; the third copied the name with `from ... import`.',
        },
        {
          text: "Every savings account should use one interest rate, shared by all instances, and changing it once should change it for every account.",
          answer: "Classes and instances: a class attribute",
          subconcept: "dsa.object-oriented-programming.classes-and-instances",
          why: '"Shared by all instances" is a class attribute, DSA-S2.1. Nothing crosses a file.',
        },
        {
          text: "A function that should return a sorted copy of a playlist changes the original as well.",
          answer: "Mutability and aliasing",
          subconcept: "dsa.sequences.mutability-and-aliasing",
          why: '"Changes the original": the function mutates the list it was given instead of a copy, DSA-B2.3.',
        },
        {
          text: "A helper defined inside `summary()` cannot be called from the code below the function; that line fails with `NameError`.",
          answer: "Functions and scope",
          subconcept: "dsa.functions.functions-and-scope",
          why: '"Defined inside" a function makes the helper a local name of that call, DSA-B3.1. It is a scope question inside one file.',
        },
        {
          text: "A function with a default argument for its list of tags returns tags from earlier calls as well as its own.",
          answer: "Memory model: a mutable default argument",
          subconcept: "dsa.python-in-depth.memory-model-and-call-frames",
          why: '"Default argument": the default list is made once, when the `def` runs, and shared by every call, DSA-S1.1.',
        },
      ],
    },
  ],

  visualisation: {
    views: [{ id: "frames", type: "frames" }],
    programs: [
      {
        id: "bindings",
        code: py`
          import tariffs
          from tariffs import bands
          import meter
          import tariffs
          before = meter.charge(10)
          tariffs.bands = [2, 4]
          after = meter.charge(10)
        `,
        bind: [{ type: "frames", names: ["__name__", "bands", "before", "after"] }],
      },
      {
        id: "guarded",
        code: py`
          RATE = 3
          print("fares loaded as", __name__)


          def fare(stops):
              return stops * RATE


          if __name__ == "__main__":
              print(fare(4))
        `,
        bind: [{ type: "frames", names: ["__name__", "RATE", "stops"] }],
      },
    ],
    presets: [
      {
        id: "A",
        label:
          "tariffs.py holds bands = [5, 9]; meter.py appends 14 to it and charges units * tariffs.bands[0]",
        program: "bindings",
        setup: py`
          open("tariffs.py", "w").write("bands = [5, 9]\n")
          open("meter.py", "w").write("import tariffs\ntariffs.bands.append(14)\n\n\ndef charge(units):\n    return units * tariffs.bands[0]\n")
        `,
        lines: "all",
        steps: [
          {
            line: 1,
            caption:
              "First import of `tariffs`: its top-level code runs and binds its own `bands` to a new list. Module names are not drawn.",
            views: [mainFrame()],
          },
          {
            line: 2,
            caption:
              "`tariffs` is cached, so nothing runs. `main.py` gets its own name `bands`, pointing at the list `tariffs.bands` holds.",
            ask: {
              kind: "value",
              prompt: "What is `bands`?",
              answer: "[5, 9]",
              check: { expr: "bands", expected: "[5, 9]" },
            },
            views: [mainFrame([5, 9])],
          },
          {
            line: 3,
            caption:
              "`meter.py` runs for the first time. It appends 14 to `tariffs.bands`, which is the same list `main.py` calls `bands`.",
            ask: {
              kind: "value",
              prompt: "What is `bands` now?",
              answer: "[5, 9, 14]",
              check: { expr: "bands", expected: "[5, 9, 14]" },
            },
            views: [mainFrame([5, 9, 14])],
          },
          {
            line: 4,
            caption: "`tariffs` is already cached: nothing runs and nothing changes.",
            ask: {
              kind: "choice",
              prompt: "Does `tariffs.py` run again and put `bands` back to [5, 9]?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: "bands == [5, 9, 14]", expected: "True" },
            },
            views: [mainFrame([5, 9, 14])],
          },
          {
            line: 5,
            caption: "`charge` looks up `tariffs.bands[0]`, which is 5, so `before` is 50.",
            views: [mainFrame([5, 9, 14], 50)],
          },
          {
            line: 6,
            caption:
              "The name `bands` inside `tariffs` now points at a new list. `main.py`'s `bands` still points at the old one, so nothing drawn here changes.",
            ask: {
              kind: "choice",
              prompt: "What does `bands` in `main.py` hold now?",
              options: ["[2, 4]", "[5, 9, 14]"],
              answer: "[5, 9, 14]",
              check: { expr: "bands", expected: "[5, 9, 14]" },
            },
            views: [mainFrame([5, 9, 14], 50)],
          },
          {
            line: 7,
            caption:
              "`charge` looks up `tariffs.bands` at call time and finds the new list, so `after` is 10 times 2.",
            ask: {
              kind: "value",
              prompt: "What is `after`?",
              answer: "20",
              check: { expr: "after", expected: "20" },
            },
            views: [mainFrame([5, 9, 14], 50, 20)],
          },
        ],
      },
      {
        id: "B",
        label: "run directly",
        program: "guarded",
        lines: "all",
        steps: [
          {
            line: 1,
            caption: "The file you run is `__main__`. Bind `RATE` to 3.",
            views: [faresFrame("__main__")],
          },
          {
            line: 2,
            caption: "Print `fares loaded as __main__`.",
            views: [faresFrame("__main__")],
          },
          {
            line: 5,
            caption: "Define `fare`. Its body does not run yet.",
            views: [faresFrame("__main__")],
          },
          {
            line: 9,
            result: { expr: '__name__ == "__main__"', value: true },
            caption: 'The guard compares `"__main__"` with `"__main__"`.',
            ask: {
              kind: "choice",
              prompt: "Is the guard true?",
              options: ["Yes", "No"],
              answer: "Yes",
              check: { expr: '__name__ == "__main__"', expected: "True" },
            },
            views: [faresFrame("__main__")],
          },
          {
            line: 5,
            event: "call",
            stack: [
              { function: "<module>", line: 10 },
              { function: "fare", line: 5 },
            ],
            caption: "Call `fare(4)`: a new frame with `stops` bound to 4.",
            views: [faresFrame("__main__", 4)],
          },
          {
            line: 6,
            stack: [
              { function: "<module>", line: 10 },
              { function: "fare", line: 6 },
            ],
            caption: "`fare` reads `RATE` from its own module's globals and returns 12.",
            returns: 12,
            views: [faresFrame("__main__", 4)],
          },
          {
            line: 10,
            caption: "Print 12.",
            views: [faresFrame("__main__")],
          },
        ],
      },
      {
        id: "C",
        label: "the same file, imported by another file as module main",
        program: "guarded",
        call: '__import__("main")',
        lines: "all",
        steps: [
          {
            line: 1,
            caption:
              'Another file runs `import main`, so this file\'s top-level code runs with `__name__` set to `"main"`. Bind `RATE` to 3.',
            views: [faresFrame("main")],
          },
          {
            line: 2,
            caption: "Print `fares loaded as main`: top-level code runs on import too.",
            views: [faresFrame("main")],
          },
          {
            line: 5,
            caption: "Define `fare`, so importers can call it.",
            views: [faresFrame("main")],
          },
          {
            line: 9,
            result: { expr: '__name__ == "__main__"', value: false },
            caption:
              'The guard compares `"main"` with `"__main__"`: false, so `fare(4)` never runs.',
            ask: {
              kind: "choice",
              prompt: "Is the guard true?",
              options: ["Yes", "No"],
              answer: "No",
              check: { expr: '__name__ == "__main__"', expected: "False" },
            },
            views: [faresFrame("main")],
          },
        ],
      },
    ],
  },

  problems: [],

  exercises: [
    {
      id: "split-the-script",
      kind: "code",
      title: "Split the bike hire script",
      subskills: ["runs-once", "main-guard", "whose-globals"],
      statement: [
        "A bike hire shop runs everything from one script, `main.py`: two classes, the shop's records, four functions and a short demo at the bottom. `models.py` and `storage.py` are empty.",
        "Split it into three files. `models.py` holds `Bike` and `Hire`. `storage.py` holds `bikes`, `hires` and the four functions, and imports what it needs from `models.py`. `main.py` keeps the demo, which runs only when `main.py` is run directly. Each class and function is defined in exactly one file, and the demo prints what it printed before.",
      ],
      starter: [
        { path: "models.py", code: "# Bike and Hire go here.\n" },
        { path: "storage.py", code: "# The records and the four functions go here.\n" },
        { path: "main.py", code: HIRE_SCRIPT },
      ],
      tests: [
        {
          setup: "from models import Bike, Hire\nh = Hire(Bike('X', 'road', 4), 5)",
          call: "h.cost()",
          expected: "20",
        },
        {
          setup:
            "import models, storage\nstorage.add_bike(models.Bike('A', 'road', 5))\nh = storage.hire_out('A', 2)",
          call: "type(h) is models.Hire",
          expected: "True",
        },
        {
          setup:
            "import models, storage\nstorage.add_bike(models.Bike('Q', 'kids', 2))\nstorage.add_bike(models.Bike('P', 'kids', 2))",
          call: "storage.available('kids')",
          expected: "['P', 'Q']",
        },
        {
          setup: "import models, storage\nstorage.add_bike(models.Bike('A', 'road', 5))",
          call: "storage.add_bike(models.Bike('A', 'road', 7))",
          raises: "ValueError",
        },
        {
          setup:
            "import models, storage\nstorage.add_bike(models.Bike('A', 'road', 5))\nstorage.hire_out('A', 4)",
          call: "storage.takings()",
          expected: "20",
        },
        { setup: quietly("import main"), call: "buf.getvalue()", expected: "''" },
        {
          setup: quietly('runpy.run_path("main.py", run_name="__main__")'),
          call: "buf.getvalue()",
          expected: HIRE_OUTPUT,
        },
      ],
      reference: [
        { path: "models.py", code: MODELS },
        { path: "storage.py", code: STORAGE },
        { path: "main.py", code: HIRE_MAIN },
      ],
      wrong: [
        {
          why: "Copies `Hire` into `storage.py` instead of importing it, so `storage` makes objects of a second class that is not `models.Hire`.",
          code: [
            { path: "models.py", code: MODELS },
            {
              path: "storage.py",
              code: STORAGE.replace(
                "from models import Hire\n",
                "class Hire:\n    def __init__(self, bike, hours):\n        self.bike = bike\n        self.hours = hours\n\n    def cost(self):\n        return self.bike.rate * self.hours\n",
              ),
            },
            { path: "main.py", code: HIRE_MAIN },
          ],
        },
        {
          why: "Leaves the demo at the top level of `main.py`, so importing `main` runs it.",
          code: [
            { path: "models.py", code: MODELS },
            { path: "storage.py", code: STORAGE },
            {
              path: "main.py",
              code: HIRE_MAIN.replace('if __name__ == "__main__":\n', "if True:\n"),
            },
          ],
        },
        {
          why: 'Writes the guard as `__name__ == "main"`, which is never true for the file being run, so the demo never runs.',
          code: [
            { path: "models.py", code: MODELS },
            { path: "storage.py", code: STORAGE },
            {
              path: "main.py",
              code: HIRE_MAIN.replace('"__main__"', '"main"'),
            },
          ],
        },
      ],
    },
    {
      id: "registry-predict",
      kind: "predict",
      title: "A plugin that registers itself",
      subskills: ["runs-once", "import-forms", "whose-globals"],
      statement: [
        "A text tool keeps a registry of commands in three files. The plugin module `loud.py` registers its command when it is imported, and `main.py` registers one of its own. `global calls` inside `run` lets it rebind the registry's own `calls`.",
        "Give the output of `main.py` without running the code.",
      ],
      program: [
        {
          path: "registry.py",
          code: py`
            handlers = {}
            calls = 0


            def register(word, fn):
                handlers[word] = fn
                print("registered", word)


            def run(word, text):
                global calls
                calls += 1
                return handlers[word](text)
          `,
        },
        {
          path: "loud.py",
          code: py`
            import registry


            def loud(text):
                return text.upper()


            registry.register("loud", loud)
          `,
        },
        {
          path: "main.py",
          code: py`
            import loud
            from registry import register, calls
            import registry
            import loud


            def quiet(text):
                return text.lower()


            register("quiet", quiet)
            register("loud", quiet)
            print(registry.run("loud", "Hey"))
            print(registry.run("quiet", "Hey"))
            print(calls, registry.calls)
          `,
        },
      ],
      expected: {
        kind: "prints",
        stdout: "registered loud\nregistered quiet\nregistered loud\nhey\nhey\n0 2\n",
      },
      explanation: [
        "`import loud` runs `loud.py`, which imports `registry`, printing nothing, and registers `loud`. The second `import loud` finds the module in the cache, so `loud` is not registered again.",
        "`main.py` then registers `quiet` and registers `loud` a second time, replacing the upper-case handler, so both runs print `hey`.",
        "`run` rebinds `registry.calls`. The `calls` in `main.py` was bound to 0 by the `from` import and never changes.",
      ],
    },
    {
      id: "untangle",
      kind: "code",
      title: "Fix a circular import",
      subskills: ["runs-once", "import-forms"],
      statement: [
        "A bank keeps balances in `accounts.py` and a message queue in `notify.py`. Each module imports a name from the other, and importing either one fails with `ImportError`.",
        "Fix the two modules so that either one can be imported first, and each deposit still adds a message with the new balance to `notify.outbox`. Keep `balances` in `accounts.py` and `outbox` in `notify.py`, and do not copy either of them into the other module.",
      ],
      starter: [
        { path: "accounts.py", code: ACCOUNTS },
        { path: "notify.py", code: NOTIFY },
      ],
      tests: [
        {
          setup: "import accounts\naccounts.deposit('ana', 5)\nimport notify",
          call: "notify.outbox",
          expected: "['ana: deposit 5 (balance 5)']",
        },
        {
          setup:
            "import notify\nimport accounts\naccounts.deposit('bo', 3)\naccounts.deposit('bo', 4)",
          call: "notify.outbox",
          expected: "['bo: deposit 3 (balance 3)', 'bo: deposit 4 (balance 7)']",
        },
        {
          setup: "import notify, accounts\naccounts.deposit('cy', 2)",
          call: "accounts.balances",
          expected: "{'cy': 2}",
        },
      ],
      reference: [
        {
          path: "accounts.py",
          code: py`
            import notify

            balances = {}


            def deposit(name, amount):
                balances[name] = balances.get(name, 0) + amount
                notify.send(name, "deposit " + str(amount))
          `,
        },
        {
          path: "notify.py",
          code: py`
            import accounts

            outbox = []


            def send(name, message):
                balance = accounts.balances[name]
                outbox.append(name + ": " + message + " (balance " + str(balance) + ")")
          `,
        },
      ],
      alsoAccepted: [
        [
          {
            path: "accounts.py",
            code: py`
              from notify import send

              balances = {}


              def deposit(name, amount):
                  balances[name] = balances.get(name, 0) + amount
                  send(name, "deposit " + str(amount), balances[name])
            `,
          },
          {
            path: "notify.py",
            code: py`
              outbox = []


              def send(name, message, balance):
                  outbox.append(name + ": " + message + " (balance " + str(balance) + ")")
            `,
          },
        ],
      ],
      wrong: [
        {
          why: "Changes only `notify.py` to `import accounts`. Importing `notify` first still fails: `accounts` then asks the half-built `notify` for `send`, which is not defined yet.",
          code: [
            { path: "accounts.py", code: ACCOUNTS },
            {
              path: "notify.py",
              code: py`
                import accounts

                outbox = []


                def send(name, message):
                    balance = accounts.balances[name]
                    outbox.append(name + ": " + message + " (balance " + str(balance) + ")")
              `,
            },
          ],
        },
        {
          why: "Moves `from notify import send` to the bottom of `accounts.py`. That works when `accounts` is imported first, but importing `notify` first still asks a half-built `notify` for `send`.",
          code: [
            {
              path: "accounts.py",
              code: py`
                balances = {}


                def deposit(name, amount):
                    balances[name] = balances.get(name, 0) + amount
                    send(name, "deposit " + str(amount))


                from notify import send
              `,
            },
            { path: "notify.py", code: NOTIFY },
          ],
        },
        {
          why: "Breaks the cycle by giving `notify.py` its own `balances`, which no deposit ever updates, so `send` raises `KeyError`.",
          code: [
            { path: "accounts.py", code: ACCOUNTS },
            {
              path: "notify.py",
              code: NOTIFY.replace("from accounts import balances\n", "balances = {}\n"),
            },
          ],
        },
      ],
    },
  ],

  defence: [
    '"Which file binds each name your code reads, and which of them are copies made by `from ... import`?"',
    '"What runs when your module is imported, and what runs only when it is run directly?"',
    '"If another module changes a setting while the program runs, which of your files see the change, and why?"',
    '"Why do two modules that import names from each other fail, and how did you avoid it?"',
  ],
} satisfies SubconceptInput;
