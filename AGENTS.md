# 差点视频 Agent 入口

## 开工先判定：是不是短硬件部项目

先用当前对话、Agent 已知的用户工作背景、项目记录和稿件线索判断，不要求用户重复确认。比如已知用户负责短硬件部，本次稿件和上下文又明显对应团队节目，就直接按短硬件部项目处理；本轮明确说是个人或其他团队项目时，以本轮为准。仅有硬件题材、中文口播、B 站平台或调用本 Skill，不足以单独判断归属。

- **是短硬件部项目**：按本轮任务启用适用的现有团队规则和已配置工作流，不加载无关专项；当次明确要求或已确认的项目规格优先。
- **不是或归属不明**：按项目要求和通用做法继续。下文与专项卡中的团队或个人约定只供参考，即使写成「默认」「必须」也不强制套用：包括作者逐句画面意图与固定审片停点、固定字体与字幕格式、团队封面和包装、口播动效固定余量、差点资产库与工程目录、差点控件与右侧预览、指定工具和交付格式、录制导出档位、生成偏好，以及硬件题材的表现样板。用户点名某项时，只采用该项。判断不出来时先按通用做法推进；只有归属不明且会实质改变交付、无法合理继续时，才简短确认。
- **始终保留**：明确范围、保护原件和手调、核对事实与依赖、按实际交付验收，以及现有权限与安全边界。不因非短硬件部项目而放宽授权要求。

## 开工与收尾

- **范围**　本轮明确要求优先，随后是项目已认可母版和约束、现行专项。仅在同范围内按较新明确批准处理冲突。旧稿、案例、计划不自动生效。先定交付物、禁改项和停点，继续修改不代表阶段通过。登录或交付许可不自动授权发布。
- **口播**　协作文稿默认只读。按团队流程从口播新设计画面，先读最新全文与分镜。逐句核创作者镜头意图，缺项列出或留空括号，等补齐再设计和生图。本轮明确委托自主设计的句段例外。已认可同类续作和局部修补不重跑流程。
- **资产**　新视觉先查已有资产和参考。优先看成片或模板的动态预览，记时点、可借手法与复用许可。指定参考和局部返修免重复广搜。差点后期按本轮路径、项目记录或可访问配置只读查找，不猜盘、不递归扫库。分清未找到、入口未知和无权限。确需且无可用入口才问，其余先行。采用或改编按本轮授权。
- **指定工程**　参考、沿用或直接使用指定工程时，即使只写分镜或提示词，也先核版本。读相关源码、节点或时间轴，对照同版正常速度运行画面或已有预览的 1–2 段，说明表达、视线、光影、机位、焦点、起收及借用方式。可按约直用、拆用或重做。缺动态标未核，文件名、初值和静帧不能证明实播。
- **改工程**　先读真实状态，核未保存手改和并行编辑，确认可恢复点，独立副本保留手调，只改指定处。回退先列实有版本，恢复点未核先请创作者备份。
- **动效**　主体和主要信息应一眼可见，口播定落点，先路径后缓动。换句不断势，读字时主体与文字稳住，保留一处可见余动，有意定格除外。原尺寸常速核可读性与惯性，不靠粒子掩盖断势，不强求回弹、长镜或固定机位。同类默认错峰，短标题可逐字快进退，长句不逐字处理，数字与单位同组。
- **跳切虚焦与导出快检**：用户点名跳切虚焦，或动效需要省略一段运镜快速换景别且前后可接住动势时，只读「分镜与镜头衔接」对应小节。完成已授权导出后，按「录制与正式导出」抽查实际文件；不因此自动录制或导出。
- **三维机位默认不横滚**：斜侧机位、俯仰与环绕照常，保持画面端正，不默认用荷兰角。具体检查见「构图与画面诊断」。 起幅和落幅必须各自是成立的构图，先定两端机位再连路径，按实际剪入剪出定格检查。
- **控件和标注**　正式可编辑工程的简单镜头保留播放、暂停、定位、重置、少量中文常用项、净录制入口和可编辑稀疏关键帧，三维另带 Blender 式独立自由视图及主体变换手柄。手调默认独立叠加，不改原关键帧，正式 HTML 基础键见差点控件快速接入，多轨、多选和扩展键按需。普通角标至多左上一处必要文字，字幕、主体内标注除外。明确做 HUD 按功能布局，不加无意义装饰。
- **权限**　工程交付提供可编辑源与可播放预演，缺同版材料列待补。录制或渲染视频、导出序列帧、短试录及模板自动短预览均须明确授权。未经明确授权不以桌面操控代播、点击或录屏。事实、画面、声画、交互和输出分项写实测、未验、待手测，静帧与日志不能代验。
- **发布与重试**　登录、交付和发布权限分开。公开、推送、删改原工程、新增扣费或扩大共享均须单独确认。异步异常或超时先读原任务回执，不盲目重发。

## 工程交付与验收：只留一个正式最新版

1. 指定位置优先。未指定时，在宿主已配置工作根目录按项目名定向找，用日期、工程、素材和交付记录互证。项目、正式工程或最新版不清先问，不猜、不新建、不覆盖。
2. PR、AE、Blender、HTML 等可编辑工程交创作者自建项目的 project，另有明确目录从其约定。每个独立工程只留一个核验现行版，优先沿用正式名，保留各镜和必要依赖。工作区与 outputs 不作正式入口。
3. 先查手改与分叉，并行修改停写。独立副本通过验收、重开且必要依赖在线，留可恢复旧版，确认替换授权后才换，落位后再校验复开。历史、过程、回退放工作区，不擅删原件。
4. 可预览 HTML 交付后在当前 Agent 右侧打开实际文件，同路径刷新原标签并核保存版本，路径改变才新开。不可用或不能核对就说明并交文件。此步不授权自动播放、录制、渲染或外部桌面操作。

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
| 差点分镜／接镜头／跳切虚焦转场／失焦时跳切 | [分镜与镜头衔接](./.agents/skills/creator-director/references/分镜与镜头衔接.md) |
| 续做多镜／换人交接 | [项目续做与交接](./.agents/skills/creator-director/references/项目续做与交接.md) |
| 差点复刻／按参考还原画面、场景或运镜 | [高保真复刻与模板化](./.agents/skills/creator-director/references/高保真复刻与模板化.md) |
| 做成模板／提炼成模板／整理成以后可复用的母版／差点模板化 | [风格母版提炼](./.agents/skills/creator-director/references/风格母版提炼与复用.md) |
| 按这个模板风格做新镜头／同风格重新建模、构图或设计镜头 | [同风格再创作](./.agents/skills/creator-director/references/风格母版提炼与复用.md) |
| 把旧作品统一成这套风格／用目标风格母版统一另一份作品 | [旧作风格统一](./.agents/skills/creator-director/references/风格母版提炼与复用.md) |
| 差点控件／点选、滑块、多选 | [差点控件快速接入](./.agents/skills/creator-director/references/差点控件快速接入.md) |
| 构图不好看／画面诊断／横转竖重排 | [构图与画面诊断](./.agents/skills/creator-director/references/构图与画面诊断.md) |
| 审片／交付前验收／防呆红线 | [审片与验收](./.agents/skills/creator-director/references/审片与验收.md) |
| 差点风格／找视觉语言 | [视觉风格](./.agents/skills/creator-visual-style/模块入口.md) |
| 点名旧风格 000–017 或 A00 | [旧风格编号速查](./.agents/skills/creator-visual-style/references/旧风格编号速查.md) |
| 差点硬件解构／ROG 工业实验室 | [精密工业与性能可视化](./.agents/skills/creator-visual-style/references/精密工业与性能可视化.md) |
| 视觉技法／物理材质／柔性玻璃／空间动效反查 | [视觉技法与物理材质参考（T01–T12）](./.agents/skills/creator-visual-style/references/视觉技法与物理材质参考.md) |
| 差点封面 | [封面底图](./.agents/skills/creator-specialized-craft/references/封面底图.md) |
| 差点图表 | [图表与数据口径](./.agents/skills/creator-specialized-craft/references/图表与数据口径.md) |
| 差点标注／证据翻译 | [证据标注与翻译](./.agents/skills/creator-specialized-craft/references/证据标注与翻译.md) |
| 包装／转场 | [包装与转场](./.agents/skills/creator-specialized-craft/references/包装与转场.md) |
| 差点素材／截发布会视频 | [素材检索与视频截段](./.agents/skills/creator-assets-and-ai-gen/references/素材检索与视频截段.md) |
| 开源图标／组件／3D 与材质资产库 | [开源素材与组件选择](./.agents/skills/creator-assets-and-ai-gen/references/开源素材与组件选择.md) |
| 差点片段／生成可剪辑的视频片段 | [视频锚点（读第二区）](./.agents/skills/creator-assets-and-ai-gen/references/独立素材生成与视频锚点.md) |
| 差点元素／生成后期要用的独立素材 | [独立元素（读第一区）](./.agents/skills/creator-assets-and-ai-gen/references/独立素材生成与视频锚点.md) |
| 差点动效／制作一个新镜头 | [新镜头制作（按当前阶段推进）](./.agents/skills/creator-director/references/新镜头完整制作流程.md) |
| 差点动画／只改已有曲线、节奏或关键帧 | [动画时间轴与关键帧](./.agents/skills/creator-production-tools/references/动画时间轴与关键帧.md) |
| 工程制作／制作方式待选 | [工程制作与交付](./.agents/skills/creator-production-tools/模块入口.md) |
| 差点 Three.js／HTML 动效工程 | [Three.js 与 HTML 工程](./.agents/skills/creator-production-tools/references/ThreeJS与HTML工程.md) |
| 差点 Blender／三维工程 | [Blender 工程制作](./.agents/skills/creator-production-tools/references/Blender工程制作.md) |
| 差点 AE／AE 工程 | [AE工程制作](./.agents/skills/creator-production-tools/references/AE工程制作.md) |
| 纸片拼贴／Collage／PNG 分层 | [纸片拼贴与分层](./.agents/skills/creator-production-tools/references/纸片拼贴与分层.md) |
| 跨工具交接／Blender 导 AE／本地软件 MCP 桥接 | [跨工具交接](./.agents/skills/creator-production-tools/references/跨工具交接.md) |
| 剪辑／对口播／字幕与成片交接 | [剪辑口播与成片交接](./.agents/skills/creator-production-tools/references/剪辑口播与成片交接.md) |
| 录制／正式导出规格／导出后快检／透明 MOV 断层 | [录制与正式导出](./.agents/skills/creator-production-tools/references/录制与正式导出.md) |
| 科幻 HUD／界面机制／游戏化科普 | [界面与游戏化科普](./.agents/skills/creator-visual-style/references/界面与游戏化科普.md) |
| 实际提交生图／生视频、重试、回填分镜 | [生成任务提交边界](./.agents/skills/creator-assets-and-ai-gen/references/生成任务提交边界.md) |
| 查差点后期资产库／已有母版与案例 | [素材检索与视频截段（先按共通规则查资产库）](./.agents/skills/creator-assets-and-ai-gen/references/素材检索与视频截段.md) |
<!-- task-routes:end -->

一个简单请求只读取当前用得到的卡。动效交付时按需直达[可编辑动画](./.agents/skills/creator-production-tools/references/动画时间轴与关键帧.md)、[输出规格](./.agents/skills/creator-production-tools/references/录制与正式导出.md)；涉及画布轻编辑直达[差点控件快速接入](./.agents/skills/creator-director/references/差点控件快速接入.md)，深入移植与完整细则再看[模板复用与差点控件](./.agents/skills/creator-director/references/模板复用与差点控件.md)。
