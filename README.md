# SFX Call Sheet

A call sheet and gear tracker for a special effects crew, made for phones. It uses a fictional
production.

**[Open the live demo](https://giovanilosper.github.io/sfx-call-sheet/)**

![Call sheet](docs/light.png)

> A planning aid and portfolio demo. It does not replace a risk assessment, your supervisor or
> on-set safety procedures.

## Features

- Shoot days with call time, location, scenes and crew
- A safety checklist for each scene, built from its effects (fire, smoke, rain, wind)
- Gear check-out and check-in by name
- A scene is only ready when every check is ticked and its gear is out
- Reopening a finished scene clears its checks
- Printable, works in light and dark mode, saves on the device
- Plain HTML, CSS and JavaScript: no build step and no server needed

## Run it

Open `index.html` in a browser.

## Tests

Needs Node.js.

```bash
node --test tests/*.test.js
```

## Walkthrough

See [docs/WALKTHROUGH.md](docs/WALKTHROUGH.md).

## Credits

Built by Giovani Losper with Claude (Anthropic).
