# 差点视频 AI 工作流手册

面向全公司各团队与 AI Agent 的中文视频制作手册与单入口 Skill。小事直达对应短卡不走重流程，复杂项目按阶段查齐规则。

## 安装、使用与维护

同事只安装「差点视频」一个 Skill（安装标识 `chadian-video`）：

```bash
npx skills add kzz-x/XPIN-VIDEO --skill chadian-video
```

装好后直接用中文描述要做的事；若客户端未自动触发，在技能列表显式选择「差点视频」。是否启用遵循用户与宿主授权。以本轮交付物和项目约定选卡。没有部门预设也可以直接工作。五个中文目录供人浏览，对应模块仅按需查阅，不单独安装。旧版已安装的五个模块不会被本次更新自动卸载，如同时出现多个入口，选「差点视频」。

每条规则只维护在一个地方：全局边界改 [AGENTS.md](./AGENTS.md)（构建时自动生成安装包内共通规则），专项操作改 `.agents/skills/` 对应卡片，路由表改 `scripts/中文调用表.json`，README 只做导航。案例和开发计划不自动升格为规则；更新后按 [维护与发布](./维护与发布.md) 运行 `node scripts/build-chadian-video.mjs` 完成同步与静态核对。


安装完整的 skills/chadian-video 目录即可。每次实际调用先由 Agent 从目录外运行 `node "<本 Skill 目录>/check.mjs"`，比较本仓库 main 的安装包指纹。相同直接用，有变化仅更新本版并重读，专项可直接返回对应段。需要 Node.js 22 和 Git，公开版可不登录。安装包自带检查，无需全局配置或定时任务。旧版没有内置检查时，先用原渠道升级一次。手改、来源冲突或网络异常时保留原件并提示。仓库内单看工作页时从仓库根运行 node skills/chadian-video/check.mjs。

## 先选你现在要做什么

| 任务 | 去哪里 | 先做什么 |
| --- | --- | --- |
| 写导演提示词、排分镜、复刻、控件、审片 | [导演与分镜](./导演与分镜/README.md) | 先看文稿和作者镜头标注，再定画面；旧镜局部返修走轻量路径。 |
| 定视觉方向、查参考风格或旧编号 | [视觉风格](./视觉风格/README.md) | 按内容选视觉语言；认可母版优先，不把案例当全局默认。 |
| 做新闻标注、图表、封面或包装转场 | [专项画面技法](./专项画面技法/README.md) | 选专项卡，不把它们全加到每个镜头。 |
| 找真实素材、开源图标组件、截长视频、生成可控片段 | [素材检索与 AI 生成](./素材检索与AI生成/README.md) | 事实、视觉参考和待入工程素材分开。 |
| 进 Three.js、HTML、AE、Blender、拼贴、剪辑或导出交付 | [工程制作与交付](./工程制作与交付/README.md) | 选对应工具卡，核对能否重开、编辑和输出。 |

## 小事 vs 复杂项目：输入、步骤与交付

| 任务体量 | 你给什么输入 | 怎么走 | 停在哪与交什么 |
| --- | --- | --- | --- |
| **小任务 / 局部修改**（改字、调曲线、加控件、查素材、只写提示词） | 现有工程版本或单段文案 + 具体改动点 / 不动项 | 直达下方对应单卡，**不重跑导演或全流程** | 交工作副本、提示词或定位链接即停。正式更新另按根入口的交付条款 |
| **复杂新镜头 / 全片制作** | 适用稿件、已有创作意图、目标与参考 | 先读[新镜头完整制作流程](./.agents/skills/creator-director/references/新镜头完整制作流程.md)，按阶段推进并过停点 | 按约选择简版分镜、关键图、实渲静帧或可编辑预演，按交付物做[审片验收](./.agents/skills/creator-director/references/审片与验收.md) |

## 常用直达

- [剪辑口播与成片交接](./.agents/skills/creator-production-tools/references/剪辑口播与成片交接.md)
- [差点控件快速接入](./.agents/skills/creator-director/references/差点控件快速接入.md)（完整多选、快捷键与复用细则见[模板复用与差点控件](./.agents/skills/creator-director/references/模板复用与差点控件.md)）
- [差点动画：可编辑时间轴、稀疏关键帧和段间曲线](./.agents/skills/creator-production-tools/references/动画时间轴与关键帧.md)
- [导出质量与四档规格](./.agents/skills/creator-production-tools/references/录制与正式导出.md)
- [Three.js：离线 HTML、录制入口、抗锯齿和景深](./.agents/skills/creator-production-tools/references/ThreeJS与HTML工程.md)
- [视觉技法与物理材质参考（T01–T12，按需反查）](./.agents/skills/creator-visual-style/references/视觉技法与物理材质参考.md)

## 中文调用对照

<!-- task-routes:start -->
| 想做什么 | 先看 |
| --- | --- |
| 用现有模板只换标题、文字、数据或素材 | [模板换料短路径](./.agents/skills/creator-director/references/局部修改与效果融合.md) |
| 只改标题、参数、位置或已有一处 | [局部修改](./.agents/skills/creator-director/references/局部修改与效果融合.md) |
| 融合两个效果、从 B 抽功能到 A | [效果融合](./.agents/skills/creator-director/references/局部修改与效果融合.md) |
| 差点导演／只写导演提示词／规划 AI 动效流程 | [导演任务卡（只交方案或提示词）](./.agents/skills/creator-director/references/导演任务卡与动效流程.md) |
| 整理协作稿／镜号与剪点／分镜衔接／跳切虚焦／失焦时跳切 | [分镜与镜头衔接](./.agents/skills/creator-director/references/分镜与镜头衔接.md) |
| 续做多镜／换人交接／交接草稿 | [项目续做与交接](./.agents/skills/creator-director/references/项目续做与交接.md) |
| 差点复刻／按参考还原画面、场景或运镜 | [高保真复刻与模板化](./.agents/skills/creator-director/references/高保真复刻与模板化.md) |
| 做成模板／提炼成模板／整理成以后可复用的母版／差点模板化 | [风格母版提炼](./.agents/skills/creator-director/references/风格母版提炼与复用.md) |
| 按这个模板风格做新镜头／同风格重新建模、构图或设计镜头 | [同风格再创作](./.agents/skills/creator-director/references/风格母版提炼与复用.md) |
| 把旧作品统一成这套风格／用目标风格母版统一另一份作品 | [旧作风格统一](./.agents/skills/creator-director/references/风格母版提炼与复用.md) |
| 差点控件／点选、滑块、多选 | [差点控件快速接入](./.agents/skills/creator-director/references/差点控件快速接入.md) |
| 构图不好看／画面诊断／横转竖重排 | [构图与画面诊断](./.agents/skills/creator-director/references/构图与画面诊断.md) |
| 审片／验收／返修复盘／验证改动原因 | [审片与验收](./.agents/skills/creator-director/references/审片与验收.md) |
| 差点风格／找视觉语言 | [视觉风格](./.agents/skills/creator-visual-style/模块入口.md) |
| 点名旧风格 000–017 或 A00 | [旧风格编号速查](./.agents/skills/creator-visual-style/references/旧风格编号速查.md) |
| 差点硬件解构／ROG 工业实验室 | [精密工业与性能可视化](./.agents/skills/creator-visual-style/references/精密工业与性能可视化.md) |
| 视觉技法／物理材质／柔性玻璃／空间动效反查 | [视觉技法与物理材质参考（T01–T12）](./.agents/skills/creator-visual-style/references/视觉技法与物理材质参考.md) |
| 差点封面 | [封面底图](./.agents/skills/creator-specialized-craft/references/封面底图.md) |
| 差点图表／样本或分母变化／缺失数据 | [图表与数据口径](./.agents/skills/creator-specialized-craft/references/图表与数据口径.md) |
| 差点标注／证据翻译 | [证据标注与翻译](./.agents/skills/creator-specialized-craft/references/证据标注与翻译.md) |
| 包装／转场 | [包装与转场](./.agents/skills/creator-specialized-craft/references/包装与转场.md) |
| 差点素材／截发布会视频 | [素材检索与视频截段](./.agents/skills/creator-assets-and-ai-gen/references/素材检索与视频截段.md) |
| 开源图标／组件／3D 与材质资产库 | [开源素材与组件选择](./.agents/skills/creator-assets-and-ai-gen/references/开源素材与组件选择.md) |
| 差点片段／生成可剪辑的视频片段 | [视频锚点（读第二区）](./.agents/skills/creator-assets-and-ai-gen/references/独立素材生成与视频锚点.md) |
| 差点元素／生成后期要用的独立素材 | [独立元素（读第一区）](./.agents/skills/creator-assets-and-ai-gen/references/独立素材生成与视频锚点.md) |
| 差点动效／制作一个新镜头 | [新镜头制作（按当前阶段推进）](./.agents/skills/creator-director/references/新镜头完整制作流程.md) |
| 曲线、关键帧／动作卡顿／时间戳异常 | [动画时间轴与关键帧](./.agents/skills/creator-production-tools/references/动画时间轴与关键帧.md) |
| 工程制作／制作方式待选 | [工程制作与交付](./.agents/skills/creator-production-tools/模块入口.md) |
| 差点 Three.js／HTML 动效工程 | [Three.js 与 HTML 工程](./.agents/skills/creator-production-tools/references/ThreeJS与HTML工程.md) |
| 差点 Blender／三维工程 | [Blender 工程制作](./.agents/skills/creator-production-tools/references/Blender工程制作.md) |
| 差点 AE／AE 工程 | [AE工程制作](./.agents/skills/creator-production-tools/references/AE工程制作.md) |
| 纸片拼贴／Collage／PNG 分层 | [纸片拼贴与分层](./.agents/skills/creator-production-tools/references/纸片拼贴与分层.md) |
| 跨工具交接／Blender 导 AE／本地软件 MCP 桥接 | [跨工具交接](./.agents/skills/creator-production-tools/references/跨工具交接.md) |
| 剪辑／对口播／字幕样式与成片交接／已有代理或调色 | [剪辑口播与成片交接](./.agents/skills/creator-production-tools/references/剪辑口播与成片交接.md) |
| PR 同名序列／核对写入目标 | [PR 工程与序列定位](./.agents/skills/creator-production-tools/references/剪辑口播与成片交接.md#pr-工程与序列定位) |
| 透明动效避字幕／竖屏文字区辉光或拖尾 | [透明动效与字幕避让（所有画幅）](./.agents/skills/creator-production-tools/references/剪辑口播与成片交接.md#透明动效与字幕避让所有画幅) |
| 无声／轨道静音／限幅重复 | [静音、响度与声道排查](./.agents/skills/creator-production-tools/references/剪辑口播与成片交接.md#静音响度与声道排查) |
| 录制／正式导出规格／导出后快检／透明 MOV 断层 | [录制与正式导出](./.agents/skills/creator-production-tools/references/录制与正式导出.md) |
| 科幻 HUD／界面机制／游戏化科普 | [界面与游戏化科普](./.agents/skills/creator-visual-style/references/界面与游戏化科普.md) |
| 实际提交生图／生视频、重试、回填分镜 | [生成任务提交边界](./.agents/skills/creator-assets-and-ai-gen/references/生成任务提交边界.md) |
| 查差点后期资产库／已有母版与案例 | [素材检索与视频截段（先按共通规则查资产库）](./.agents/skills/creator-assets-and-ai-gen/references/素材检索与视频截段.md) |
<!-- task-routes:end -->

实际执行由 Agent 按入口发起核版，单纯打开文件不会拦截。核版失败保留本地并说明阶段。仅检查用 --check，同一任务已查版本后补读用 --local 加专项名，不联网。Windows 从目录外调用。只用本机真实目录，先核父级和共享映射，不能把多个入口重复替换。换版备份在扫描目录外的 .chadian-video-backups，保留供本人核对后手动处理。系统生成的普通 .DS_Store 和 Thumbs.db 不计手改，其他未知内容、链接和硬链接保留待核。对没有内置检查的旧版，先备份并迁入一次完整目录。
无 gh 时用系统 curl 通过 HTTPS 读取 GitHub 的公开版本信息，沿用其代理设置。官方接口无法连接或限流时再试原仓库的原始文件地址。版本内容异常就停止。更新仍需 Git。源码仅在正确仓库的干净 main 分支快进，SSH 来源也通过固定 HTTPS 地址校对。

从仓库直接使用时，新文件在系统临时目录校验。初次从旧检查程序迁移，请先核对仓库来源与本机改动，在干净的 main 上执行 git pull --ff-only。遇到上次失败遗留的 .chadian-video-backups 时先辨认并保留现场，勿强制覆盖。已正确安装的独立副本不需要此步骤。
