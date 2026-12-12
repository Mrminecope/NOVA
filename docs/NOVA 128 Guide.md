# NOVA 128 — Eclipse

Open **NOVA 128 - Eclipse** in Minecraft Bedrock. Stand on the control deck and use the number row **1–8** or the eight stone buttons, left to right. The hotbar returns to slot 9 between presses. Give it a moment before the next key. If you wander away, enter `/function nova/view` in chat.

![Eclipse desktop](NOVA128-desktop.jpg)

## Try these first

- **Play Lights Out.** From a fresh world press **6**, then **5**. Switch off all 25 tiles. **1** and **2** move the pink cursor, **4** moves down and **3** flips the selected tile and its horizontal and vertical neighbours. **6** resets the puzzle and **7** cycles through five levels. Try the centre tile first on level 1.
- **Switch games.** **5** cycles between asteroids, Lights Out and brick breaking. For asteroids and bricks use **3** to start or pause, **1/2** to move and **4** for a fresh round. Switching games resets the current round.
- **Calculate 34 factorial.** Open **4** from home. Select ROM 13 with **1/2** and press **3**. Read the top row first, then the bottom row. The result is **295,232,799,039,604,140,847,618,609,643,520,000,000**.
- **Draw Solar Engine.** Select ROM 16 and press **3**. The CPU draws overlapping coloured circles. This replaces the graphics buffer and leaves your ART canvas intact.
- **Return home** with **8** in any app. This stops CPU execution and pauses an active game. Recording and music have their own switches.

[Graphics demo](NOVA128-graphics.jpg) · [Factorial result](NOVA128-factorial.jpg) · [Lights Out](NOVA128-puzzle.jpg)

## Reading the side display

The three bars show the selected CPU speed, the share of the active file that is full, and the count of set bits in register A or the current ROM result. The lights below them indicate execution, recording and music playback.

## Keyboard reference

| Desktop key | Controls inside the app |
| --- | --- |
| 1 CALC | 1 switches A/B, 2 changes decimal place, 3/4 add or subtract at that place, 5 cycles operations, 6 executes into A, 7 clears the selected register. |
| 2 CODE | 1/2 move the cursor, 3 writes the current operation and B, 4 toggles recording, 5 steps once, 6 runs or stops, 7 rewinds. **Starting a recording erases the selected file.** |
| 3 RAM | 1/2 move one word, 3 advances 256, 4 saves A, 5 loads A, 6 copies the address into B, 7 clears the word. |
| 4 ROM | 1/2 choose a program, 3 starts it, 4 steps, 5 stops, 6 copies its result into A, 7 toggles the graphics view. |
| 5 ART | 1/2 move left/right, 3/4 move up/down, 5 changes ink, 6 paints, 7 undoes. The canvas is 40 × 18. |
| 6 GAME | 1/2 move, 3 starts or pauses, 4 resets, 5 swaps games. Lights Out uses the controls above. |
| 7 MUSIC | 1/2 select one of 16 steps, 3/4 change pitch, 5 adds a rest, 6 toggles playback, 7 changes tempo. |
| 8 MORE | 1 selects a file, 2 changes speed, 3 changes wallpaper, 4 cycles specs, 5 opens RAM at B, 6 advances eight operations, 7 goes back one operation. |

## Record a two-step program

Choose an empty file in MORE. Start at the desktop with A and B at zero, A selected, units selected and ADD displayed in CALC.

1. Press **2 4 8** to start recording and return home.
2. Press **1 1 3 3 6** to set B to 2 and record ADD 2. A becomes 2.
3. Press **5 5 6** to record MUL 2. A becomes 4.
4. Press **8 2 4 7 6** to stop recording, rewind and run. A becomes **12** because the program starts from the current A, adds 2, then doubles it.

## Machine reference

The Bedrock behavior pack simulates an unsigned 128-bit CPU with 48 instructions. Arithmetic wraps modulo 2¹²⁸. The fastest setting targets 640 instructions per second at 20 game ticks per second. Actual speed depends on Minecraft.

- **RAM** holds 262,144 sixteen-byte words, or 4 MiB. Addresses run from 0 through 262,143. ROM programs 1 and 2 use 262,140–262,142 as scratch space.
- **Programs** share RAM and the graphics buffer. There are 16 built-in ROM programs and sixteen editable files of up to 512 instructions each. Jump targets start at zero.
- **Display** uses 87 × 45 blocks and 16 colours. For the programmable 80 × 32 area, use pixel address `80 × y + x` from the top left and colour numbers 0–15. CLS fills with colour B, INK sets the pen to B, MOVE goes to address B and LINE draws to B. PLOT colours pixel A with B. PEEK reads pixel B into A. BOX draws an outline from the pen to B. RING draws a circle centred on the pen with radius B from 0 to 79. Use ROM key 7 to see the buffer.

The installed world saves changes separately from the clean **NOVA128.mcworld** import. Reimporting the file creates a fresh starting point without your saved NOVA programs.
