# SFX Call Sheet walkthrough

The production, crew and gear are made up.

## 1. Pick the shoot day

The top card shows crew call, location, how many scenes are ready and an emergency line to confirm.

## 2. Work through a scene

Open a scene to see its checks. Type your name under **Gear**, then check out what the scene needs.

![Checks in progress](light.png)

## 3. Ready, then done

When every check is ticked and the gear is out, the scene shows **Ready** and can be marked done.
Returning needed gear makes it **Not ready** again.

![Ready scene](ready.png)

## 4. On a phone

Scenes, gear and crew become three tabs.

<img src="mobile.png" alt="Phone view" width="320">

## 5. Printing

**Print** produces a paper copy of the selected day with scenes, gear and crew.

## How it works

| Part | File |
|---|---|
| Sample data and rules | `core.js` |
| Screen | `app.js`, `index.html`, `app.css` |
| Tests | `tests/sheet.test.js` |

To use your own production, edit `sample()` in `core.js`, then press **Reset demo** twice.

## What it does not do

- Changes stay in one browser. Crew members do not see each other's ticks
- It does not record who ticked a check or when, so it is not a safety record
- It does not work offline once hosted, unless the page is already loaded
- There is one gear list; a checked-out item stays out across days until checked in
- The checklists are short examples. Real ones come from your risk assessment
