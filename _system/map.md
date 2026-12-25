# _system/map.md — 项目目录地图

> 本文件记录本项目的真实目录结构与 Git 追踪策略。若结构发生变化，必须同步更新本文件，并在下方“相对模板的结构定制”表中留痕。

## 默认目录结构

| 路径 | 职责说明 | Git / GitHub 策略 |
| :--- | :--- | :--- |
| `AGENTS.md` | 本项目 Agent 操作规程 | ✅ 追踪上云 |
| `README.md` | 项目总览、核心功能、文档索引与快速复现说明 | ✅ 追踪上云 |
| `.gitignore` | 方法/数据/密钥隔离规则（与模板 v1.1.1 一致） | ✅ 追踪上云 |
| `00_Inbox/` | 新文件临时暂存区（当前存放归档包 `pen_ink_render_v0.3.1_code.zip`，代码不得引用） | ❌ 忽略（仅保留 `.gitkeep`） |
| `01_Docs/` | `STARTUP_GUIDE.md`、分色研究、绘图仪 SOP、调研文档与 `style_catalog.json` | ✅ 追踪上云 |
| `02_Code/` | `server/`、`web/`、`src/`、`tests/`、Docker/启动脚本、`package.json`、`requirements.txt` 与 `engraving_studio_offline.html` | ✅ 追踪上云 |
| `03_Data/README.md` | 数据来源、结构与字典说明 | ✅ 追踪上云 |
| `03_Data/raw/` | 原始输入照片、扫描件与参考图（只读不改） | ❌ 忽略（仅保留 `.gitkeep`） |
| `03_Data/processed/` | 加工后图像与中间缓冲产物 | ❌ 忽略（仅保留 `.gitkeep`） |
| `04_Output/` | Web Studio 导出（`exports/`）及 CLI 运行结果 SVG 与预览图 | ❌ 默认忽略（保留 `.gitkeep`） |
| `_system/template_meta.yaml` | 模板来源版本与定制标记 | ✅ 追踪上云 |
| `_system/map.md` | 本目录地图 | ✅ 追踪上云 |
| `_system/changelog.md` | 项目版本与变更记录 | ✅ 追踪上云 |
| `_system/agent_log.md` | 结构调整与模板反馈日志 | ✅ 追踪上云 |

## 相对模板的结构定制（Deviations from Template）

> 当本项目新增、删除、重命名目录，或修改 `.gitignore` 策略时在此登记（同时将 `template_meta.yaml` 中 `customized_structure` 设为 `true`）。

| 日期 | 变更内容 | 变更原因 | 用户已确认 |
| :--- | :--- | :--- | :--- |
| — | 暂无定制（与模板 v1.1.1 一致） | — | — |
