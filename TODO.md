# TODO

Live boards:

| Page | Status |
|---|---|
| `scoreboardInternationalV2.html` | **In use.** The new board: keyed video (`boardV2/board.mp4`), announcement plate, flags in chrome rings. |
| `scoreboardInternational.html` | Kept, not in use. |
| `scoreboardV7.html` | Kept, maybe in use. |

Older versions are in `archive/` for reference only (they no longer open correctly from there). Designer deliveries go in `designs/`, which git ignores; copy the assets a board uses into its folder.

## Can go wrong on stream

- [ ] **Refreshing wipes the match** (all boards). Names and scores are lost on any reload, including OBS's "Refresh browser when scene becomes active" or a crash. Save the match as it changes and restore it on load.
- [ ] **Board video keying** (V2). The pale background is removed in the page on every frame. Ask the designer for a WebM with a transparent background (VP9 with alpha): no keying, perfect edges, less work for the streaming PC. Until then, check smoothness on the streaming PC.
- [ ] **Layout only works at 1920x1080** (all boards). Fine as an OBS browser source at 1920x1080; it breaks in a smaller browser window.

## OBS setup (V2)

- Browser source: local file `scoreboardInternationalV2.html`, 1920x1080, crop the bottom to hide the control panel.
- Turn off "Shutdown source when not visible", or the match and video reset when switching scenes.
- The board video is part of the page; no separate video source is needed.

## Operator bugs (all boards unless noted)

- [ ] **Undo can lose the queen icon.** Changing the board clears the queen, but undoing that change only restores the board number.
- [ ] **Shortcuts stop working after using a checkbox.** After clicking a checkbox, `1`, `2` and Ctrl+Z do nothing until focus moves elsewhere.
- [ ] **Undo can appear to do nothing.** Pressing a stepper at its limit (e.g. minus at 0) still saves an undo step.
- [ ] **Name made only of spaces.** Buttons and labels show blank instead of falling back to "Player 1".
- [ ] **Ctrl+1 and Ctrl+2 toggle Playing.** The shortcut doesn't check for modifier keys.
- [ ] **PLAYING ignores swaps** (International only; fixed in V7 and V2). The indicator stays on the old side after a swap.
- [ ] **Long names overlap the state** (V7 only; International and V2 shrink long names to fit).
- [ ] **Uneven blink speed** (V7 only). The left PLAYING tag blinks every 3s and the right every 1.5s.

## Cleanup

- [ ] The live pages still load old template scripts (`importantFiles/overlay/js/`: jQuery, fitty, constants, variables, helper, and `overlayManager.js`, which is entirely commented out). The page code doesn't use jQuery; check each and remove what's unused.
- [ ] `importantFiles/overlay/css/styles.css` still has rules for old board images (`#player1Name` etc.) that no live page uses.

## To decide

- [ ] Should scores reset on a new board? They carry over today.
- [ ] Should blank score boxes stay blank? They turn into `0` on a swap, or as soon as they're cleared while typing.
