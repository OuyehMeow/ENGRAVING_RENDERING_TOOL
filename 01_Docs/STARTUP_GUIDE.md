# Startup & Cloud-to-Local Migration Guide — Engraving Plotter Studio

This project follows the **"Method in the Cloud, Data at Local"** architecture:
- **Git Repository (`pen_ink_render`)** = Source code, Web Studio, CLI batch runners, plotter tools (`paxiecli`), Docker/NAS templates, and documentation.
- **External `DATA_ROOT`** (default: `~/pen_ink_references` on macOS/Linux, `%USERPROFILE%\pen_ink_references` on Windows, or `/data` inside Docker) = All photos, style references, and exported SVGs.

---

## 1. Fastest Local Start on Windows (Zero Dependencies)

Requires **Node.js 18+** (LTS from https://nodejs.org/). No `npm install` needed!

```bat
git clone https://github.com/OuyehMeow/pen_ink_render.git
cd pen_ink_render
```

Then simply **double-click `02_Code/start_studio.bat`** (or run `node 02_Code/server/server.mjs` in `cmd` / PowerShell):
- Opens **`http://localhost:8000`** automatically in your browser.
- Clicking **"保存 SVG 到 NAS / 本地目录"** saves SVGs directly to `04_Output\exports\` (when `04_Output` exists alongside `02_Code`), or `%USERPROFILE%\pen_ink_references\exports\` otherwise.
- Run `node tests/verify_engine.mjs` inside `02_Code/` anytime to verify Monochrome, Scheme 1 CMYK, Scheme 2 Spot-Color, and the local server.

> **Custom Data Directory on Windows:** copy `02_Code/.env.example` to `02_Code/.env` and set `HOST_DATA_DIR=D:\MyPlotterData` (or set `ENGRAVING_DATA_DIR`).

---

## 2. Local Start on macOS / Linux (Zero Dependencies)

```bash
git clone https://github.com/OuyehMeow/pen_ink_render.git
cd pen_ink_render
./02_Code/start_studio.sh
# Or: ENGRAVING_DATA_DIR=~/pen_ink_references PORT=8000 node 02_Code/server/server.mjs
```

Open **`http://localhost:8000`** in your browser. Everything runs 100% offline in your browser Web Worker (zero external CDN calls).

---

## 3. Docker Compose / Home NAS Deployment (Synology / TrueNAS / Unraid / Linux)

```bash
git clone https://github.com/OuyehMeow/pen_ink_render.git
cd pen_ink_render
cp .env.example .env
# Edit HOST_DATA_DIR in .env to point to your NAS shared folder
docker compose up -d --build
```

- Web Studio URL: `http://<NAS-IP>:8000`
- Healthcheck endpoint: `http://<NAS-IP>:8000/api/health`
- Saved SVGs appear in `${HOST_DATA_DIR}/exports/`.

---

## 4. Python CLI Batch Tools & Plotter Hardware Setup (Optional)

Only needed if you run the Python batch scripts (`02_Code/src/engraving_lab/*.py`) or plot directly from CLI (`axicli` / `paxiecli`):

```bat
:: Inside your plotter virtual environment (e.g. C:\plotter-env)
pip install -r 02_Code/requirements.txt
```

- **Batch Monochrome (all 4 engraving styles)**:
  ```bash
  python3 02_Code/src/engraving_lab/run_engraving_job.py --input photo.jpg --out-dir 04_Output/job1 --subject-width-mm 108 --auto-crop
  ```
- **Batch Scheme 1 (CMYK 4-Plate)**:
  ```bash
  python3 02_Code/src/engraving_lab/run_cmyk_study.py --input color_photo.jpg --out-dir 04_Output/cmyk_job --width-mm 110
  ```
- **Batch Scheme 2 (Spot-Color / Custom Pen Palette)**:
  ```bash
  python3 02_Code/src/engraving_lab/run_spot_study.py --input color_photo.jpg --out-dir 04_Output/spot_job --width-mm 110
  ```
- **Hardware SOPs**:
  - AxiDraw SE/A3 (`Inkscape → vpype → axicli`): [axidraw_work_instructions.md](./axidraw_work_instructions.md)
  - PaxieBot (`Inkscape → vpype → paxiecli`): [paxiebot_work_instructions.md](./paxiebot_work_instructions.md)

---

## 5. Moving / Backing Up Data Across Machines

Because code and data are strictly separated:
1. Pull or update code via `git pull` on any machine.
2. Copy only your external **`pen_ink_references/`** folder (or unpack `pen_ink_references_data.zip` from the cloud export) to your local machine or NAS share.
3. Point `.env` (or `ENGRAVING_DATA_DIR`) to that folder and launch!
