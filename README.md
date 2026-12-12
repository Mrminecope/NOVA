# NOVA · Minecraft Bedrock computers

Five playable worlds trace NOVA from a two-digit calculator to a programmable 128-bit computer. Each world includes its own behavior pack, block display and control deck.

![NOVA 128 Eclipse with a live status panel, a solar eclipse over mountains and five RGB fans](docs/NOVA128-desktop.jpg)

## Choose a world

| Minecraft world | Try this first | Controls |
| --- | --- | --- |
| [NOVA 128 · Eclipse](worlds/NOVA128.mcworld) | Solve Lights Out, draw Solar Engine or calculate 34 factorial. | [Eclipse guide](docs/NOVA%20128%20Guide.md) |
| [NOVA 64 · Orbit Pro](worlds/NOVA64.mcworld) | Draw Orbit Loom with ROM 12 or dodge 25 waves of asteroids. | [Orbit Pro guide](docs/NOVA%2064%20Guide.md) |
| [NOVA 32 · Aurora](worlds/NOVA32.mcworld) | Compose a loop on the 16-step sequencer. | [Aurora guide](docs/NOVA%2032%20Guide.md) |
| [NOVA 16 · Studio](worlds/NOVA16.mcworld) | Run a built-in program or paint a 21 × 10 picture. | [Studio guide](docs/NOVA%2016%20Guide.md) |
| [NOVA 08 · Pocket Computer](worlds/NOVA08.mcworld) | Record “add 2, double it” and replay it on the calculator. | [Pocket Computer guide](docs/NOVA%2008%20Guide.md) |

## Play in Bedrock

1. Open a world link above and choose **Download raw file** on GitHub. Open the downloaded `.mcworld` with Minecraft Bedrock Edition.
2. Under **Play → Worlds**, select the imported NOVA world. Keep its behavior pack enabled and give the computer a few seconds to appear.
3. Use the stone buttons from left to right. NOVA 16, 32, 64 and 128 also accept number keys **1–8** on the deck. Press **8** in an app to go home. To return to the deck, type `/function nova/view` in chat.

## Try Eclipse

On a fresh import, press **6** then **5** to open Lights Out. Use **1** and **2** to move the cursor and **3** to flip a tile and its neighbours. Turn off all 25 lights to win.

For Solar Engine, press **4** from the desktop, select **ROM 16** with **1** or **2**, then press **3**. Watch the CPU draw circles in the graphics buffer.

| [Solar Engine](docs/NOVA128-graphics.jpg) | [Lights Out](docs/NOVA128-puzzle.jpg) |
| --- | --- |
| ![Overlapping coloured circles](docs/NOVA128-graphics.jpg) | ![First level of the five-by-five puzzle](docs/NOVA128-puzzle.jpg) |

## Try Orbit Pro

Press **6**, then **3** to play. Use **1** and **2** to steer. For graphics, return home, press **4**, select **Orbit Loom** with **1** or **2**, then press **3**.

| [Orbit Loom](docs/NOVA64-graphics.jpg) | [Asteroid game](docs/NOVA64-game.jpg) |
| --- | --- |
| ![Multicolour line drawing](docs/NOVA64-graphics.jpg) | ![Ship dodging asteroids](docs/NOVA64-game.jpg) |

## How the computers work

Pocket Computer uses Minecraft scoreboard commands and functions. The later models simulate a CPU in JavaScript. The CPU runs editable programs and ROM demos. The behavior pack handles games, input and screen updates. Monitor pixels are Minecraft blocks.

| Model | Virtual RAM | ROM demos | Editable storage | Screen |
| --- | ---: | ---: | ---: | ---: |
| Studio | 512 bytes | 4 | 1 × 128 instructions | 51 × 29 |
| Aurora | 64 KiB | 8 | 4 × 256 instructions | 65 × 37 |
| Orbit Pro | 1 MiB | 12 | 8 × 512 instructions | 87 × 45 |
| Eclipse | 4 MiB | 16 | 16 × 512 instructions | 87 × 45 + status panel |

The [worlds](worlds/) are fresh imports. Drawings, programs and scores from a played save stay in that save. [SHA-256 checksums](worlds/SHA256SUMS) cover all five downloads.

## Build and test

Use Python 3 and a current Node.js with ES module support. The generators use the Python standard library. Run the commands from the repository root in the order shown. They write local builds under `src/` and leave the downloads in `worlds/` untouched.

```sh
cd src
python build.py
python verify.py
python upgrade.py
node test16.mjs
python aurora.py
node Aurora/test.mjs
python orbit.py
node Orbit/test.mjs
python eclipse.py
node Eclipse/test.mjs
```

The generators share geometry and Bedrock packaging code in [build.py](src/build.py). Studio uses the JavaScript files directly in [src](src/). The later models use [Aurora](src/Aurora/), [Orbit](src/Orbit/) and [Eclipse](src/Eclipse/). Each build writes a fresh time stamp to the world metadata, so rebuilt archives can have different checksums.
