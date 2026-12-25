# 2026-12-20_ENGRAVING_RENDERING_TOOL

> **一句话目标**：Pure-vector, fixed-width pen-plotter Engraving & Cross-Hatching SVG Studio (Monochrome, Scheme 1 CMYK 4-Plate, and Scheme 2 Custom Spot-Color CIELAB K-Means++) for Inkscape, AxiDraw, PaxieBot, and `vpype`.

- **当前状态**：`进行中`
- **项目类型**：`software`
- **模板版本**：`v1.1.1`（详见 `_system/template_meta.yaml`）
- **上游代码参考**：`https://github.com/OuyehMeow/pen_ink_render.git`（`v0.3.1` / `bec702a`）
- **GitHub 远端备份**：https://github.com/OuyehMeow/pen_ink_render.git（`main` 分支）

---

## 目录速览

| 目录 / 文件 | 用途 | 同步策略 |
| :--- | :--- | :--- |
| `00_Inbox/` | 新文件临时暂存区（当前存放归档包 `pen_ink_render_v0.3.1_code.zip`，定期清理，代码不引用） | 仅本地 |
| `01_Docs/` | 启动指南、分色研究、绘图仪 SOP、风格目录与调研文档 | Git / GitHub |
| `02_Code/` | Web Studio、Node 服务、雕刻引擎、Python 批处理脚本、测试、Docker 配置与离线单文件 HTML | Git / GitHub |
| `03_Data/` | `raw/`（只读原始图片与参考图）与 `processed/`（裁切/缩放等中间图像） | 仅本地（仅追踪 `README.md`） |
| `04_Output/` | 导出的 SVG 与预览图（默认作为 `ENGRAVING_DATA_DIR`，写入 `04_Output/exports/`） | 默认仅本地 |
| `_system/` | 元数据、目录地图、变更记录、Agent 日志 | Git / GitHub |

> 完整结构与定制变更见 [`_system/map.md`](./_system/map.md)；Agent 操作规则见 [`AGENTS.md`](./AGENTS.md)。

---

## 核心功能（`pen_ink_render v0.3.1`）

- **4 种雕刻预设**：`01_baseline_3band_tonal`、`02_fine_7level_tonal_band`、`03_fine_wavy_banknote`、`04_fine_wavy_relief_feathered`。
- **单色与双拆色方案**：
  - **Monochrome**：单笔分层 Inkscape SVG。
  - **Scheme 1 — CMYK 四色分色**：参数化 GCR（默认 `85%`）、低黑版起点、无龟纹网角（`Y 0° → C 15° → M 75° → K 45°`），输出 4 层合一 Inkscape SVG。
  - **Scheme 2 — 自定义专色笔组**：自动 CIELAB K-Means++ 提色（`2–8` 支笔）、Beer-Lambert 双笔叠印（NNLS）与 CIELAB 分区两种物理模型，按明到暗自动排序（最深 `45°`），输出 N 层合一 Inkscape SVG。
- **零依赖 Web Studio 与离线单文件**：Node.js 18+ 本地服务（`02_Code/server/server.mjs`）、`02_Code/engraving_studio_offline.html`（无后端单文件版，来自压缩包）。
- **批处理与绘图仪工具**：`02_Code/src/engraving_lab/`（Python + Node CLI）与 `02_Code/src/plotter_tools/paxiecli.py`。

---

## 文档索引（`01_Docs/`）

- [启动与迁移指南](./01_Docs/STARTUP_GUIDE.md)
- [拆色方案 2：自定义专色笔组 / CIELAB 智能聚类分色](./01_Docs/spot_color_separation_study.md)
- [拆色方案 1：CMYK 四色通道拆色与纯矢量雕刻](./01_Docs/cmyk_separation_study.md)
- [AxiDraw SE/A3 Work Instructions (`vpype` + `axicli`)](./01_Docs/axidraw_work_instructions.md)
- [PaxieBot Work Instructions (`vpype` + `vpype-gcode` + `paxiecli`)](./01_Docs/paxiebot_work_instructions.md)
- [vpype + Inkscape 实战使用手册](./01_Docs/vpype_and_inkscape_guide.md)
- [钢笔画历史、风格与现当代画家调研](./01_Docs/pen_and_ink_research.md)
- [传统雕版、Photoshop 滤镜与 SVG 绘图仪架构分析](./01_Docs/engraving_svg_plotter_research.md)
- [Illustrator 原生矢量雕刻调研与石膏像实测](./01_Docs/illustrator_vector_engraving_and_bust_study.md)
- [风格元数据目录](./01_Docs/style_catalog.json)

---

## 快速启动 / 复现步骤

1. **环境依赖**：Node.js 18+（Web Studio 与核心测试零 npm 依赖）；Python 3.10+ 与 Pillow（仅 Python CLI 批处理脚本需要；`pyserial` / `vpype` 为可选绘图仪依赖）。
2. **启动 Web Studio（推荐）**：
   - Windows 双击 `02_Code\start_studio.bat`（默认将 `ENGRAVING_DATA_DIR` 设为 `../04_Output`）。
   - 或命令行直接运行：
     ```powershell
     cd 02_Code
     $env:ENGRAVING_DATA_DIR = "..\04_Output"
     node server/server.mjs
     ```
   - 浏览器打开 `http://localhost:8000`。
3. **离线单文件版（无需服务）**：直接用浏览器打开 `02_Code/engraving_studio_offline.html`（无服务端保存接口，仅浏览器本地下载）。
4. **运行测试**：
   ```powershell
   cd 02_Code
   node tests/verify_engine.mjs
   ```
5. **Docker 部署（可选）**：在 `02_Code/` 下复制 `.env.example` 为 `.env` 后执行 `docker compose up -d --build`。
6. **Python 批处理 CLI（可选）**：
   ```powershell
   pip install -r 02_Code/requirements.txt
   python 02_Code/src/engraving_lab/run_engraving_job.py --input 03_Data/raw/photo.jpg --out-dir 04_Output/mono_job --subject-width-mm 108 --auto-crop
   python 02_Code/src/engraving_lab/run_cmyk_study.py --input 03_Data/raw/photo.jpg --out-dir 04_Output/cmyk_job --subject-width-mm 110
   python 02_Code/src/engraving_lab/run_spot_study.py --input 03_Data/raw/photo.jpg --out-dir 04_Output/spot_job --width-mm 110
   python 02_Code/src/plotter_tools/paxiecli.py --help
   ```
7. **查看输出**：`04_Output/`（Web Studio 保存的 SVG 位于 `04_Output/exports/`）。
