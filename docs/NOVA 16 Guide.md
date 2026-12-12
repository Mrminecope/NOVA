# NOVA 16 · Studio

Open **NOVA 16 - Studio** in Minecraft. Stand on the raised deck facing the display. Tap the number keys **1–8** one at a time or use the stone buttons from left to right. The coloured text above the hotbar shows the current controls. Slot 9 is the resting position. Walk off the deck to use the hotbar normally. To return, enter `/function nova/view` in chat.

![NOVA 16 desktop](NOVA16-desktop.jpg)

## Try it in a minute

- **Play a game.** Press **6** and then **3**. Move the paddle with **1** and **2**. Clear all 32 bricks. Press **3** to pause or resume, **4** to reset the round, or **8** to return home.
- **Run a program.** Press **4** from home. Use **1** or **2** until you see **SUM 1 TO 10**, then **3** to start. Watch the binary lights and the fans. When it finishes, the result is **00055**. Press **6** to copy it to register A or **8** to go home.
- **Draw.** Press **5** from home. Move with **1/2** for left/right and **3/4** for up/down. Press **5** to change ink and **6** to paint. Black erases. Press **7** to undo up to 64 edits. The canvas is 21 × 10.
- **Check the specs.** Press **7** from home and flip pages with **1/2**. Press **8** inside an app to go home. At home, **8** cycles three sky colours.

## Calculator and programming

| Home key | App | Controls inside the app |
| --- | --- | --- |
| 1 | CALC | **1** selects A or B. **2** cycles units through ten-thousands. **3/4** add or subtract that amount. **5** changes the operation. **6** executes it. **7** clears the selected register and returns to units. |
| 2 | CODE | **1/2** move the cursor. **3** writes the current operation and B at the cursor. **4** starts or stops recording. **5** steps once. **6** runs or stops. **7** rewinds without clearing A. |
| 3 | RAM | **1/2** move one address. **3** advances 16. **4** stores A. **5** loads A. **6** copies the address to B. **7** clears the selected word. |
| 4 | ROM | **1/2** choose a program. **3** restarts it. **4** steps once. **5** stops it. **6** copies the result to A. |

**Starting a recording replaces the editable program.** Recording stays on when you go home. Each press of **6** in CALC records the operation and the current B. You can also use PUT in CODE to edit one instruction at a time.

### Record a two-step program

Start at home with A and B at zero, A selected, units active and ADD displayed.

1. Press **2 4 8** to start recording and return home.
2. Press **1 1 3 3 6** to open CALC, select B, set it to 2 and add it to A.
3. Press **5 5 6** to multiply A by 2. A is now 4.
4. Press **8 2 4 7 6** to open CODE, stop recording, rewind and run. The program adds 2 to 4, then doubles 6 to give **12**.

## How the computer works

A bundled Minecraft Bedrock behaviour pack simulates a 16-bit CPU. It executes one instruction every four game ticks while running on the deck. The 51 × 29 block display uses a 16-colour palette. The drawing app and game run in the behaviour pack. The editable program and ROM demos run on the simulated CPU.

- **RAM** holds 256 words of 16 bits each, totalling 512 bytes. The editable program holds 128 instructions separately. Each instruction stores an operation and a 16-bit argument.
- **ROM** includes Fibonacci, Sum 1 to 10, Factorial 8 and Bit Sweep. Fibonacci and Sum use addresses 252–254 for temporary values. Keep important data elsewhere. Use STOP to end Fibonacci early.
- **Arithmetic** uses unsigned values from 0 to 65,535 and wraps on overflow. ADD, SUB, MUL, DIV, MOD and SET act on A using B. DIV rounds down. Division by zero leaves A unchanged.
- **Logic** includes AND, OR, XOR, SHL and SHR. Shifts use the low four bits of B.
- **Memory** operations LOAD, SAVE and ADDM read, write or add a word at the address given by the low eight bits of B.
- **Control flow** includes JNZ, which jumps to instruction B when A is nonzero, and HALT, which stops the program. Instruction numbering starts at zero. These operations run in CODE.

Use Minecraft’s **Save & Quit** to keep your progress. The separate `NOVA16.mcworld` file starts a fresh copy. It does not contain your later drawings, scores or programs.

[See the sum program](NOVA16-ROM.jpg) · [See the game](NOVA16-game.jpg)
