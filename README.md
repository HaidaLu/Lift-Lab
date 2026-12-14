# LiftLab · Private weightlifting video review

LiftLab helps CrossFit and Olympic weightlifting athletes review one attempt at a time. Choose the movement, weight and camera angle, then open a clip. Your browser estimates body position and marks key moments so you can see what went well, where the lift first changed and what to check on your next attempt.

**English is the default.** Choose **中文** in the top-right menu for Simplified Chinese. LiftLab remembers your choice in this browser. Switching languages keeps your movement, video and playback position. Exported captions follow the selected language. Movement names stay in English.

## Run locally

Use Node.js 22.14 or newer (24 recommended), npm and a browser with WebGL 2. Analysis requires no API key or database.

```bash
npm ci
npm run dev
```

Open [LiftLab on localhost](http://127.0.0.1:4173). The pose model needs HTTP, so opening the HTML file directly will fail. For best results, use a steady 3–20 second clip showing your full body throughout one attempt. If a MOV file fails to decode, try H.264 MP4.

## Review a lift

- **Choose a movement.** The library covers 43 movements across seven rule groups, including the snatch, clean, jerk, thruster, cluster, squat and deadlift.
- **Inspect the evidence.** Use the skeleton overlay, slow motion, key moments, automatic pauses and steps of about 1/30 second. LiftLab estimates poses about eight times per second, up to 210 samples. The nearest sample time can differ from the playback time.
- **Check a missed snatch.** For barbell snatches, LiftLab compares shoulder, hip and wrist movement during recovery without requiring a manual marker. If a deliberate release and a miss look similar, the result may be uncertain. You can override the result and mark the first loss of control.
- **Plan the next attempt.** Review suggested drills, watch a demonstration or start another analysis from the movement library. Export a review as MP4 or WebM depending on browser support.

The home page example interpolates eight hand-authored poses. Real clips use MediaPipe. The model estimates body position in 2D and uses wrists as a proxy for the bar. It cannot establish the bar’s forward or backward path, diagnose an injury or confirm a strength deficit.

Direct bar tracking, calibrated displacement and velocity, joint-angle charts, 3D views, synchronized comparisons, training trends, multi-attempt segmentation and specialized miss detection for other movements remain future work.

## Privacy

Videos stay on your device. LiftLab saves up to 50 reviews in the current browser for this site, including pose snapshots, weights and feedback. It does not save the original video or sync across devices or domains.

Opening a demonstration loads YouTube’s privacy-enhanced player and sends a request to YouTube. Closing the dialog unloads the player. You can also open the original video on YouTube. Publishers retain rights to their videos. The repository contains only [video IDs](dist/config/videos.js).

## Customize feedback

Edit [coaching.js](dist/config/coaching.js) to change the bilingual snatch recovery templates. Refresh and analyze again to see changes. Saved reviews retain their previous results.

| Field | What to write |
| --- | --- |
| `issue` | Lead with the most important concern. Qualify uncertain findings. |
| `why` | Describe visible evidence. Keep `{hit}` for the first discrepancy and `{drop}` for the wrist drop. |
| `cue` | Give one check and a useful camera angle. |

For example, “Film from the side and check whether the bar rises with your shoulders during the first half of the recovery.” Keep the Chinese translation consistent. Avoid attributing a miss to unverified weakness.

[Rules](dist/config/rules.js) control the recovery window, pose intervals and normalized thresholds. Times are in seconds and coordinates are relative to frame dimensions. If the verdict is wrong, add a failing counterexample before adjusting thresholds.

## Development

Start with the [spec template](specs/TEMPLATE.md) and [current requirements](specs/005-project.md). Define inputs, privacy boundaries, success cases and counterexamples. Write regression tests first. Keep judgments independent of the language, wording and interface. When adding a movement, update its group, demo ID and expected test count.

```bash
npm test
npm run coverage
npx playwright install chromium
npm run test:e2e
npm run check
```

The combined check runs unit and browser tests. Coverage measures only `dist/engine.js` and says nothing about pose accuracy.

| Requirement | Regression coverage |
| --- | --- |
| A1 | English default, saved language, switching during playback and 390 px mobile layout |
| A2 | Synthetic recovery samples around 6.65, 7.15 and 7.27 seconds, one hidden wrist and bilingual template substitution |
| A3 | Stable releases, missing samples, manual overrides, reported direction, camera angle and low releases |
| A4 | All 43 demo dialogs, unique IDs, embed URLs, player removal and movement selection. YouTube responses are mocked. |
| A5 | Optional local clip test for saved overrides. Check the history limit and codec compatibility manually. |

The optional test expects a specific 11.93-second missed snatch clip, including a marker at 7.31 seconds. The private file is excluded. Adjust assertions for a different clip and keep personal videos outside `dist/` and Git.

```bash
LIFTLAB_MISS_VIDEO="/absolute/path/IMG_5974.mp4" npm run test:e2e
```

Check physical iPhones, real video playback, export captions, older reviews and varied lifting footage manually. Include the spec ID, test results, limitations and rollback steps in pull requests.

## Project files and deployment

**Keep `dist/` intact.** It contains the maintained static source. Deploy only this directory and roll back by redeploying a verified revision.

- `dist/index.html` and `app.js` handle the interface, decoding, playback, general feedback and export.
- `dist/engine.js` evaluates rules. `review.js` handles the timeline and manual review. `language.js` and [en.js](dist/config/en.js) localize the interface, history and captions.
- `dist/library.js` manages demonstrations. Replace unavailable videos in the ID mapping.
- `dist/vision_bundle.mjs` and `vision_wasm_internal.*` come from `@mediapipe/tasks-vision` 0.10.22-rc.20250304. The [Pose Landmarker Lite model](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task) is stored as `dist/pose.task`. See the [third-party license](dist/LICENSE.txt).
- `server.cjs` serves local development. Tests use Node’s test runner and Playwright. Run `npm run format` for Prettier.

### Optional archive import

If you received a full distribution archive and already have a separate Git checkout, extract the archive to `~/Downloads/lift-lab`. From the target checkout root, run the following commands. The importer expects the archive to include all hidden configuration files listed in [import.cjs](scripts/import.cjs).

```bash
node ~/Downloads/lift-lab/scripts/import.cjs
git status --short
```

The script copies missing files and leaves existing files intact. Exit code 2 means you need to compare and merge the listed files, especially README.md and .gitignore. It skips dependency installation, commits and pushes. Skip this step when working directly in the extracted folder.
