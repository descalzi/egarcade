# Replay harness

Plays The Big Reveal from the character screen to the result card, then plays again,
loses on purpose, restarts and exits. Everything runs on a fixed 60 fps clock with
seeded randomness and a fake Web Audio context, so two runs of the same code record
the same trace.

Use it to check that a refactor leaves the game unchanged:

```sh
git worktree add /tmp/egarcade-main main
node tools/replay/run.js /tmp/egarcade-main/docs before.txt desktop
node tools/replay/run.js docs after.txt desktop
diff before.txt after.txt
```

Run it with `touch` as well to cover the phone layout and fullscreen.

A few lines are expected to differ when code moves around:

- `SELECTBG` is the length of the character screen's background style, which changes if the image moves from inline data to a file.
- `ART` hashes a story panel's picture the moment it opens. It reads `none` when the picture is still decoding.
- In the `touch` run, the step after leaving fullscreen can land either side of the browser's fullscreen change, so `immersive` and `focus` there vary between runs of the same code.

Any other difference is a change in behaviour.
