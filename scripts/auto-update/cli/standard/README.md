# 标准版 chadian-cli 自动更新入口

适用于已安装同事版的本人设备。使用 Node.js 22.12 及以上、Git 和已授权的 GitHub CLI。按需选择一个目标。默认 all 仅检查已有安装，不新增其他客户端。

- `node update.cjs status` 只查本机清单。
- `node update.cjs check` 只查是否有正式新版。
- `node update.cjs update` 仅当发布了新版且旧安装通过完整性检查时更新。
- 以上命令可追加 `--target shared`、`--target codex`、`--target agy` 或 `--target opencode`。未传即 all。

由设备使用者自行选择是否把 update 命令加入本人的登录或每日计划任务。关闭自动安装后可改用 check。每次输出一行 JSON，定时运行建议写到本机更新日志。返回 deferred 时保留原件并查冲突或网络，不强制覆盖或重发。

只认 kzz-x/chadian-cli 的正式 Release 和对应 vX.Y.Z 标签。升级逻辑来自同一仓库 2977ccf 的 tools/update.mjs 及 scripts/platform.mjs，随更新入口一起保存。采用其清单、临时验证、备份升级及回滚。旧版保留在现有技能目录同级的 .chadian-cli-backups。定制入口、额外文件、旧清单不匹配、目录联接及非标准版均不强制更新。不会调用账号授权、后台开关或发出提醒。
