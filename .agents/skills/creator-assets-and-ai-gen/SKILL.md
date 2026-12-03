---
name: creator-assets-and-ai-gen
description: >-
  Use this skill when sourcing video/image/3D/icon assets, fact-checking real products
  or claims, clipping online video segments precisely with local CLI tools, generating
  tileable element grids for compositing, producing controllable AI video clips via
  keyframe anchoring, or dispatching open-source UI/chart/animation/3D design libraries.
---

# 素材检索、事实核查、独立元素与 AI 片段

本技能覆盖从「文稿拆需求 → 找真素材与事实核查 → 本机精准截段 → 独立元素平铺 → 可控 AI 片段 → 调度开源设计资产」的完整资产供给链路。

---

## 一、五条资产供给铁律

1. **三类资料严格分离（绝不混表）**：
   - **事实信源**：支撑参数、事件、时间线与引用的权威出处（官网规格页、发布会原文、公告、论文、权威媒体）。
   - **视觉参考**：用来借鉴构图、材质、光影、节奏的案例（**视觉参考绝不证明科学或商业事实**）。
   - **剪辑与工程候选素材**：待导入剪辑或工程的视频片段、产品图、3D 模型与图标（**有下载链接绝不等于已获商用授权**）。
2. **候选最大化 + 两段式版权管理**：
   - 在检索、内部制作和试样阶段，尽可能全平台搜罗高质量候选，**不要为每一条素材停下来逐件问版权**；每条资产保留可追溯的来源 URL、用途说明与风险/许可标记。
   - 公开视频发布或正式资产库入库前，由团队或创作者人工完成版权与授权终审；本规则不替代明确访问限制，也不授权向未经批准的外部服务上传或公开发布。
3. **真实对象与泛品类分流**：
   - **具体型号/真实品牌/历史人物/界面**：必须核查真实外观、接口、按键、摄像头排布、Logo 与系统界面，绝不用 AI 瞎编或拿近似假模型冒充；确实缺失某角度时按「缺角度补全法」处理，不准就明标「概念占位」。
   - **无品牌泛品类/通用原理**：守住最小正确物理与结构关系，明确标注「原理示意」。
4. **受众语境与地理合规**：
   - 涉及天气、地图、行政区划、日期单位与法规/产品命名时，必须核实目标发布地区语境下的权威表述与标准地图边界，不盲信二手图或过时数据。
5. **生图/生视频前置审批与诚实降级**：
   - 调用任何会扣费或耗时生成的平台前，**必须先由创作者确认完整提示词、平台/模型、比例、清晰度、时长、数量与参考图**；改参数、重跑或换平台均须重审。
   - 当前会话没有生图/下载能力时，诚实降级交付可直接复制执行的提示词包、参数建议或定位链接，绝不假称已生成或已下载。

---

## 二、按需读取参考卡（只读当前步骤需要的单卡）

| 当前需求 | 读取参考卡 |
|---|---|
| 按文稿分路由搜素材、找数码产品官图/宣传片/App 图标/3D 模型、补缺失角度、本机命令行精准截段 | [sourcing-channels-and-clipping.md](./references/sourcing-channels-and-clipping.md) |
| 生成 14 类独立抠图元件（四宫格/九宫格与防溢色选底）、判断 AI 片段边界、用双状态分帧法或「主帧+四关键帧法」稳控 AI 视频 | [elements-and-ai-clips.md](./references/elements-and-ai-clips.md) |
| 在 HTML/Three.js/前端动效里调度现成开源图标、动态图标、UI、动画、图表、3D 与物理库，并按当前项目风格重写 | [open-source-design-assets.md](./references/open-source-design-assets.md) |
