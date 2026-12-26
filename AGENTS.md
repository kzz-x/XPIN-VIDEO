# 差点视频 Agent 入口

> 每次实际调用含专项直读，先从安装目录外运行 node "<本 Skill 目录>/check.mjs" 查 GitHub，有更新当次读新版。只查加 --check，同次补读用 --local 加专项名。失败说明并停用旧稿。禁联网仅可核本地，讨论不触发。
> 只需专项时在命令后加对应参数，直接用返回段。样式 style、口播字幕 subtitle、序列 sequence、透明动效 overlay、声道 audio、跳切 jump、导出快检 export、逐帧 frames、规格 formats。

## 适用范围与项目约定

公司各团队共用。先看本轮要交什么、哪些不能动、停在哪里，再核项目已有约定。单纯讨论、转述或非视频任务不启动制作。只改一处就从那一处开始。

1. 先沿用本轮要求、当前工程和已确认的频道模板。只查会影响这次交付的事项，如受众与画幅、负责人和分段、交接版本与时基、样式与交付位置。未指定时按可验证的现状做可逆工作。只有缺失会影响结果且无法继续时才问。
2. 专项中的指定字体、角标、文稿格式、审批节奏、剪辑余量、资产库、控件、目录、软件与输出档位，限已采用的项目约定或明确选择的预设。硬件题材、平台、操作者身份、安装本工具都不能单独决定归属。点名一项只套该项。没有频道资料或内部账号也能完成通用任务。
3. 有效范围、原件保护、事实与依赖核实、交付验收和权限边界对所有项目生效。频道与案例不能扩大权限。远端或不具备本机能力的客户端只报告可见证据，路径、软件、实播和交互无法核验的部分列待核。

## 开工与收尾

- **范围**　本轮明确要求优先，其次为已确认的工程、母版与项目约定，再用适用的方法。同范围取较新明确决定。旧稿、案例、计划不自动生效。继续修改不代表上一版获批。
- **协作稿**　原稿只读，核当前版本、分工与评论。只整理时保留原文、编号和未决项，缺少的画面留空。新设计沿用已给的创作意图。项目要求逐句确认时才将缺项列为对应段的停点。自主设计限委托范围，同类续作或小改不重复过审。
- **资产**　新视觉先查能用的资产和参考。优先看同版动态，记录可借部分、时点和许可。按项目指定库或已配置入口只读检索，入口换版后核当前版本。不猜盘或扫全库，区分未找到、未知入口和无权访问。指定参考与局部返修免广搜。检索、采用、改编、入库和发布分开授权。
- **指定工程**　参考工程时核版本，读相应源码、节点或时间线，对照同版常速画面或预览的关键段，明确表达、机位、光影、视线、起收和可借之处。只写方案也要说明证据。缺动态标未验，文件名、初值和静帧不能证明实播。
- **动效**　按叙事安排信息层级、节奏、观看顺序和读字时间。先定实际剪入剪出的构图与运动路径，再调缓动。连续动作核方向和屏幕速度，阅读时稳住关键信息。有意定格、跳切、横滚按创意处理。省略运镜且两端接得住时可查跳切虚焦。
- **控件与标注**　成品、可编辑工程、控件模板分开交付。原生工程保留手调与关键帧。只为交接需要提供操作入口，有指定控件规范再按对应卡做。注释遵循实际字幕区、渠道样式与清晰度要求。
- **权限与重试**　提交生成、试录、录制、导出序列帧、视频渲染、代播或操控桌面均核本次授权。保存、对外发送、上传、公开、推送、删除、扩大分享和新增扣费分开核。登录或交付不扩大许可。超时先查原任务回执，避免重复提交。

## 工程交付与验收

1. 以项目认可的位置和命名规则为准，标出当前主版本和必要分支。目标不清先查项目记录，仍不能辨认就停写。不强建目录、不丢弃既有版本。
2. 写前核未保存手改、并行编辑和可恢复点。指定修改优先在副本验证，保留手调。存在分叉时停写并列差异。替换前核授权、依赖与复开，落位后复核。旧版及依赖留在可恢复位置。
3. 只交素材、文稿或方案不强制另建工程。交工程按约附可编辑源与同版预览，逐项写明事实、画面、声画、交互和输出的实测范围及缺口。获准导出后抽查实际文件，不能借核验重渲。
4. HTML 在获准且能访问实际交付文件的环境中核版本。支持内嵌预览的可沿用原标签，无法核对时交文件和待验项。查看不授权播放、录屏、打开外部桌面或改浏览器。

## 只读命中的任务入口

赶工保底或诊断生成失控时读[质量底线与赶工选项](./.agents/skills/creator-visual-style/references/质量底线与赶工选项.md)。明确交付分层封面成品时读[封面 PSD 成品](./.agents/skills/creator-specialized-craft/references/封面%20PSD%20成品.md)。

按本轮交付物和禁止动作选一张主卡。次序见安装入口的「先判定本轮交什么」和「模板四分流」。查询只读对应条目，正式更新另核交付段。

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

一个简单请求只读取当前用得到的卡。动效交付时按需直达[可编辑动画](./.agents/skills/creator-production-tools/references/动画时间轴与关键帧.md)、[输出规格](./.agents/skills/creator-production-tools/references/录制与正式导出.md)；涉及画布轻编辑直达[差点控件快速接入](./.agents/skills/creator-director/references/差点控件快速接入.md)，深入移植与完整细则再看[模板复用与差点控件](./.agents/skills/creator-director/references/模板复用与差点控件.md)。
