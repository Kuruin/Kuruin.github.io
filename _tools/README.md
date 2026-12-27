# /today, /today-test, /tcs and their tools

GitHub Pages skips folders starting with `_`, so nothing here is published.

## How the pages fit together

- `today/plan.js` is the scheduling engine: subjects, topics, time slots, and `schedule()`, which plans every day from today over what's left. It works in Node too, which is how the tests run it.
- `today/videos.js` lists every course video under its topic: `[title, seconds, youtubeId?]`. **Generated**: rebuild it, never hand-edit it. Topic minutes come from these lists.
- `today/index.html` draws the day. `today-test/index.html` is a test copy where Aptitude (Numerical, Reasoning, Verbal) follows New Sankalp 10.0 (course 904947): it loads `../today/plan.js` and its own generated `today-test/videos.js`, saves to its own keys (`today-test-plan-v1`, `today-test-tcs-v1`), has no sync, and, like /today, has the "Start again" box. Its first visit restarts Aptitude alone, since the video lists differ. `tcs/index.html` is the syllabus checklist.
- `sync.js` (site root) keeps ticks the same on every device through one fixed code (`PREP-XXXX`), saved in Firebase under `/sync/<code>`. The database link is at the top of `sync.js`. The database rules, set in the Firebase console (project kuruin-prep), allow reads and writes only at `/sync/<code>`.

**Saved ticks** (browser storage, shared by both pages):

- `today-plan-v1`: `{p: finished pieces per topic, x: one-off blocks, w: ticked videos per topic}`
- `tcs-syllabus-v1`: `{topicId: date}`. A finished TCS topic is stored here, so /today and /tcs agree.
- `sync-v1`: this device's sync code and state.
- `d` (in the plan key, synced on /today): `{goal: date}`, a goal's **Day 1** after a restart. `restartAll(s, today)`, behind the "Start again" box, clears every tick (/tcs and one-off blocks too) and sets it for every goal; `restart(s, goal, today)` does one goal; its Ahead / On time / Behind label then compares with the plan as it stood that day. /today-test restarts Aptitude on its first visit, because video ticks are saved by position and the lists differ.

**Rules**

- Aptitude keeps to the calendar: each part has its day in the plan as it stood on Aptitude's Day 1. A part whose day passed undone is a **missed part**: it drops out (the topic shows "6 hours of it missed") and the next topic starts on its own day, so Aptitude's dates only move earlier. Progress is a count per topic, so parts done today fill today's room first, then catch up missed parts (shown as extra), then run ahead. DSA, Spring Boot and Java extras still finish each lesson before the next.

- Topic ids are saved with the ticks. Never rename or reuse one: retire it instead (`j1` and `j2` are retired).
- The Ahead / On time / Behind label on each goal compares that subject's own ticked hours with the day-1 plan (`schedule(blank(), START)`), so one subject never moves another's label. The finish date beside it is a forecast, and it does move with other subjects, because they share time slots.
- When `plan.js`, `videos.js` or `sync.js` changes, raise its `?v=` in every page that loads it. The pre-commit hook blocks the commit otherwise.
- A topic with videos is finished only when all its videos are ticked. Ticked videos count as done time. Finished blocks count too, but if videos are left the topic waits, with no extra time planned. Ticking the last video finishes the topic. Ticking the topic box ticks every video. A tick on /tcs counts every video.

## Checks

Turn on the pre-commit hook once per clone: `git config core.hooksPath .githooks`. It runs the two Node test files and the `?v=` check. GitHub runs the same tests on every push (`.github/workflows/test.yml`).

- `node _tools/test/plan-test.js`: plan logic. Prints lines ending in OK and throws on the first failure. Some expectations hold dates: when the plan changes on purpose, update them.
- `node _tools/test/fuzz.js [runs] [seed]`: random ticks, unticks, video ticks and day changes through the same functions the page calls (`toggle`, `tapVideo`, `setDone`), checking the tick rules after every step. It prints the shortest step list for each broken rule. About 3 minutes for 300 runs, so it is not in the pre-commit hook: run it after any change to how ticking works, and turn each failure into a test in `plan-test.js`.
- Tick rules the fuzz holds: one tap always flips a block; tick then untick is a round trip; unticking a block leaves topics ticked elsewhere alone; ticking a subject never moves another subject's label; every part not done is planned exactly once, or missed (Aptitude only).
- `node _tools/test/sync-test.js`: sync against a fake Firebase and fake devices. Covers merging, one write per change, no echo loop, empty new codes, and joining.
- `_tools/test/break-today.js`: page test, run in a browser on the local server. Open `/today/`, load `/_tools/test/break-today.js` into the page, then run `await breakToday()`. It renders 8 saved states at 7 widths and 2 text sizes, then runs behaviour checks. Every width line should read `all widths ok`. A known leftover: at 320px with text at 32px the page is 349px wide.

## Publishing

`bash _tools/publish.sh` pushes `main`, then waits until the live site serves every changed file. Show the change to the owner and get a yes before publishing.

## Rebuilding the video lists

Run these when a course adds or changes videos, then check `git diff today/videos.js`:

1. `node _tools/cm-walk.js` lists every Campus Monk video into `data/cm-videos.txt`; `node _tools/cm-walk.js sankalp` lists New Sankalp 10.0's into `data/cm-sankalp-videos.txt`. It uses the course's public preview API, so no login is needed: `api.classplusapp.com/v2/course/preview/content/list/<course token>?folderId=<id>&limit=50&offset=<n>`. The root folder is `folderId=0`. Items with `contentType` 1 are folders and 2 are videos, with `duration` as `HH:MM:SS`. Course page: https://bfwhv.courses.store/courses/843502.
2. `node _tools/fetch-dsa.js` reads the DSA course (https://perryvegehan.github.io/PWP_2_Months/, the `const DATA =` line in its source) into `data/dsa-data.json`, and each video's length from its YouTube page (`"lengthSeconds"`) into `data/dsa-len.txt`. It fetches only missing lengths, so re-run it after failures.
3. `node _tools/make-videos.js` writes `today/videos.js`; `node _tools/make-videos.js sankalp` writes `today-test/videos.js` with its own rules (`SANKALP`). Its `RULES` list maps course folders and video titles to topic ids. It throws if a rule matches nothing, which usually means a course folder was renamed. DSA `d1` is sprint days 1–3; `d4`–`d60` are one sprint day each.

Then raise `videos.js?v=` in `today/index.html` (or `today-test/index.html`), and run the plan tests.

Sizing, in `plan.js`: a TCS topic needs its video time × 1.5 (practice), plus any fixed time for topics without videos, in 30-minute pieces. A DSA lesson needs its video time + 20 minutes per problem.
