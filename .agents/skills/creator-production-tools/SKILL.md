---
name: creator-production-tools
description: >-
  Use this skill when executing technical production, patching existing projects,
  troubleshooting rendering/edge/DOF issues, or exchanging data across tools:
  Three.js and self-contained HTML motion, After Effects, Blender 3D, Collage
  layered PNG workflows, and local DCC bridge/MCP toolchains.
---

# 多媒介工程落地与防炸卡

本技能按具体制作工具分卡存放通用工程防炸红线、脚本/桥接避坑与交付标准。按根目录 AGENTS 的副本、范围与验收规则执行。交可编辑动效时看[可编辑动画](./references/editable-motion.md)；涉及录制或成片看[输出规格](./references/export.md)。

---

## 一、多媒介工具路由表

| 内容与表达目标 | 首选媒介 / 工具 | 关键边界与参考卡 |
|---|---|---|
| 真实产品外观、人物事件、可信现场 | 实拍 / 官方素材 / 录屏 | 事实由真实来源承担，不用 AI 编造型号或界面 |
| **三维动效（未指定工具时默认）** | **Three.js / WebGL（离线自包含单 HTML）** | 双击即开、中文轻控件、手动录制 → [threejs-and-html.md](./references/threejs-and-html.md) |
| 精确文字、数据图表、交互 HUD、网页证据标注 | HTML / Canvas / SVG / WebGL | 离线单 HTML、Clean Capture、确定性时间源 → [threejs-and-html.md](./references/threejs-and-html.md) |
| 复杂 2.5D 图文合成、精细中文排版、跟踪、原生后期模板 | **After Effects (AE)** | 不自动加载冗长旧规则包；按需查卡 → [after-effects-v2.md](./references/after-effects-v2.md) |
| 影视级物理渲染、复杂三维模拟、写实材质 | **Blender** | 先代表帧测速，未经授权不启动高成本整片渲染 → [blender-v2.md](./references/blender-v2.md) |
| 真实印刷纸片感拼贴动效 / 拆层 PNG 素材 | **Collage 拼贴工作流** | 先过母版再拆大模块，全补遮挡、三底验真 Alpha → [collage-png-workflow.md](./references/collage-png-workflow.md) |
| 不可拍概念、抽象隐喻、历史重建、尺度反转 | AI 生图 / 四关键帧可控短片 | 变形即止损降级，见 `creator-assets-and-ai-gen` |
| 最终音画剪辑、口播对轨与总装 | Premiere Pro / DaVinci Resolve 等非编 | 接收已输出成片、透明叠层或适配模板 |

---

## 二、跨工具交换黄金法则

1. **绝不承诺无损一键互通**：不同三维与合成软件之间的材质、灯光、驱动、表达式与面板控件不存在无损全自动转换。
2. **三步交换纪律**：**只传必要数据（Camera / Empty / 关键 Transform）→ 最小样本测试 → 按镜头 / 组 / 时段分批导入**。
3. **核对六项基准**：导出与导入两端必须核对 `FPS / 坐标系 / 单位 / 焦距 / 父子关系 / 时间偏移`，并在目标宿主软件**重新打开实看画面**才算通过。
4. **评估总成本**：比较技术路线时一律算**制作 + 转换 + 调试 + 渲染 + 验收总成本**，不只看生成一步快不快。

---

## 三、本地桥接服务（MCP）与通用命令行防坑

### 1. 接入本地创意软件 MCP 的通用检查原则
若当前环境配置了本地创意软件桥接服务（如 After Effects MCP、Blender MCP、Premiere Pro MCP、DaVinci Resolve MCP）：
- **先活体探活再写入**：能力发现是静态的，动手前必须先调用该服务的活体状态检查工具（如 `check_setup` / `get_addon_status` / `get_resolve_status` / `verify_premiere_connection`），确认对应宿主软件与桥接端口正在监听。
- **首次失败先重试**：宿主软件或插件刚启动时服务目录可能滞后，首次连通失败先重试核查，不直接判死。
- **防端口挂起与冲突**：Blender 类本地 Socket 插件在未点击启动监听时调用往往直接挂起而非报错，务必先确认监听状态；同时开多款 Adobe 宿主时，建议先启动并验证主力宿主再开另一个，减少端口竞争。

### 2. 跨平台文件检索与 Git 通用防坑
- **避免全盘或网络盘暴力递归**：查找文件优先使用系统索引工具（macOS `mdfind`、Windows `es` / Everything CLI 或精准子目录查询），**绝不对大目录树或共享网络存储做全量递归遍历**；使用 Everything CLI 时注意 `-` 为排除符，搜索词勿直接带连字符（改用空格、`*` 或 `-regex`），搜不到须用限定目录复核以防索引盲区。
- **私有 Git 仓库先拉再读**：读取本地克隆仓库前先执行快进拉取（`git -C <path> pull --ff-only`），绝不基于未刷新的旧副本断言文件不存在，也绝不用无认证普通网页请求访问私有仓库并因 404 要求用户重传。
- **大文件复制**：优先提供一条可直接复制执行的命令，而非由 Agent 驱动长达数分钟的大文件搬运。

---

## 四、可选 S 级高概念探索与截图标注迭代

仅在明确要求做高概念探索时启用（不作为常规默认流程）：
1. 可先做多方案发散与并行参考搜集，收敛融合进统一导演稿后再进入工程静帧与低清预演。
2. 逐轮精修统一按四要素记录：**`位置（镜号/时间码）+ 问题 + 目标效果 + 参考依据`**，单轮聚焦少数问题，改完同条件回归验证。
