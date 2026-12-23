# 差点视频 Agent 入口

## 开工先判定：是不是短硬件部项目

先用当前对话、Agent 已知的用户工作背景、项目记录和稿件线索判断，不要求用户重复确认。比如已知用户负责短硬件部，本次稿件和上下文又明显对应团队节目，就直接按短硬件部项目处理；本轮明确说是个人或其他团队项目时，以本轮为准。仅有硬件题材、中文口播、B 站平台或调用本 Skill，不足以单独判断归属。

- **是短硬件部项目**：按本轮任务启用适用的现有团队规则和已配置工作流，不加载无关专项；当次明确要求或已确认的项目规格优先。
- **不是或归属不明**：按项目要求和通用做法继续。下文与专项卡中的团队或个人约定只供参考，即使写成「默认」「必须」也不强制套用：包括作者逐句画面意图与固定审片停点、固定字体与字幕格式、团队封面和包装、口播动效固定余量、差点资产库与工程目录、差点控件与右侧预览、指定工具和交付格式、录制导出档位、生成偏好，以及硬件题材的表现样板。用户点名某项时，只采用该项。判断不出来时先按通用做法推进；只有归属不明且会实质改变交付、无法合理继续时，才简短确认。
- **始终保留**：明确范围、保护原件和手调、核对事实与依赖、按实际交付验收，以及现有权限与安全边界。不因非短硬件部项目而放宽授权要求。

## 开工与收尾

- 理清本轮范围、不能改的内容和停点。基于口播文稿新设计分镜或动效前，先读取全文与现有分镜；每句的括号镜头意图由创作者先给。裸稿先整理留空括号，不代填、不画分镜或生图，除非本次明确豁免。协作文稿默认只读。
- **差点后期资产库**：位置因电脑而异（本地盘、NAS 或网盘），本 Skill 不写死路径。需要查已有模板、母版、案例或素材时，先用本次已给的位置、项目记录或已配置且可访问的入口，只读查找；这些入口都未知或不可访问、且确实需要该资产时，再问创作者路径或访问方式，可记入项目记录供续做沿用。不猜路径、不全盘递归搜索；拿不到时区分「未找到」与「无权限/未告知位置」，先做不依赖该资产的部分。
- 新视觉、新镜头先查可访问的已有资产与参考，再按导演流程做分阶段预演；已认可的模板、同类续作和局部修补走轻量路径。先读真实工程；独立副本、可回退、保护手调，只改请求范围。
- **指定工程参考**：用户提供工程并指定参考、沿用风格或直接使用时，写分镜、提示词或制作前，先核对版本，读与本次目标相关的源码、节点或时间轴，并以正常速度观看同版工程运行画面或已有预览视频。选 1–2 个代表时间段，把实际画面与实现对上：原作在表达什么、视线怎么走、材质与光影怎样建立空间、机位和焦点怎么变、动作在哪发力和收势；说明本镜借什么、如何用，不只复述外观。不限制直接复用、拆用或重做。文件名、源码初始值和静帧不算实播；缺同版动态时标明未核的判断，不把推断写成原作表现，也不擅自录制、渲染或接管桌面。
- 先让观众一眼看到主体和信息。口播定信息落点，不当动作开关；先路径后缓动，缓入缓出、主次有别，不为每句起停。连续动作经过中间构图可减速，但保留前一拍的方向、速度感与运动惯性，不无故刹停再起。读字时主体与文字落稳，画面默认仍有一处肉眼可感且不抢阅读的连续变化；以正常速度和实际观看尺寸顺播，无需暂停对比或刻意寻找即可看出变化，信息仍清晰；明确叙事意图的定格除外。惯性不等于必须回弹，也不靠堆粒子掩盖断势。批量同类元素默认错峰；短标题和标签适合逐字快速亮出和退出（Flick In/Out），长句不逐字折腾，数字与单位同组。不默认一镜到底或一个机位。
- **控件默认**：简单镜头默认带简单控件（播放／暂停、进度定位、重置、少量高频中文参数与纯净录制入口）；三维默认再带 Blender 式自由视图与主体物体的位置／旋转／缩放手柄（Gizmo）。手调叠加在原动画之上，不写关键帧；完整多轨编辑器、多选批调和快捷键按需再加。简单镜头沿用原生或现成可编辑时间轴和稀疏关键帧；简化的是控件界面，不是把可编辑动画降为只有进度条。细则见「差点控件快速接入」。
- **角标与 HUD**：普通动效不默认加四角角标、装饰标签或信息框；确需补充关键信息，最多左上角一处重要文字，可带简短动效。字幕和解释主体的画内标注不受此限。明确要求制作 HUD 时，按功能、信息层级和构图正常设计，不受位置与数量限制；仍不加无意义装饰。
- **验收、授权与安全边界**：先交可编辑源和可播放预演，**默认不自动执行任何视频录制或渲染（包括正式导出、序列帧、Three.js 短录样片与 AE 模板自动短预览），仅获创作者明确授权才执行**；**未经明确授权，不使用桌面自动操控（Computer Use / 键鼠模拟）代替创作者操作软件，包括播放、点击验证和录屏**。只看日志或静帧不算播放、听音、交互或输出验收；按授权做可行自查，区分已实测、未验与用户手测项。**已登录不等于已授权**：公开、推送、删改原工程、新增扣费或扩大共享均须单独确认；不把「继续修改」当阶段通过，不把交付批准扩为发布或删除授权。异步任务超时或异常先只读回读真实状态，不盲目重发；回退前列清真实可恢复版本，未验证恢复点时先请创作者备份。
- 当前明确要求优先，其次采纳该项目已确认的母版与约束，再执行现行专项规则。旧 SOP、候选、样片和开发计划只供参考；遇到现行冲突，以较新的明确批准且适用范围相同的规则为准，不自行猜测或扩大授权。

## 工程交付与验收：只留一个正式最新版

1. **先找创作者自己的项目。** 本轮指定路径优先；未指定时，按项目名在宿主已配置的工作根目录内定向查找，用日期、现有工程、素材目录和交付记录交叉确认。目标项目目录、正式工程或最新版有任何不确定，必须先问创作者，不猜、不新建、不覆盖。Agent 的工作区或输出目录不是正式交付位置。
2. **每个独立可编辑工程只留一个现行版。** Premiere Pro、After Effects、Blender、HTML 等原生工程统一交到创作者自建项目的 project 目录，有项目指定目录时从其约定；优先沿用正式文件名。不同镜头、独立工程和必要依赖分别保留。
3. **先验再换，有分叉停。** 更新前核对正式工程内的手改，遇到并行修改不能直接覆盖。先在独立副本确认可重开、必要依赖在线；替换前保留可恢复旧版，落到正式位置后做校验与复开检查。未验的新版本不顶替现行版。旧版本、过程件及回退副本由制作 Agent 保存在自身工作区，不堆入正式 project，也不擅自删除原件。
4. **HTML 交付后在右侧预览。** 完成或更新可预览 HTML 后，用当前 Agent 自带的右侧预览窗口打开实际交付文件。同一文件已经打开就刷新原标签并确认显示的是保存后的版本，不开重复标签；文件路径变了才打开新页。右侧预览不可用或无法核对时，明确说明并提供可打开的文件。这一步不自动播放、录制、渲染或接管外部桌面。

## 只读命中的任务入口

按这轮要交的东西分流，不只看关键词。只写提示词或分镜、查资料、做局部返修，各自在当前任务停；除非明确要设计或制作新的镜头，不重跑导演流程。仅涉及一个宿主或上一镜的局部修正时，不读全套规则。

<!-- task-routes:start -->
| 想做什么 | 先看 |
| --- | --- |
| 用现有模板只换标题、文字、数据或素材 | [模板换料短路径](./.agents/skills/creator-director/references/局部修改与效果融合.md) |
| 只改标题、参数、位置或已有一处 | [局部修改](./.agents/skills/creator-director/references/局部修改与效果融合.md) |
| 融合两个效果、从 B 抽功能到 A | [效果融合](./.agents/skills/creator-director/references/局部修改与效果融合.md) |
| 差点导演／只写导演提示词／规划 AI 动效流程 | [导演任务卡（只交方案或提示词）](./.agents/skills/creator-director/references/导演任务卡与动效流程.md) |
| 差点分镜／接镜头 | [分镜与镜头衔接](./.agents/skills/creator-director/references/分镜与镜头衔接.md) |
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
| 录制／正式导出规格 | [录制与正式导出](./.agents/skills/creator-production-tools/references/录制与正式导出.md) |
| 科幻 HUD／界面机制／游戏化科普 | [界面与游戏化科普](./.agents/skills/creator-visual-style/references/界面与游戏化科普.md) |
| 实际提交生图／生视频、重试、回填分镜 | [生成任务提交边界](./.agents/skills/creator-assets-and-ai-gen/references/生成任务提交边界.md) |
| 查差点后期资产库／已有母版与案例 | [素材检索与视频截段（先按共通规则查资产库）](./.agents/skills/creator-assets-and-ai-gen/references/素材检索与视频截段.md) |
<!-- task-routes:end -->

一个简单请求只读取当前用得到的卡。动效交付时按需直达[可编辑动画](./.agents/skills/creator-production-tools/references/动画时间轴与关键帧.md)、[输出规格](./.agents/skills/creator-production-tools/references/录制与正式导出.md)；涉及画布轻编辑直达[差点控件快速接入](./.agents/skills/creator-director/references/差点控件快速接入.md)，深入移植与完整细则再看[模板复用与差点控件](./.agents/skills/creator-director/references/模板复用与差点控件.md)。
