# The Clockwork Study — Escape Room

![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/hunjter0916/clockwork-study-escape/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/hunjter0916/clockwork-study-escape/reward.svg)

Entry for the [make.fun bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).

![The lamplit study](screenshots/01-room.jpg)

You wake in a lamplit study. The door is locked, the grandfather clock has
stopped, and someone has hidden the way out in plain sight. Search the room
and follow the chain of clues: a brass key under the rug, a note in the desk
drawer, four numbers behind the portrait, an iron safe, a missing clock
gear, and a clock that must be set to the hour the house fell silent. Turn
the ornate key, step through the door, and escape.

## How to play

Open `game/index.html` in any modern desktop browser. It is a single
self-contained file: no build step, no external assets, no network requests.
It also runs from any plain static file server.

- **Mouse:** click the glowing spots in the room to examine them. Click an
  item in the pockets bar to hold it, then click where it belongs (key →
  desk, gear → clock, ornate key → door).
- **Keyboard:** `Tab` + `Enter` reaches every hotspot and button, `1`–`5`
  selects pocket items, digits type on the safe keypad, arrow keys wind the
  clock hands, `H` asks for a hint, `M` mutes the sound, `Esc` steps back
  from a close-up.
- **Stuck?** The escape plan (top-left) always shows the next step, and `H`
  gives a hint for exactly where you are. Hints cost stars: a clean no-hint
  escape under four minutes earns all three.
- The safe code and the clock's silent hour are randomised every run, so no
  two escapes are identical. The timer and hint counter run in the header,
  and the win screen rates your escape with stars.

![Cracking the safe](screenshots/02-safe.jpg)
![Setting the grandfather clock](screenshots/03-clock.jpg)
![You escaped](screenshots/04-win.jpg)

## Tech

Plain HTML, CSS and vanilla JavaScript in one `game/index.html`. The room is
drawn entirely with CSS gradients and shapes (books, portrait, moonlit
window, drifting dust motes); the clock close-up is inline SVG. Sound
effects are synthesised with WebAudio — no audio files. No frameworks, no
images, no fonts, no network calls: fully offline.
