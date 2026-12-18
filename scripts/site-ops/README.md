# 站点自动化维护（site-ops）

本目录是 `/plan/site-updates/` 的自动化支持脚本。原则：

1. 默认先在本地实现并测试，不直接推送；站主审核通过后才推送。
2. 站点优化与更新的需求/记录只保存到线上 GitHub 仓库，不在本地保存数据。
3. 推送上线后，把对应条目在线上标记为存档（`archivedAt`），不删除。
4. QQ 提醒使用已有的 `dsh-qq` 机器人配置与凭据，脚本只输出结果，不输出密钥。

## 文件

- `site-updates-online.mjs`：读取线上待办、领取需求、记录审核状态、在线存档。
- `notify-qq.mjs`：通过 QQ Bot API 给站主发送主动提醒。

## 常用命令

在 `sherling-site/` 目录执行：

```bash
# 查看线上待办（附带本地流程状态）
node scripts/site-ops/site-updates-online.mjs list

# 领取最新一条未处理需求（状态写入 .site-ops/state.json）
node scripts/site-ops/site-updates-online.mjs claim

# 本地测试通过、等待站主审核时记录状态
node scripts/site-ops/site-updates-online.mjs await <id> "已本地测试通过，等待审核"

# 站主确认推送且上线后，直接给线上条目写 archivedAt
node scripts/site-ops/site-updates-online.mjs archive <id>

# 给站主发 QQ 提醒
node scripts/site-ops/notify-qq.mjs "消息内容"
```

`archive` 会通过 git 凭据（`git credential fill`）或环境变量 `GH_TOKEN` / `GITHUB_TOKEN` 读取 GitHub token，不需要把 token 写进仓库。`.site-ops/state.json` 是运行状态，已在 `.gitignore` 中忽略。

## 定时流程（第一版，每天 12:00、18:00、20:00，Asia/Shanghai）

定时任务提示词（由 DSH 调度任务传入）应要求：

1. 读取本文件与 `docs/context.md`、`docs/web-creation-experience.md`。
2. 执行 `claim`。返回 `none: true` 则静默结束，不发 QQ。
3. 若领到需求：
   - 按站点原则实现（优先可交互文字、状态变化，不滥用按钮；文案成块、简洁、无 AI 聊天味）；
   - 本地测试并保留截图/验证结果，不推送；
   - 测试通过后 `await <id>` 记录状态，并用 `notify-qq.mjs` 给站主发提醒；
   - 站主确认推送并上线后，再执行 `archive <id>` 在线存档。
4. 不自动删除条目；存档和恢复在页面内完成。

## 注意

- 该自动化不修改本地 `src/data/site-updates.json` 作为数据源；线上页面发布/编辑/存档都走 GitHub API。
- 若 QQ 或 GitHub 读取失败，脚本以非零退出码结束，调度方应把失败信息留给站主，不要伪造“已通知/已存档”。
