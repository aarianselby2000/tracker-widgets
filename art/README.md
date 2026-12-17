# The widgets' pictures

Since 5.8 each widget is one picture, drawn the way the Tracker draws it, with see-through buttons and a scrolling list on top.

1. `Widgets.update` asks `ArtView.show` for each placed widget. `ArtData` collects what it needs (the Tracker's widget data,
   entries waiting on the phone, what's open or chosen on the widget, and the phone's own weather, calendar and screen time).
2. `Art.layout` runs `assets/art.js` in Rhino: `draw(kind, json)` returns `{h, svg, hits:[[x, y, w, h, act, says]], list:{x, y, w, h, rows:[{h, svg, hits, ic}]}}`.
   Everything is in units: a widget is 360 wide, and as high as its shape on the home screen.
3. `Art.bitmap` draws the svg with AndroidSVG. `ArtView` puts the taps over it and fills the list (each row is a picture too,
   drawn before the widget is updated because new Android versions collect all rows at once, 800 KB at most).

An act is `{op: …}` (goes to `ActionReceiver`) or `{open: "food" | "money" | "study" | "studystart" | "ask", …}` (opens `EntryActivity`).
If anything fails, the widget is drawn with its older layout and the app's Settings page says why (`art_err`). Widgets that are
very small (under 230 x 150 dp) always use the older layout.

## Files
- `tracker.js`: drawings taken from the Tracker by `build.js`. `kit.js`: text, buttons, rows. `w_*.js`: one layout per widget. `main.js`: `draw`.
- Build: `node art/build.js <path to the typescript package>`. It writes `app/src/main/assets/art.js`, which is committed, so the app builds without Node.
- `pics.js`: the small drawings on the forms (Add food, Add entry, Quick add, studying) and the app's tiles (`t_*`). The same build writes them to `app/src/main/assets/pics.json`. The colors and backgrounds of the app's pages, its forms and the Sync card are in `Look.java`; each part of a page says what it is in its `android:tag`.
- `icon.js`: the app icon. `node art/icon.js` writes the three icon files and the icon's parts used inside the app (`ic_mark`, `ic_ring`, `ic_flame`); `node art/icon.js preview out.html` shows it at several sizes.
- AndroidSVG can't do everything a browser does: no `&amp;` in text (the kit writes CDATA), no CSS, no filters. Rhino needs ES5.

## Tests
Both need example data that isn't in the repo.
- `ArtTest`: `gradle testDebugUnitTest --tests '*ArtTest*' -PartData=<folder of {kind, data} files> -PartOut=<folder>` draws each example to a PNG.
- `TapTest`: `-PartWidget=<the Tracker's widget json>` puts every widget on a pretend home screen, taps it and checks what's sent.
- `AppTest`: opens each page of the app and the Sync card, and checks the colors, the buttons and a narrow phone with big text. Works without example data.
- `FormTest` checks the Add food form and typed answers and needs nothing.
