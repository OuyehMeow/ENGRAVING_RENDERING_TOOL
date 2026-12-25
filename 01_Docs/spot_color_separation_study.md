# 拆色方案 2：自定义专色笔组 / CIELAB 智能聚类分色实测指南

> 遵循仓库 **Method in the Cloud, Data at Local** 架构规范：本文档记录拆色方案 2 的核心算法、双油墨物理模型、实测数据与单文件合一多层 SVG 绘图流程；所有图像与 SVG 导出均存放在外部 `DATA_ROOT`（默认 `/home/antigravity/pen_ink_references/outputs/spot_study/`）。

## 1. 设计目标：突破 CMYK 限制，直接匹配手头任意 2–8 支彩色笔

- **自动提取图像主色（`extractKMeansPalette`）**：剔除白底与淡灰墙影（`L* > 76 && C* < 16`），在感知均匀 **CIELAB** 空间运行色度加权 K-Means++，并在深阴影占比足够时自动保留最深暗色键版笔。
- **任意预设与自定义色板**：内置 `智能提取 (2–8 支)`、`Risograph 经典 3 色`、`古典铜版 3 色`、`博物手绘 5 支`、`常用针管笔 6 支`，并在 Web 端支持逐一点击色块实时修改 HEX 笔色与增删笔数。
- **自动浅→深排序与防龟纹网角（`prepareSpotPalette`）**：按感知明度 `L*` 由浅到深排序（避免深色污染浅色笔尖），最浅笔置 `0°`、最深笔置 `45°`，中间笔均匀分布于 `[0°, 180°)`。
- **双物理分色模型（`separateRgbToSpotPlates`）**：
  1. `spot_subtractive`（**多笔光学混色**）：在 Beer-Lambert 光学吸光度空间求解最多 2 支笔叠印的带稀疏正则化有界 NNLS，适合透明水性笔、钢笔墨水与 Risograph 叠印（例如仅用黄/粉/蓝 3 支笔即可混出翠绿与大红）。
  2. `spot_partition`（**专色独立分区**）：在 CIELAB 空间将像素匹配至最接近的「纸白 → 笔色」色阶射线，深暗区由最深笔补强，各色块清晰不浑浊，适合不透明针管笔、丙烯笔或版画套色风格。
- **合一单文件多层 Inkscape SVG（免校准）**：默认输出单一 SVG 文件，图层 `1..N` 严格对应由浅到深的换笔顺序，与 Inkscape Layers、`axicli -m layers --layer 1..N` 及 PaxieBot `vpype ldelete --keep 1..N` 无缝衔接。

## 2. 实测对比数据（主体宽 `110 mm`，画幅 `122 × 160.89 mm`，笔宽 `0.20 mm`）

| 实验方案 | 笔组与支数 | 物理模型 | 总路径数 | 总落笔行程 | 空行程 | 较方案 1 CMYK (`36.50m`) |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| `01_spot_auto5_subtractive` | 智能提取 5 支 (`#E5A40E / #C2205F / #4E6E29 / #204DA1 / #1C1917`) | 多笔光学混色 (Wavy) | 11,242 | **19.68 m** | 13.99 m | **-46.1%** |
| `02_spot_auto5_partition` | 智能提取 5 支 | 专色独立分区 (Wavy) | **6,443** | **18.56 m** | 9.17 m | **-49.2%** |
| `03_spot_riso3_subtractive` | Riso 3 支 (`#F5C400 / #E8256F / #1C57B8`) | 多笔光学混色 (Wavy) | 7,595 | **22.35 m** | **8.88 m** | **-38.8%** |
| `04_spot_vintage3_tonal` | 古典铜版 3 支 (`#CF8F32 / #1F5A85 / #241C18`) | 多笔光学混色 (Tonal) | 8,447 | **19.38 m** | 9.89 m | **-46.9%** |

## 3. CLI 复现与单文件免校准绘图

```bash
# 运行全部 4 组方案 2 实测（输出至外部 DATA_ROOT）
python3 src/engraving_lab/run_spot_study.py \
  --input ~/pen_ink_references/subjects/cmyk_still_life.jpg \
  --out-dir ~/pen_ink_references/outputs/spot_study \
  --width-mm 110
```

在 AxiDraw / PaxieBot 上直接按合一 SVG 的图层编号 `1..N` 逐笔绘制即可，无需任何后期校准：
```bat
:: AxiDraw 示例 (以 3 支笔为例)
vpype read "artwork_spot3.svg" -I C:\plotter\prep.vpy write --layer-label "%_name%" C:\plotter\ready_spot.svg
axicli -f C:\plotter\axidraw_conf.py -m layers --layer 1 C:\plotter\ready_spot.svg
axicli -f C:\plotter\axidraw_conf.py -m layers --layer 2 C:\plotter\ready_spot.svg
axicli -f C:\plotter\axidraw_conf.py -m layers --layer 3 C:\plotter\ready_spot.svg
```
