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

Then simply **double-click `start_studio.bat`** (or run `npm start` in `cmd` / PowerShell):
- Opens **`http://localhost:8000`** automatically in your browser.
- Clicking **"保存 SVG 到 NAS / 本地目录"** saves SVGs directly to `%USERPROFILE%\pen_ink_references\exports\`.
- Run `npm test` anytime to verify Monochrome, Scheme 1 CMYK, Scheme 2 Spot-Color, and the local server.

> **Custom Data Directory on Windows:** copy `.env.example` to `.env` and set `HOST_DATA_DIR=D:\MyPlotterData` (or set `ENGRAVING_DATA_DIR`).

---

## 2. Local Start on macOS / Linux (Zero Dependencies)

```bash
git clone https://github.com/OuyehMeow/pen_ink_render.git
cd pen_ink_render
./start_studio.sh
# Or: ENGRAVING_DATA_DIR=~/pen_ink_references PORT=8000 npm start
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

Only needed if you run the Python batch scripts (`src/engraving_lab/*.py`) or plot directly from CLI (`axicli` / `paxiecli`):

```bat
:: Inside your plotter virtual environment (e.g. C:\plotter-env)
pip install -r requirements.txt
```

- **Batch Monochrome (all 4 engraving styles)**:
  ```bash
  python3 src/engraving_lab/run_engraving_job.py --input photo.jpg --out-dir ~/pen_ink_references/outputs/job1 --subject-width-mm 108 --auto-crop
  ```
- **Batch Scheme 1 (CMYK 4-Plate)**:
  ```bash
  python3 src/engraving_lab/run_cmyk_study.py --input color_photo.jpg --out-dir ~/pen_ink_references/outputs/cmyk_job --width-mm 110
  ```
- **Batch Scheme 2 (Spot-Color / Custom Pen Palette)**:
  ```bash
  python3 src/engraving_lab/run_spot_study.py --input color_photo.jpg --out-dir ~/pen_ink_references/outputs/spot_job --width-mm 110
  ```
- **Hardware SOPs**:
  - AxiDraw SE/A3 (`Inkscape → vpype → axicli`): [docs/axidraw_work_instructions.md](./docs/axidraw_work_instructions.md)
  - PaxieBot (`Inkscape → vpype → paxiecli`): [docs/paxiebot_work_instructions.md](./docs/paxiebot_work_instructions.md)

---

## 5. Moving / Backing Up Data Across Machines

Because code and data are strictly separated:
1. Pull or update code via `git pull` on any machine.
2. Copy only your external **`pen_ink_references/`** folder (or unpack `pen_ink_references_data.zip` from the cloud export) to your local machine or NAS share.
3. Point `.env` (or `ENGRAVING_DATA_DIR`) to that folder and launch!
