# Tracker Widgets (Android)

Home-screen widgets for the claude.ai Tracker: **Food & water**, **Deadlines**, **Money**, **Schedule & study**.

## How the data gets there
The Tracker runs inside Claude, so the app can't read it directly. Since Tracker version 66, while the Tracker is open
(phone or laptop), it writes key/value rows to the **Widget** tab of a private Google Sheet: when something changes,
and at least every 15 minutes. Since version 67, rows `json1`, `json2`, … hold one JSON object with everything the
widgets draw (Health, Money, today's schedule for both people, School items, Inbox suggestions, applied phone entries).

A small Apps Script on that sheet (deployed as a web app with a secret key) is the app's link to it:
- `GET …/exec?k=KEY` returns the Widget tab and the ids still waiting in the queue.
- `POST {k, entries:[…]}` adds one row per entry to the **Phone Queue** tab.

While the Tracker is open it reads Phone Queue every 30 seconds, applies each entry the way its own buttons would,
and clears the row. Entries: `water {oz}`, `food {text}`, `supps {on, which}`, `money {dir,date,amount,type,source,card}`,
`prog {id,v}` (a School status), `sug {key,do,card}` (Add/Skip an Inbox suggestion), `text {from,body,app}` and
`quick {text}` (both sorted by the Inbox with Claude). Since 5.8 also `ask {ask, pick | text | guess | drop}` (a question about a photo),
`ask {ask, shares:[1, 0.5, 0], picks, pay}` (a shared receipt), `photo {…, shared}` and `sug {…, shares}` (a split receipt). Until the Tracker has applied an entry, the widgets draw it as pending (⏳).

The app doesn't wait for the Tracker to be opened: 20 seconds after the last tap it runs the Tracker out of sight until the
queue is empty (`AutoSyncWorker`, needs the one-time Claude sign-in in the app). A tap during such a sync is taken in by the
same one. Since 5.14 my PC's assistant can put entries in the same queue, and its phone app then asks for a sync through
`SyncDoor`, which only answers an app signed with the same key. Without that, the 30-minute refresh finds them.
Since 6.0 the PC also does the syncing: `TrackerRun` asks it through that phone app (`com.claudepc.sync`), and the hidden Tracker on
the phone is only the fallback for when the PC is off, asleep or signed out. Never both at once.

The widgets are only as fresh as the last time the Tracker was open; each one says how long ago that was.

## Widgets
- **Health:** calories, protein, carbs, fat, sodium and caffeine as the Tracker's own bars, your water level on a body figure (what you drank minus what was taken away, against your survival, functional and goal lines; bottles until the Tracker sends those numbers), today's food and what you eat often (＋ adds it again), bottle buttons, Food, camera, and streak buttons for Centrum Men, vitamin D, fiber gummies and creatine (one streak; morning 5 g and night 10 g, each ticks its brushing too). When Claude isn't sure about a photo the widget asks (tap an answer, type one, use the best guess, or don't log it). A shared receipt shows its items: tap Mine / Half / Theirs, then how you paid.
- **Money:** checking with the room above your minimum, card balances, savings and cash, this month's spending against last month's, recent entries; Spent / Got / camera open the Tracker's form.
- **Today:** you and Miranda side by side: what's on now, what's next, and the rest of the day.
- **School:** upcoming work with the Tracker's time-left chips and its status buttons (To do / Doing / Done; exams: Not started / Studying / Ready / Taken).
- **Inbox:** what the Tracker found in email and texts, with Add (or which card paid) / Skip, grouped by section. Each section shows its 3 newest; the rest are behind "+ N more" (per widget). Each section header has **Clear all**: the first tap turns it red ("Clear N?"), a second tap within 4 s skips every item in that section (one `sug {key,do:"skip"}` per item). A receipt with items can be **Split** before it's added (needs Tracker version 137).
- **Sleep & study, Calendar, Weather, Screen time (and Battery):** Weather and Screen time use only the phone's own data; Calendar adds the Tracker's days beside it.

Look (5.8): every widget is a picture drawn by the Tracker's own drawing code; see `art/README.md`. The layouts described next are the older ones, kept for very small widgets and as a backup.


Look (5.4): widget backgrounds are 65% opaque (`wbg_*`, `#A6181D24`) and the cards, rows and buttons inside them are light see-through tints (`item_bg`, `soft_plain`, `card_front`/`card_back`, `btn_bg`, `btn_quiet`, `wx_track`), so the wallpaper shows through. The day timeline and week chart are drawn as ARGB pictures with a clear background at up to 1.05x density (RGB_565 at 1.5x before) to stay under the ~1 MB a widget update can carry.

## Texts (optional)
With "Send my texts to the Tracker's Inbox" on and notification access granted, `TextListener` turns each incoming
message notification from the texting app into a `text` entry (sender and message). Sent messages and sign-in codes are skipped.

## Setup
1. Install `TrackerWidgets.apk` on the phone (allow installs from the app you open it with).
2. Open **Tracker Widgets**, paste the phone link (`…/exec?k=…`), tap **Save and test**.
3. Long-press the home screen → Widgets → Tracker Widgets.

A published CSV link of the Widget tab still works for reading only.

## Build and release
Needs Java 17, the Android SDK (platform 35) and Gradle 8.9.
```
gradle --no-daemon assembleRelease -PupdateRepo=aarianselby2000/tracker-widgets
```
Output: `app/build/outputs/apk/release/app-release.apk` (unused code left out by R8, see `app/shrink.pro`; signed with the debug key, and updates must keep that key).

To publish a version: raise `versionCode`/`versionName` in `app/build.gradle`, build, then
`gh release create b<versionCode> TrackerWidgets.apk --title "<versionName>" --notes "<what changed>"`.
The app's **Check for update** button reads the latest release, compares its `b<number>` tag with the installed
build number, downloads the attached `.apk` and opens Android's installer.

## Code
- `WidgetData.java`: download + parse the CSV, keep the last good copy.
- `Widgets.java`: builds each widget's view; tap opens the Tracker, ↻ refreshes.
- `ArtView.java`, `ArtData.java`, `Art.java`, `assets/art.js`: the drawn widgets (see `art/README.md`).
- `BaseWidget.java` / `RefreshWorker.java`: WorkManager refresh every 30 min and on demand.
- `MainActivity.java`: setup screen (paste link, test, see values).
