# TODO

Known bugs to work on later. Unless noted, the same code is in `scoreboardV6.html`, `scoreboardV7.html` and `scoreboardInternational.html`. Bugs were reproduced in V7, apart from the blink speed, which was confirmed from the CSS.

## Can go wrong on stream

- [ ] **Layout only works at about 1920px wide.** Positions are fixed pixels. At 1536px (a 1920 screen at 125% Windows scaling) the BOARD and SCORE labels overlap and the numbers collide. At 2560px numbers and names fall off the board.
- [ ] **Control panel covers the scoreboard on smaller screens.** At 1536x864 it covers the bottom of the board. At 1366x768 it covers almost all of it and its top runs off the screen.
- [ ] **Long names overlap the state.** A 24-character name wraps to two lines and runs into the state text. International shrinks long country names, but not player names.
- [ ] **Refreshing wipes the match.** Names and scores are lost on any reload, including an automatic Live Server reload when a file is saved.

## Operator problems

- [ ] **Undo can lose the queen icon.** Changing the board clears the queen, but undoing that change only restores the board number.
- [ ] **Shortcuts stop working after using a checkbox.** After clicking a checkbox, `1`, `2` and Ctrl+Z do nothing until focus moves elsewhere, because the shortcut check treats every `input` as a text field.
- [ ] **Undo can appear to do nothing.** Pressing a stepper at its limit (e.g. minus at 0) still saves an undo step, so the next Undo changes nothing visible.

## Minor

- [ ] **Uneven blink speed.** The left PLAYING indicator blinks every 3s and the right every 1.5s.
- [ ] **Name made only of spaces.** Dropdowns and labels show blank instead of falling back to "Player 1".
- [ ] **Ctrl+1 and Ctrl+2 toggle the highlight.** The shortcut doesn't check for modifier keys. Only tested with a simulated key press.

## Fixed in V7 only

- [ ] **PLAYING indicator ignores swaps.** Fixed in `scoreboardV7.html`. Still needs fixing in V6 and International: `swapPlayers()` never updates the indicator, so it stays on the old side after a swap, and unchecking the highlight afterwards can leave it stuck on screen.

## To decide

- [ ] Should scores reset on a new board? They carry over today, and the unused `advanceBoard()` does reset them.
- [ ] Should blank score boxes stay blank? They turn into `0` on a swap, or as soon as they're cleared while typing.

## Cleanup

- [ ] Remove `advanceBoard()` if scores shouldn't reset; it's never called.
- [ ] Remove the CSS for the New Board button, New Match button and activity log, which aren't on the page.
- [ ] Stop loading `overlayManager.js`, which is entirely commented out.
- [ ] Review the template files that look unused: `webSocket.js`, `importantFiles/shared/content.json` and `content.css`.
