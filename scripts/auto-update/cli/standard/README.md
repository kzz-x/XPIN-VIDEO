# 标准版 chadian-cli 自动更新入口

已配置调用入口的设备，每次实际调用前运行 node "$HOME/.chadian-update/use.cjs" cli。只使用本次回执 entry 的新内容。下列底层命令供维护时独立诊断。

适用于已安装同事版的本人设备。使用 Node.js 22.12 及以上、Git 和已授权的 GitHub CLI。按需选择一个目标。默认 all 仅检查已有安装，不新增其他客户端。

- `node update.cjs status` 只查本机清单。
- `node update.cjs check` 只查是否有正式新版。
- `node update.cjs update` 仅当发布了新版且旧安装通过完整性检查时更新。
- 以上命令可追加 `--target shared`、`--target codex`、`--target agy` 或 `--target opencode`。未传即 all。

不启用登录或每日任务。用户明确只检查时加 --check。遇到冲突或网络异常先核原因，不强制覆盖。

只认 kzz-x/chadian-cli 的正式 Release 和对应 vX.Y.Z 标签。升级逻辑来自同一仓库 2977ccf 的 tools/update.mjs 及 scripts/platform.mjs，随更新入口一起保存。采用其清单、临时验证、备份升级及回滚。旧版保留在现有技能目录同级的 .chadian-cli-backups。定制入口、额外文件、旧清单不匹配、目录联接及非标准版均不强制更新。不会调用账号授权、后台开关或发出提醒。
