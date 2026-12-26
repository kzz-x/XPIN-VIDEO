---
name: chadian-video
description: "公司通用视频后期。按交付物选导演、分镜、剪辑、字幕、素材、模板、视觉、复刻、动效、工程、交接、审片或导出。适合视频制作与修改。非视频不启用，转述或仅咨询不制作。按用户和宿主授权使用。"
---

# 差点视频

> 每次实际调用含专项直读，先从安装目录外运行 node "<本 Skill 目录>/check.mjs" 查 GitHub，有更新当次读新版。只查加 --check，同次补读用 --local 加专项名。失败说明并停用旧稿。禁联网仅可核本地，讨论不触发。
> 只需专项时在命令后加对应参数，直接用返回段。样式 style、口播字幕 subtitle、序列 sequence、透明动效 overlay、声道 audio、跳切 jump、导出快检 export、逐帧 frames、规格 formats。

先按实际交付物、禁改项和停点选卡。执行前核[共通规则](./共通规则.md)的范围、授权、工程保护及相关段。频道和设备预设只在适用时读。每次先取一张主卡，阶段变化再补依赖，不扫描整套卡片。

## 先判定本轮交什么（按顺序，命中即停）

1. 只问、查档或找参考，读对应段即答。查库用共通资产段和检索卡，只列候选。评价“太模板化”或单纯存档不启动制作。只报名称且无上下文才问目标。
2. 只交提示词、方案、分镜或诊断，按该产物选卡即停。指定工程仍核实际实现与同版动态。口播设计先核已给意图和项目中的决策分工。
3. 剪辑、字幕、控件、生成、审片和导出直达对应卡。实际提交、重试或回填先核生成任务提交边界。
4. 只调曲线、节奏或关键帧走动画时间轴。换料、单处修补或效果融合走局部修改。重设计超出授权则停在方案。
5. 复刻先做指定部分。模板按下节分流，固定展示和 A 提炼先核镜头认可状态。现有工程专项直达宿主卡。
6. 明确制作新镜头才进新镜头流程。同类续作从未通过的适用阶段开始。

## 模板四分流

按意图识别，不要求固定口令。沿用上下文的工程与认可版本，**保留原生宿主**（AE／Blender 不转 HTML，除非明确要求）；只有来源或任务边界不清且会改变结果时才问。各任务卡只展开自己的执行细则。

| 意图 | 常见说法 | 去哪 |
| --- | --- | --- |
| 提炼当前作品完整的视觉与动效风格，交付可独立接手的母版；下一位 Agent 只拿交付文件和新需求，就能在同一风格里设计新镜头，而不只是换字换图 | 做成模板、提炼成模板、以后换内容还能用 | [A 母版提炼](./模块/creator-director/references/风格母版提炼与复用.md) |
| 拿现有模板只换文字、数据或素材 | 用这个模板换成…、把字改成… | [B 模板换料短路径](./模块/creator-director/references/局部修改与效果融合.md#模板只换内容的短路径) |
| 保持风格，允许新模型、构图或镜头 | 按这个模板风格做新镜头、同风格重新设计 | [C 同风格再创作](./模块/creator-director/references/风格母版提炼与复用.md#c同风格再创作) |
| A 为目标风格、B 为待改作品 | 把旧作品统一成这套风格 | [D 旧作风格统一](./模块/creator-director/references/风格母版提炼与复用.md#d统一已有作品的风格) |

同一套舞台与动画骨架只换主体或视觉预设的「固定展示模板」，走[高保真复刻与模板化](./模块/creator-director/references/高保真复刻与模板化.md)。

只要赶工保底或诊断生成失控，直达[质量底线与赶工选项](./模块/creator-visual-style/references/质量底线与赶工选项.md)。明确交付分层成品时读[封面 PSD 成品](./模块/creator-specialized-craft/references/封面%20PSD%20成品.md)，只要方案或底图时停在对应阶段。

## 路由表

<!-- task-routes:start -->
| 想做什么 | 先看 |
| --- | --- |
| 用现有模板只换标题、文字、数据或素材 | [模板换料短路径](./模块/creator-director/references/局部修改与效果融合.md) |
| 只改标题、参数、位置或已有一处 | [局部修改](./模块/creator-director/references/局部修改与效果融合.md) |
| 融合两个效果、从 B 抽功能到 A | [效果融合](./模块/creator-director/references/局部修改与效果融合.md) |
| 差点导演／只写导演提示词／规划 AI 动效流程 | [导演任务卡（只交方案或提示词）](./模块/creator-director/references/导演任务卡与动效流程.md) |
| 整理协作稿／镜号与剪点／分镜衔接／跳切虚焦／失焦时跳切 | [分镜与镜头衔接](./模块/creator-director/references/分镜与镜头衔接.md) |
| 续做多镜／换人交接／交接草稿 | [项目续做与交接](./模块/creator-director/references/项目续做与交接.md) |
| 差点复刻／按参考还原画面、场景或运镜 | [高保真复刻与模板化](./模块/creator-director/references/高保真复刻与模板化.md) |
| 做成模板／提炼成模板／整理成以后可复用的母版／差点模板化 | [风格母版提炼](./模块/creator-director/references/风格母版提炼与复用.md) |
| 按这个模板风格做新镜头／同风格重新建模、构图或设计镜头 | [同风格再创作](./模块/creator-director/references/风格母版提炼与复用.md) |
| 把旧作品统一成这套风格／用目标风格母版统一另一份作品 | [旧作风格统一](./模块/creator-director/references/风格母版提炼与复用.md) |
| 差点控件／点选、滑块、多选 | [差点控件快速接入](./模块/creator-director/references/差点控件快速接入.md) |
| 构图不好看／画面诊断／横转竖重排 | [构图与画面诊断](./模块/creator-director/references/构图与画面诊断.md) |
| 审片／验收／返修复盘／验证改动原因 | [审片与验收](./模块/creator-director/references/审片与验收.md) |
| 差点风格／找视觉语言 | [视觉风格](./模块/creator-visual-style/模块入口.md) |
| 点名旧风格 000–017 或 A00 | [旧风格编号速查](./模块/creator-visual-style/references/旧风格编号速查.md) |
| 差点硬件解构／ROG 工业实验室 | [精密工业与性能可视化](./模块/creator-visual-style/references/精密工业与性能可视化.md) |
| 视觉技法／物理材质／柔性玻璃／空间动效反查 | [视觉技法与物理材质参考（T01–T12）](./模块/creator-visual-style/references/视觉技法与物理材质参考.md) |
| 差点封面 | [封面底图](./模块/creator-specialized-craft/references/封面底图.md) |
| 差点图表／样本或分母变化／缺失数据 | [图表与数据口径](./模块/creator-specialized-craft/references/图表与数据口径.md) |
| 差点标注／证据翻译 | [证据标注与翻译](./模块/creator-specialized-craft/references/证据标注与翻译.md) |
| 包装／转场 | [包装与转场](./模块/creator-specialized-craft/references/包装与转场.md) |
| 差点素材／截发布会视频 | [素材检索与视频截段](./模块/creator-assets-and-ai-gen/references/素材检索与视频截段.md) |
| 开源图标／组件／3D 与材质资产库 | [开源素材与组件选择](./模块/creator-assets-and-ai-gen/references/开源素材与组件选择.md) |
| 差点片段／生成可剪辑的视频片段 | [视频锚点（读第二区）](./模块/creator-assets-and-ai-gen/references/独立素材生成与视频锚点.md) |
| 差点元素／生成后期要用的独立素材 | [独立元素（读第一区）](./模块/creator-assets-and-ai-gen/references/独立素材生成与视频锚点.md) |
| 差点动效／制作一个新镜头 | [新镜头制作（按当前阶段推进）](./模块/creator-director/references/新镜头完整制作流程.md) |
| 曲线、关键帧／动作卡顿／时间戳异常 | [动画时间轴与关键帧](./模块/creator-production-tools/references/动画时间轴与关键帧.md) |
| 工程制作／制作方式待选 | [工程制作与交付](./模块/creator-production-tools/模块入口.md) |
| 差点 Three.js／HTML 动效工程 | [Three.js 与 HTML 工程](./模块/creator-production-tools/references/ThreeJS与HTML工程.md) |
| 差点 Blender／三维工程 | [Blender 工程制作](./模块/creator-production-tools/references/Blender工程制作.md) |
| 差点 AE／AE 工程 | [AE工程制作](./模块/creator-production-tools/references/AE工程制作.md) |
| 纸片拼贴／Collage／PNG 分层 | [纸片拼贴与分层](./模块/creator-production-tools/references/纸片拼贴与分层.md) |
| 跨工具交接／Blender 导 AE／本地软件 MCP 桥接 | [跨工具交接](./模块/creator-production-tools/references/跨工具交接.md) |
| 剪辑／对口播／字幕样式与成片交接／已有代理或调色 | [剪辑口播与成片交接](./模块/creator-production-tools/references/剪辑口播与成片交接.md) |
| PR 同名序列／核对写入目标 | [PR 工程与序列定位](./模块/creator-production-tools/references/剪辑口播与成片交接.md#pr-工程与序列定位) |
| 透明动效避字幕／竖屏文字区辉光或拖尾 | [透明动效与字幕避让（所有画幅）](./模块/creator-production-tools/references/剪辑口播与成片交接.md#透明动效与字幕避让所有画幅) |
| 无声／轨道静音／限幅重复 | [静音、响度与声道排查](./模块/creator-production-tools/references/剪辑口播与成片交接.md#静音响度与声道排查) |
| 录制／正式导出规格／导出后快检／透明 MOV 断层 | [录制与正式导出](./模块/creator-production-tools/references/录制与正式导出.md) |
| 科幻 HUD／界面机制／游戏化科普 | [界面与游戏化科普](./模块/creator-visual-style/references/界面与游戏化科普.md) |
| 实际提交生图／生视频、重试、回填分镜 | [生成任务提交边界](./模块/creator-assets-and-ai-gen/references/生成任务提交边界.md) |
| 查差点后期资产库／已有母版与案例 | [素材检索与视频截段（先按共通规则查资产库）](./模块/creator-assets-and-ai-gen/references/素材检索与视频截段.md) |
<!-- task-routes:end -->

不确定命中哪张单卡时，按五大模块浏览：[导演与分镜](./模块/creator-director/模块入口.md) · [视觉风格](./模块/creator-visual-style/模块入口.md) · [专项画面技法](./模块/creator-specialized-craft/模块入口.md) · [素材检索与 AI 生成](./模块/creator-assets-and-ai-gen/模块入口.md) · [工程制作与交付](./模块/creator-production-tools/模块入口.md)。
