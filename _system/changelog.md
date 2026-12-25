# _system/changelog.md — 项目变更记录

> 用于记录项目的重要变更。推荐在每条记录前使用以下标签之一：
> - `[METHOD]`：代码、脚本、分析流程、文档等方法层变更
> - `[STRUCTURE]`：目录结构增删改或 `.gitignore` 策略调整（需同步更新 `map.md` 与 `agent_log.md`）
> - `[DATA-SCHEMA]`：本地数据结构、字段定义或来源约定变更（需同步更新 `03_Data/README.md`）

---

## [0.1.0] - 2026-12-25
- `[STRUCTURE]` 从 `_template/` v1.1.1 初始化项目目录结构与 Agent 规程，并移除项目内旧 `_template/` 目录。
- `[METHOD]` 导入 `pen_ink_render` v0.3.1（`bec702a`）：文档与 `STARTUP_GUIDE.md` 归入 `01_Docs/`，源码、服务、前端、测试与 Docker/启动脚本归入 `02_Code/`；从 `pen_ink_render_v0.3.1_code.zip` 提取唯一差异文件 `engraving_studio_offline.html` 至 `02_Code/`；原 zip 压缩包归档至 `00_Inbox/`（已由 `.gitignore` 忽略）。
- `[METHOD]` 调整 `02_Code/.env.example`、`02_Code/start_studio.bat`、`02_Code/start_studio.sh`，当未显式指定 `ENGRAVING_DATA_DIR` 且存在 `../04_Output` 时默认导出到 `04_Output/exports/`。
- `[METHOD]` 更新 `01_Docs/STARTUP_GUIDE.md` 内部相对路径链接，使其与模板目录一致。
