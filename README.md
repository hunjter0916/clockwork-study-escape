# The Clockwork Study — Escape Room

![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/hunjter0916/clockwork-study-escape/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/hunjter0916/clockwork-study-escape/reward.svg)

Entry for the [make.fun bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).

![The lamplit study](screenshots/01-room.jpg)

You wake in a lamplit study. The door is locked, the grandfather clock has
stopped, and someone has hidden the way out in plain sight. Search the room,
collect what you find, and follow the chain of clues — a key under the rug, a
note in the desk, four numbers behind the portrait, a safe, a missing clock
gear, and a clock that must be set to the hour the house fell silent. Turn the
ornate key, step through the door, and escape.

## How to play

Open `game/index.html` in any modern desktop browser — it is a single self-contained
file with no build step, no external assets and no network requests. It also
runs from a plain static server if you prefer.

- **Mouse:** click the glowing spots in the room to examine them; click items
  in the inventory bar to read or hold them.
- **Keyboard:** `Tab` + `Enter` to explore every hotspot and button, `1`–`5`
  to select inventory items, type digits on the safe keypad, arrow keys adjust
  the clock hands, `H` for a contextual hint, `M` to mute/unmute the sound
  effects, `Esc` to close a close-up.
- **Stuck?** Follow the clue chain in order: rug → desk drawer → note →
  portrait → safe → clock → door. The objectives list always shows the next
  step, and `H` gives a hint tailored to exactly where you are — using hints
  costs stars on the win screen, so a clean no-hint escape under four minutes
  earns the full three stars.
- The objectives list (top-left) tracks your progress; the timer and hint
  counter run in the header. Escaping shows a win screen with your time,
  hints used, searches made and a star rating, plus a Play Again button.
- The safe code and the clock's target time are randomised every run, so no
  two escapes are identical. Sound effects are synthesised with WebAudio and
  can be muted from the header.

![Cracking the safe](screenshots/02-safe.jpg)
![Setting the grandfather clock](screenshots/03-clock.jpg)
![You escaped](screenshots/04-win.jpg)

## Tech

Plain HTML, CSS and vanilla JavaScript in one `game/index.html` (~1,000 lines).
The room is drawn entirely with CSS gradients and shapes; the clock face and
portrait close-ups are inline SVG. No frameworks, no images, no fonts, no
network calls — fully offline.
