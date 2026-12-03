# DOOM on a MIPS CPU we built from scratch

**A 5-stage pipelined MIPS processor, written in Verilog by four students, running the original Doom on a DE10-Lite FPGA.**
CPU, caches, SDRAM bridge, VGA video and boot loader are ours. The game is the real one: id Software's code via [doomgeneric](https://github.com/ozkl/doomgeneric), compiled with GCC for our CPU.

https://github.com/user-attachments/assets/7e89bbeb-5620-4d6e-82e8-f8efd8745af9

<p align="center">
  <b><a href="https://mips-web.vercel.app">Website</a></b> ·
  <a href="https://mips-web.vercel.app/doom/">How Doom runs</a> ·
  <a href="#run-it-yourself">Run it yourself</a>
</p>

## In numbers

| | |
|---|---|
| CPU | Our own 5-stage pipeline (IF, ID, EX, MEM, WB), hazard unit, branch delay slot, **25 MHz** |
| Instruction set | MIPS I integer (~50 instructions), big-endian, no FPU: enough for GCC |
| Memory | 64 MB SDRAM for Doom and its 4 MB WAD, **8 KB instruction cache + 16 KB data cache** on chip |
| Video | 320 × 200, 256-color palette, doubled to 640 × 400 on VGA |
| Speed | Title screen **1.15 s** after pressing start, demo at **~8 frames per second** |
| FPGA | Intel MAX 10 (DE10-Lite): **16 %** of the logic, 147 of 182 memory blocks |
| Controls | 10 switches + 1 push button |

## How it works

```mermaid
flowchart LR
    PC["PC (USB / JTAG)"] -- "doom.bin + doom1.wad" --> SDRAM
    subgraph FPGA["MAX 10 FPGA"]
        CPU["MIPS pipeline<br/>5 stages, 25 MHz"]
        IC["I-cache 8 KB"]
        DC["D-cache 16 KB"]
        BR["SDRAM bridge"]
        VID["Video mode B<br/>320x200 + palette"]
        IO["Switches, keys,<br/>LEDs, HEX, timer"]
        CPU --> IC --> BR
        CPU --> DC --> BR
        CPU --> VID
        CPU --> IO
    end
    BR --> SDRAM["64 MB SDRAM<br/>code, heap, WAD"]
    VID --> VGA["VGA monitor"]
```

Doom didn't fit, so every piece on the way solves one problem:

| Problem | Solution |
|---|---|
| Doom needs ~11 MB; the whole FPGA has ~182 KB of memory | Run from the board's **SDRAM** (`0x2000_0000`), stack kept on chip |
| A load from the SDRAM takes ~8 cycles | The CPU **stalls** on a miss; two **caches** answer most accesses. The data cache alone took the demo from **4.2 to 7.8 fps** |
| 320 × 200 at 4 bytes per pixel would be 256 KB of video memory | **1 byte per pixel + a 256-color palette** in hardware: 64 KB, and Doom's red flash is just a palette change |
| Tens of thousands of lines of C | **GCC** (`-march=mips1 -EB -msoft-float`) with our own minimal C library, soft float and 64-bit division; the build refuses any instruction our CPU doesn't run (`lwl`/`lwr`, FPU, MIPS32) |
| Quartus can't preload the SDRAM | A **boot loader** on chip waits for KEY0 while the PC writes Doom and the WAD over JTAG |
| No keyboard | **Switches** mapped to Doom keys (held or momentary), KEY0 fires |

Everything was proven in simulation before touching the board: in **Verilator** the same RTL draws Doom's title screen **identical, pixel by pixel,** to Doom built for the PC. The first time on the board, it worked the same.

| Verilator (Nov 23) | The board (Nov 26) |
|---|---|
| ![Doom's title screen drawn by our CPU in Verilator](docs/evidence/2026-11-23_doom6_title_verilator.png) | ![Doom's title screen on the VGA monitor, from the DE10-Lite](docs/evidence/2026-11-26_doom7_title_board.jpg) |

More: [how Doom runs](https://mips-web.vercel.app/doom/), [the pipeline](https://mips-web.vercel.app/pipeline/), [`docs/contracts.md`](docs/contracts.md) (every memory map and interface).

## Controls

| Input | Doom | | Input | Doom |
|---|---|---|---|---|
| SW0 / SW1 | Forward / back | | SW6 | Enter (menu) |
| SW2 / SW3 | Turn left / right | | SW7 | Escape |
| SW4 | Run | | SW8 | Strafe (with SW2/SW3) |
| SW5 | Use, open doors | | SW9 | Next weapon |
| KEY0 | **Fire** | | KEY1 | Reset the CPU |

To start a game from the title screen: SW6 up and down 4 times (menu → New Game → episode → skill).

## Run it yourself

You need the shareware **`DOOM1.WAD` v1.9** (freely distributable, not in this repo) at `build/wad/doom1.wad`: 4,196,020 bytes, SHA-1 `5b2e249b9c5133ec987b3ea77596381dc0d6bc1d`.
Build tools, in WSL / Ubuntu: `gcc-mips-linux-gnu`, `make`, `verilator`, Python 3.

**Without a board (Verilator).** Simulates the whole system cycle by cycle, our RTL included:

```
make -C src/doom                       # Doom for our CPU -> build/doom/doom.bin
make -C verif/verilator doom-check     # run it, save the frames, compare the title with the PC build
```

Frames land in `build/verilator/doom/` (`frame_000.png` is the title screen). Details: [`verif/verilator/README.md`](verif/verilator/README.md).

**On a DE10-Lite.** Quartus Prime Lite 20.1:

1. Compile the `top_doom` revision of [`quartus/mips.qpf`](quartus/) and program `top_doom.sof`.
2. Load Doom and the WAD into the SDRAM over JTAG:
   ```
   system-console -cli --script=src/tools/wad_load.tcl build/doom/doom.bin 0
   system-console -cli --script=src/tools/wad_load.tcl build/wad/doom1.wad
   ```
3. Plug in a VGA monitor, all switches down, press **KEY0**.

Step by step, with what every error on the LEDs/HEX means: [`docs/doom-lab-checklist.md`](docs/doom-lab-checklist.md). Build flags, the WAD in memory and the PC reference build: [`src/doom/README.md`](src/doom/README.md).

## Also in this repo

- **Conway's Game of Life** in hand-written assembly on VGA, played with the switches ([`src/programs/`](src/programs/), [video](https://mips-web.vercel.app/game-of-life/)).
- **Our own MIPS assembler** in Python, with listings and memory images ([`src/assembler/`](src/assembler/)), and a reference simulator that the Verilog is checked against, trace for trace ([`src/tools/`](src/tools/)).
- **The course project** it all started as: the required instructions, the graded algorithm, every test and trace. Guide: [`docs/course-project.md`](docs/course-project.md); report: [the website](https://mips-web.vercel.app/objectives/).

| Folder | What it holds |
|---|---|
| [`rtl/`](rtl/) | All the Verilog: CPU, caches, SDRAM bridge, video, MMIO, board top levels (`top_doom.v`, `top_life.v`) |
| [`src/doom/`](src/doom/) | doomgeneric + our platform layer, linker script, boot loader |
| [`src/c/`](src/c/) | GCC setup and our minimal C library |
| [`verif/`](verif/) | ModelSim testbenches and the Verilator harness |
| [`quartus/`](quartus/) | The Quartus project, one revision per board image |
| [`docs/`](docs/) | Contracts (memory maps, interfaces), lab checklists, evidence |
| [`web/`](web/) | The website (Astro Starlight) |

## Known limitations

- ~8 fps: playable, but choppy. Forwarding in the pipeline and a write buffer are the next speed-ups (most cycles now go to hazard stalls and write-through stores).
- After a CPU-only reset (KEY1 then KEY0) Doom starts but its menu doesn't respond; a full reload works every time.
- No sound, no saves (no file system).

## Team

**Branch to Hell**: [Ariel](https://github.com/Rxjaz) (FPGA platform: video, SDRAM, caches, Doom on the board) · [Victor](https://github.com/VictorManuA) (CPU core and pipeline) · [Uriel](https://github.com/moonlight9515l) (assembler, simulator, GCC and the Doom build) · [Yocelyn](https://github.com/altamirayocelyn) (Game of Life, test programs, report).

## License

GPL-2.0 (see [`LICENSE`](LICENSE)), the license of doomgeneric and the original Doom source, which this repo includes in `src/doom/doomgeneric/`. Doom is a trademark of id Software; the WAD is not included.
