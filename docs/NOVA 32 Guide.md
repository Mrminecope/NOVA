# NOVA 32 · Aurora

Open **NOVA 32 - Aurora** in Minecraft. Stand at the raised console and tap the number keys **1–8** one at a time. You can also use the eight stone buttons from left to right. Each app shows its controls above the hotbar. **8** returns home. On the desktop **8** opens MORE.

![Aurora desktop](NOVA32-desktop.jpg)

## Try the music sequencer

Press **7** and then **6** to start the built-in melody. The white marker shows the step you are editing. The moving column shows the step being played.

- **1 / 2** move left and right across the 16 steps.
- **3 / 4** change pitch. **5** makes a rest.
- **6** starts or stops playback. **7** cycles 75, 100 and 150 BPM.
- **8** lets you use another app while the loop plays. To stop it from home, press **7** and then **6**.

[See the sequencer](NOVA32-music.jpg)

## Controls

| Key | App | What to press inside |
| --- | --- | --- |
| 1 | CALC | **1** selects A or B. **2** changes the decimal place. **3 / 4** add or subtract. **5** cycles operations. **6** applies the operation. **7** clears the selected register and resets the place to units. |
| 2 | CODE | **1 / 2** move through instructions. **3** writes the selected operation and B. **4** toggles recording. **5** steps once. **6** runs or stops. **7** rewinds. |
| 3 | RAM | **1 / 2** move one address. **3** jumps 256 words. **4** saves A. **5** loads A. **6** copies the address to B. **7** clears the selected word. |
| 4 | ROM | **1 / 2** select a demo. **3** starts from the beginning. **4** steps once. **5** stops. **6** copies the result into A. |
| 5 | ART | **1 / 2** move left or right. **3 / 4** move up or down. **5** cycles 16 inks. **6** paints. **7** undoes up to 64 edits. Use black to erase. |
| 6 | GAME | **3** starts, pauses or resumes. **1 / 2** move the paddle. **4** resets the round. Clear 32 bricks to win. |
| 7 | MUSIC | **6** plays or stops your melody. See above for editing. |
| 8 | MORE | **1** cycles program files. **2** changes CPU speed. **3** changes wallpaper. **4** cycles status pages. **5** jumps to the RAM address in B. **6 / 7** move forward eight operations or back one. |

## Record a program

**Starting a recording clears the selected program file.** Select an unused file in MORE first. The four files share registers and RAM. Each file holds up to 256 instructions.

With both registers at zero, A selected, units active and ADD displayed, try these key sequences from home.

1. **2 4 8** starts recording and returns home.
2. **1 1 3 3 6** sets B to 2 and adds it to A.
3. **5 5 6** multiplies A by 2. A now holds 4.
4. **8 2 4 7 6** stops recording, rewinds and runs the two instructions. The result is **12**.

## Specifications and saves

A Minecraft Bedrock behaviour pack simulates the CPU. It uses unsigned 32-bit values from 0 to 4,294,967,295. Arithmetic wraps on overflow. The 65 × 37 display uses 2,405 blocks. RAM holds 16,384 words of four bytes each. The three speed settings target 5, 20 or 80 instructions per second at 20 game ticks per second.

The 32 operations in order are ADD, SUB, MUL, DIV, MOD, SET, AND, OR, XOR, SHL, SHR, LOAD, SAVE, ADDM, JNZ, HALT, NOT, ROL, ROR, INC, DEC, MIN, MAX, EQ, LT, GT, POPC, SQRT, POW, JZ, JMP and XCHG. Jumps use zero-based instruction numbers. JNZ jumps if A is nonzero, JZ if A is zero and JMP always jumps. XCHG swaps A with a word in RAM. The low 14 bits of B select the address.

ROM includes Fibonacci, Sum 1 to 10, Factorial 8, Bit Sweep, [Factorial 12](NOVA32-ROM.jpg), Power 2 to 31, Count Ones and Root of Max. The first two demos use addresses 16,380–16,382 for temporary data.

Walk off the deck to use normal hotbar controls. Enter `/function nova/view` in chat to return. Use **Save & Quit** to keep your work. The separate NOVA32.mcworld package generates a fresh copy without your later changes. Earlier NOVA worlds keep their own saves.
