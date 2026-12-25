# _system/agent_log.md — Agent 日志（供上层纲领巡检）

> **定位**：记录结构调整、模板使用摩擦点与可跨项目复用的经验。上层纲领 Agent 会定期**只读扫描**本文件，以迭代 `_template/` 和 `_master_START_HERE.md`。
>
> **原则**：保持高信噪比，不要记录琐碎的日常代码修改或问答流水账。

## 标签约定

- `#structure-change`：增删改目录、调整 `.gitignore` 或偏离模板默认约定
- `#template-feedback`：使用 `_template/` 时遇到的痛点、歧义、遗漏或防错需求
- `#standardize`：本项目实践中沉淀出、值得推广为通用标准的方法/约定/模板

---

## 条目模板（复制追加到上方或下方，按时间倒序排列）

```markdown
### YYYY-MM-DD | <简短标题>
- **Tags**: `#structure-change` / `#template-feedback` / `#standardize`
- **Summary**: <一两句话说明背景与结论>
- **Structure Changes**: <如有目录或 .gitignore 变动写明路径与原因；无则填“无”>
- **Template Feedback / Friction**: <模板哪里不好用、容易出错或不够清晰；无则填“无”>
- **Candidate for Standardization**: <是否建议合入 _template/ 及建议改法；无则填“无”>
```

---

## 日志记录

### 2026-12-25 | 项目初始化与 pen_ink_render v0.3.1 导入
- **Tags**: `#structure-change`
- **Summary**: 基于 `_template/` v1.1.1 完成项目目录初始化，并将上游 `pen_ink_render` v0.3.1（`bec702a`）及压缩包中独有的 `engraving_studio_offline.html` 按模板规程归入 `01_Docs/` 与 `02_Code/`。
- **Structure Changes**: 无（与模板默认结构一致；原始 zip 归档至 `00_Inbox/` 并被 `.gitignore` 忽略，移除嵌套的 `pen_ink_render/.git`）。
- **Template Feedback / Friction**: 无。
- **Candidate for Standardization**: 无。
