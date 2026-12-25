# AGENTS.md — 项目 Agent 操作规程

> 本项目基于 `_template/`（v1.1.1）创建。任何在此项目内工作的 Agent 在开始操作前必须先阅读本文件，并严格遵守以下规程。

## 1. 核心原则（铁律）

1. **方法上云，数据留本地**：
   - 仅将“方法层”（文档、代码、脚本、配置模板、目录结构说明、`_system/` 日志）提交到 Git 并推送到 GitHub。
   - **严禁**提交 `03_Data/` 中的真实数据、`00_Inbox/` 暂存文件、密钥/凭证（`.env`、`*.key`、`*secret*` 等）以及大体积产物。每次 `git commit` 与 `git push` 前必须先执行 `git status` 自检。
2. **`00_Inbox/` 仅作暂存区**：
   - 新进入项目的文件先放入 `00_Inbox/`，代码与脚本**不得直接引用** `00_Inbox/` 内的文件。
   - 及时归档到对应正式目录或清理，避免堆积。
3. **原始数据只读不改**：
   - `03_Data/raw/` 存放原始数据，只读不覆盖。
   - 清洗、转换、特征工程等加工产物放入 `03_Data/processed/`。
   - 所有数据的来源、获取方式、目录结构与字段含义必须记录在 `03_Data/README.md`（不含真实数据内容）。
   - 大体积/归档数据可存放在 Google Drive（`G:\My Drive\06 PROJECT\<YYYY-MM-DD_Topic>\`），通过目录联接挂载至 `03_Data\raw\drive` 等已忽略子路径（切勿将整个 `03_Data/` 替换为联接，以免破坏 `03_Data/README.md` 的 Git 追踪）。
4. **事实来源同步**：
   - `README.md`（面向人类）与 `_system/map.md`（面向目录治理与 Agent 巡检）为项目事实来源；发生结构变更时必须同步更新。
5. **边界清晰**：
   - 本项目 Agent **只写入当前项目目录内**的内容，不得修改上层 `_template/` 或 `_master_START_HERE.md`，也不得修改其他兄弟项目。

---

## 2. 新项目首次初始化清单（Bootstrap）

复制 `_template/` 创建新项目后，首次进入项目时按顺序完成以下步骤：

1. **补全基础信息**：
   - 确认项目目录名与 `_system/template_meta.yaml` 中的 `project_name` 均符合 **`YYYY-MM-DD_Topic`** 编号规范（避免空格）。
   - 更新根目录 `README.md`（项目名称、目标、状态、目录说明、复现步骤）。
   - 更新 `_system/template_meta.yaml`（填入 `project_name`、`created_date`、`project_type`）。
   - 核对 `_system/map.md` 与实际目录一致。
2. **确认方法与数据边界**：
   - 与用户确认本项目哪些内容属于“方法”（可上云）、哪些属于“数据/产物”（留本地）。
   - 如有特殊文件类型或子目录需要忽略/放行，按需补充 `.gitignore`。
3. **初始化本地 Git**：
   - 确认当前目录不是 `_template/` 后，执行 `git init -b main`。
   - 执行 `git status` 确认无数据与敏感文件被暂存，提交初始版本（如 `chore: initialize project from template v1.1.1`）。
   - 如用户提供 GitHub 远端地址，关联 `origin` 并推送 `main` 作为备份。

---

## 3. 目录结构与变更协议

| 目录 / 文件 | 职责 | Git / GitHub 策略 |
| :--- | :--- | :--- |
| `AGENTS.md` | 本项目 Agent 操作规程 | ✅ 追踪上云 |
| `README.md` | 项目一页纸总览与复现说明 | ✅ 追踪上云 |
| `.gitignore` | 云端/本地隔离规则 | ✅ 追踪上云 |
| `00_Inbox/` | 新文件临时暂存区 | ❌ 忽略（仅保留 `.gitkeep`） |
| `01_Docs/` | 需求、方案、参考资料、会议纪要等文档 | ✅ 追踪上云 |
| `02_Code/` | 脚本、源代码、配置模板（方法核心） | ✅ 追踪上云 |
| `03_Data/` | `raw/` 原始数据、`processed/` 加工数据 | ❌ 忽略（仅追踪 `README.md` 与 `.gitkeep`） |
| `04_Output/` | 报告、图表、导出结果等运行产物 | ❌ 默认忽略（按需显式放行小文本交付物） |
| `_system/` | 项目元数据、目录地图、变更记录、Agent 日志 | ✅ 追踪上云 |

### 结构变更协议（严格执行）
- **不要随意在项目根目录新建未登记的文件夹**。
- 如确因业务需要增、删、改顶级目录，或调整 `.gitignore` 隔离策略：
  1. **必须先与用户沟通并获得确认**。
  2. 执行变更后，**同步完成以下 4 处更新**：
     - `_system/map.md`：更新目录表，并在“相对模板的结构定制”表中登记原因与日期。
     - `_system/changelog.md`：新增一条带 `[STRUCTURE]` 标签的记录。
     - `_system/agent_log.md`：新增一条带 `#structure-change` 标签的说明（供上层纲领 Agent 巡检）。
     - `_system/template_meta.yaml`：将 `customized_structure` 设为 `true`。

---

## 4. Git & GitHub 同步规程

- **主线分支**：项目日常在本地 `main` 分支推进。
- **提交前自检**：
  1. 运行 `git status` 和 `git diff --stat`，确认无 `03_Data/`、`00_Inbox/`、密钥或大体积文件混入。
  2. 提交信息推荐使用简洁前缀：`feat:`（新功能/方法）、`fix:`（修复）、`docs:`（文档）、`chore:`（常规维护）、`structure:`（目录或 `.gitignore` 变更）。
- **备份同步**：阶段性版本更新完成后，及时推送到 GitHub 远端做备份（`git push origin main`）。

---

## 5. 日志维护规程（供上层纲领 Agent 巡检）

上层纲领 Agent 会定期**只读扫描**本项目 `_system/` 目录，用于持续改进 `_template/`。因此 `_system/agent_log.md` 需要保持**高信噪比**——不要写成琐碎的操作流水账，仅在以下时机记录：

- `#structure-change`：本项目增删改了目录、调整了 `.gitignore` 边界，或偏离了模板默认约定。
- `#template-feedback`：使用当前模板时遇到明显摩擦、歧义、缺失或容易出错的地方。
- `#standardize`：本项目摸索出值得推广到其他项目的通用约定、脚本骨架或文档模板。

> 如无上述事项，无需强行追加空日志。
