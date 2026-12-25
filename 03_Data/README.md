# 03_Data — 本地数据说明与数据字典

> **铁律**：本目录下的**真实数据文件不纳入 Git / GitHub**（由 `.gitignore` 强制隔离）。本文件 `README.md` 是唯一默认上云的数据说明文档，用于保证“方法上云、数据留本地”的同时项目依然**可理解、可复现**。
>
> **严禁**将真实数据样本、个人隐私信息、账号密钥粘贴进本文件。

## 目录约定

- `raw/`：**原始数据区（只读）**。存放原始输入照片、扫描件、风格参考图等，导入后不直接修改或覆盖，保留原始文件名与来源说明。
- `processed/`：**加工数据区**。存放自动裁切、缩放、灰度化或分色预处理后的中间图像与原始像素缓冲；理想情况下应可由 `raw/` + `02_Code/` 完整重新生成。
- **导出产物说明**：Web Studio 导出的分层 SVG 及批处理脚本生成的对比图/SVG 统一输出至 **`04_Output/`**（启动脚本默认设置 `ENGRAVING_DATA_DIR=../04_Output`，Web Studio 保存路径为 `04_Output/exports/`）。

## 数据来源与清单

| 文件/子目录路径 | 层级 (`raw`/`processed`) | 来源 / 获取方式 | 更新频率 | 简要说明 / 关键字段 | 敏感级别 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `raw/`（用户自备输入图） | `raw` | 用户本地照片、扫描件或参考素材 | 按需添加 | 支持 JPG/PNG 等位图输入；不随 Git 提交 | 内部/个人 |
| `processed/`（预处理中间文件） | `processed` | 由 `02_Code/` 脚本生成 | 随脚本运行 | 自动裁切/缩放图像及临时 `_work_*.raw` 缓冲 | 内部 |

## 可选：Google Drive 大体积数据联接

- 若原始或归档数据体积较大，可存放于云盘目录 `G:\My Drive\06 PROJECT\2026-12-20_ENGRAVING_RENDERING_TOOL\raw\`，并在**项目根目录**执行以下目录联接命令（需 Windows CMD）：
  ```powershell
  cmd /c mklink /J "03_Data\raw\drive" "G:\My Drive\06 PROJECT\2026-12-20_ENGRAVING_RENDERING_TOOL\raw"
  ```
- 该子路径会被 `03_Data/raw/*` 自动忽略，且**不会影响** `03_Data/README.md` 与 `.gitkeep` 的 Git 追踪（切勿将整个 `03_Data/` 替换为联接）。
- 同理，加工数据或导出归档可分别挂载到 `03_Data\processed\drive`、`04_Output\drive`。

## 复现注意事项

- 编码与格式约定：文本与 SVG/JSON 使用 UTF-8 编码；物理尺寸单位支持 `mm` / `inch`。
- 外部依赖说明：`01_Docs/style_catalog.json` 中的 `local_data_root` 与部分脚本默认值仍引用外部参考目录 `pen_ink_references`，可通过 CLI 参数（`--input` / `--out-dir`）或环境变量 `ENGRAVING_DATA_DIR` 覆盖为本项目 `03_Data/` 与 `04_Output/`。
