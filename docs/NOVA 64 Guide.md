# NOVA 64 — Orbit Pro

Open **NOVA 64 - Orbit Pro** in Minecraft Bedrock. Stand on the control deck and use the number row **1–8** or the eight stone buttons, left to right. The hotbar returns to slot 9 between presses. Give it a moment before the next key. If you wander away, enter `/function nova/view` in chat.

![Orbit Pro desktop](NOVA64-desktop.jpg)

## Try these first

- **Play the asteroid game.** Press **6**, then **3**. Move left with **1** or right with **2**. Stay in a clear lane until the rocks pass. Survive 25 waves to win. **3** pauses or resumes, **4** starts a fresh round at Ready and **5** swaps games, resetting the round.
- **Draw Orbit Loom.** Press **4** from the desktop. Use **1** or **2** to select ROM 12, then **3** to draw 63 coloured lines. This replaces the graphics buffer. Your separate ART canvas stays intact.
- **Calculate 20 factorial.** Select ROM 9 and press **3**. The result is **2,432,902,008,176,640,000**. Press **6** to copy it into register A.
- **Return home** with **8** in any app. This stops CPU execution and pauses an active game. Recording and music have their own switches.

[Graphics demo](NOVA64-graphics.jpg) · [Factorial result](NOVA64-factorial.jpg) · [Asteroid game](NOVA64-game.jpg)

## Keyboard reference

| Desktop key | Controls inside the app |
| --- | --- |
| 1 CALC | 1 switches A/B, 2 changes decimal place, 3/4 add or subtract at that place, 5 cycles operations, 6 executes into A, 7 clears the selected register. |
| 2 CODE | 1/2 move the cursor, 3 writes the current operation and B, 4 toggles recording, 5 steps once, 6 runs or stops, 7 rewinds. **Starting a recording erases the selected file.** |
| 3 RAM | 1/2 move one word, 3 advances 256, 4 saves A, 5 loads A, 6 copies the address into B, 7 clears the word. |
| 4 ROM | 1/2 choose a program, 3 starts it, 4 steps, 5 stops, 6 copies its result into A, 7 toggles the graphics view. |
| 5 ART | 1/2 move left/right, 3/4 move up/down, 5 changes ink, 6 paints, 7 undoes. The canvas is 40 × 18. |
| 6 GAME | 1/2 move, 3 starts or pauses, 4 resets, 5 swaps between asteroids and brick breaking. |
| 7 MUSIC | 1/2 select one of 16 steps, 3/4 change pitch, 5 adds a rest, 6 toggles playback, 7 changes tempo. |
| 8 MORE | 1 selects a file, 2 changes speed, 3 changes wallpaper, 4 cycles specs, 5 opens RAM at B, 6 advances eight operations, 7 goes back one operation. |

## Record a two-step program

Choose an empty file in MORE. Start at the desktop with A and B at zero, A selected, units selected and ADD displayed in CALC.

1. Press **2 4 8** to start recording and return home.
2. Press **1 1 3 3 6** to set B to 2 and record ADD 2. A becomes 2.
3. Press **5 5 6** to record MUL 2. A becomes 4.
4. Press **8 2 4 7 6** to stop recording, rewind and run. A becomes **12** because the program starts from the current A, adds 2, then doubles it.

## Machine reference

The Bedrock behavior pack simulates an unsigned 64-bit CPU with 40 instructions. Arithmetic wraps modulo 2⁶⁴. The fastest setting targets 320 instructions per second at 20 game ticks per second. Actual speed depends on Minecraft.

- **RAM** holds 131,072 eight-byte words, or 1 MiB. Addresses run from 0 through 131,071. ROM programs 1 and 2 use 131,068–131,070 as scratch space.
- **Programs** share RAM and the graphics buffer. There are 12 built-in ROM programs and eight editable files of up to 512 instructions each. Jump targets start at zero.
- **Display** uses 87 × 45 blocks and 16 colours. For the programmable 80 × 32 area, use pixel address `80 × y + x` from the top left and colour numbers 0–15. CLS fills with colour B, INK sets the pen to B, MOVE goes to address B and LINE draws to B. PLOT colours pixel A with B. PEEK reads pixel B into A. Use ROM key 7 to see the buffer.

The installed world saves changes separately from the clean **NOVA64.mcworld** import. Reimporting the file creates a fresh starting point without your saved NOVA programs.
