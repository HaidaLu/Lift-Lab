# LL-005 · English-first lift reviews

## User story

As a lifter, I want to review my videos locally, switch languages, customize feedback, watch demonstrations and track changes to the analysis rules.

## Acceptance criteria

- A1. Start in English unless the user has selected Simplified Chinese. Remember the selection across visits. Switching languages preserves the movement, video and playback position. The interface and exported captions use the same language.
- A2. For an unmarked snatch, if the shoulders and hips rise but the wrists lag, show sample times for the start of the rise, the first discrepancy and the wrist drop. Explain the limits of the estimate. Editing the wording must preserve the verdict.
- A3. A release after a stable finish, poor visibility or a manual success override must not trigger the same recovery warning. Hip height in one frame cannot establish a miss.
- A4. Each movement opens its own demo with options to watch on YouTube or start local analysis. Load the external player only when the demo opens and unload it on close.
- A5. Keep up to 50 analyses and pose snapshots locally. Keep private videos, upload records and credentials out of the repository.

## Out of scope

External AI services, accounts, precise bar tracking and cross-device sync. Demo playback depends on connectivity and video permissions.
