# Spacing, alignment and scrolling pass

A pass over the renderer's two stylesheets, `src/renderer/src/styles/tokens.css` and `app.css`, plus one new behaviour: the left sidebar can be resized.
Nothing else in the markup, components or behaviour changed.
The screenshots in `screenshots/` show each screen before and after, at 1280 by 800.

## What was wrong, and what changed

### The frame

| Problem | Change |
|---|---|
| The brand row, the page header and the right strip's button sat on three centre lines, 34, 44 and 32 px down. | All three sit 40 px down. The right strip's button is 32 px, the size of the left one. |
| The left sidebar had two left edges: the logo, avatars and Add partner at 22 px, the nav icons and Settings at 26 px. | One edge at 28 px, which is also the page's own left padding. |
| A page that scrolls was narrower than one that does not by the scrollbar's width, so the content's right edge moved between Ladder and Today. | `main` keeps room for the scrollbar on every page (`scrollbar-gutter: stable`). Screens that fill the pane (setup, a match, a game) opt out. |

### Questions and answers

| Problem | Change |
|---|---|
| A multiple-choice option's text moved 8 px right when it was marked. | Every option has the same inset, marked or not. The mark is a bar in that inset. |
| The question row mixed four heights: 28 (numbers), 32 (arrows), 34 (Submit) and 38 (Lock in). | Everything on the row is 32 px. |
| A form field's name, its description and its box were all 4 px apart. | The name and description stay 4 px apart. The box sits 8 px below them. |
| The "Answer" label sat 2 px above the recorded answer. | 4 px. |
| Radio choices that wrap to a second row were 4 px apart. | 8 px. |
| File tabs on a multi-file code question floated 6 px above the editor, styled as if joined to it. | The tabs are plain rounded tabs 8 px above the editor. |
| A marked answer kept the empty rows of its box, so a one-line answer had a gap under it. | Once marked, a box is as tall as its text. While you answer, it keeps its rows. |
| Rows of a stacked answer table and form fields had 10 px of padding where question parts had 12. | 12 px. |

### Other screens

| Screen | Problem | Change |
|---|---|---|
| Today | The label, title, detail and Start button of the Next card were evenly spaced, 14 px apart. | The label, title and detail are 4 px apart. Start and the due list sit 16 px below. |
| Ladder | A pattern's name started 4 px left of the tier's name above it. | They start on the same line. |
| Setup | A step's title, its explanation, the content and the button were evenly spaced, 18 px apart. | The title and explanation are 8 px apart. The other blocks are 24 px apart. |
| Right sidebar | A doubled line under the tabs: the note header shares the class name `srow` with a Settings row and took its top border. | One line. |
| Right sidebar | Tabs, header, body and composer had left edges at 10, 16, 16 and 14 px. | The header, body and composer are at 16 px. |
| Account sheet | Tab labels started at 30 px and the rows under them at 18 px. | Both start at 20 px. |
| What's new | 16 px of padding on top, 24 at the sides, 20 at the bottom. | 20, 24 and 24. |
| Settings, account sheet | Scrolling past the end of the dialog scrolled the page behind it. | `overscroll-behavior: contain`. |
| Settings | A row reached with the keyboard could stop under the pinned heading. | `scroll-padding-top`. |
| A game's coding part | A field reached with the keyboard could stop behind the pinned Run row. | `scroll-padding-bottom`, on coding parts only. |

### Resizing the left sidebar

The right sidebar could already be dragged wider or narrower. The left one was fixed at 232 px.

- The left sidebar's right edge now drags, from 200 to 360 px. With the edge focused, the left and right arrow keys move it 16 px.
- The width is kept in `localStorage` under `prepair.nav.width`, on this computer only.
- The rail (the folded sidebar) stays 64 px and has no edge to drag. A locked sidebar (during a recall match) has none either.
- The page keeps at least 400 px between the two sidebars. In a narrow window, or beside a wide right sidebar, the left one is shown narrower than the width the player chose, down to 200 px. The chosen width is kept and comes back when there is room.
- A long player name in the standings ends in an ellipsis in a narrow sidebar.
- Dragging either edge follows how far the pointer moved. Before, the right sidebar jumped a few pixels when its edge was grabbed off-centre.
- Both sidebars use one component, `components/ResizeEdge.tsx`, lifted out of `SidePanel.tsx`.
  The left edge is named "Resize navigation" and the right one keeps "Resize sidebar".
- `sidebar-resize.png` shows the narrowest width and a wider one.

### The spacing scale

The scale had 14 steps, 2 px apart from 2 to 24.
Screens used 14, 16 and 18 px for the same job, such as a card's padding.

- `--s14`, `--s18` and `--s22` are removed. Each of their 63 uses moved to 12, 16, 20 or 24.
  From 12 px up, every step is now a multiple of 4.
- Card and row padding is 20 px at the sides wherever it was 18.
- `--h-btn-xs` is removed and `--h-btn-sm` is 32 px, down from 34.
  The two were 2 px apart and sat side by side on the question row.
  Every small button and the Settings text inputs are 2 px shorter.
- The steps below 12 px (2, 4, 6, 8, 10) are unchanged. They space things inside a control or a row.

## Not changed

- Type sizes and line heights. There are 13 sizes and 10 line heights, which is more than the app needs, but changing them moves every line of text.
- The drill pane's vertical layout (the program above, one question below). `design/mocks/vertical-space` settled it, and the e2e tests measure it.
- The right sidebar's tab bar when open. It is 48 px tall and sits at the top of the window, so its centre is 24 px down, not 40.
- A staged drill keeps the scrollbar room even though the page itself does not scroll there. Without it the page header would move 15 px between a drill and a lesson.

## Checks

- `bun run typecheck` and `bun run lint` pass.
- `e2e/app.e2e.mts`: all 31 tests passed on the spacing draft, including the recall match and the assistant. On the final code, the 29 tests that spend no match or assistant quota pass.
  The rail test now also drags the left sidebar wider, to its narrowest, as wide as the page allows, and back.
- `e2e/games.e2e.mts`: all 13 tests pass on the final code.
- Not run: the pair, account, packaged and update suites.
- Not captured: game and due-work screens, and a multi-file code question. Their rules changed, but the before-and-after set comes from `e2e/app.e2e.mts`, which does not visit them.
- The code screenshot (`drill-code-failing.png`) is scrolled differently before and after. The test takes it while the pane is still moving.
