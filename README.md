# 差点视频 AI 工作流手册

> 2026-12-03 · 中文发布版。

## 先选你现在要做什么

| 任务 | 去哪里 | 先做什么 |
| --- | --- | --- |
| 写导演提示词、排分镜、接镜头 | [导演与分镜](.agents/skills/creator-director/SKILL.md) | 先看文稿和作者镜头标注，再定画面；旧镜局部返修走轻量路径。 |
| 定视觉方向、查参考风格 | [视觉风格](.agents/skills/creator-visual-style/SKILL.md) | 按内容选视觉语言；认可母版优先，不把案例当全局默认。 |
| 做新闻标注、图表、封面或转场 | [专项画面技法](.agents/skills/creator-specialized-craft/SKILL.md) | 选专项卡，不把它们全加到每个镜头。 |
| 找真实素材、截长视频、生成可控片段 | [素材检索与 AI 生成](.agents/skills/creator-assets-and-ai-gen/SKILL.md) | 事实、视觉参考和待入工程素材分开。 |
| 进 Three.js、HTML、AE、Blender 或做拼贴交付 | [工程制作与交付](.agents/skills/creator-production-tools/SKILL.md) | 选对应工具卡，核对能否重开、编辑和输出。 |

## 常用直达

- [剪辑口播与成片交接](./.agents/skills/creator-production-tools/references/剪辑口播与成片交接.md)

- [差点控件：画布轻编辑、Blender 式视图和 0 键](./.agents/skills/creator-director/references/模板复用与差点控件.md)
- [差点动画：可编辑时间轴、稀疏关键帧和段间曲线](./.agents/skills/creator-production-tools/references/动画时间轴与关键帧.md)
- [导出质量与四档规格](./.agents/skills/creator-production-tools/references/录制与正式导出.md)
- [Three.js：离线 HTML、录制入口、抗锯齿和景深](./.agents/skills/creator-production-tools/references/ThreeJS与HTML工程.md)
- [旧版视觉技巧库（历史案例，只在需要时查）](https://github.com/kzz-x/XPIN-VIDEO/blob/cb202e701a3240eb08e0767d2de8de38aec87a52/VISUAL-TECHNIQUES.md)

## 怎么用和怎么更新

人先看本页；Agent 从 [AGENTS.md](./AGENTS.md) 只读命中的 Skill 和卡片。仓库里的目录是组织结构，不承诺每种 Agent 都会自动识别；没有自动发现时，明确让它读取入口和对应卡片。若宿主支持安装 Skill，按该宿主当前项目的目录约定接入。

每条规则只维护在一个地方：全局工作边界改 AGENTS，专项操作改对应卡片，README 只维护导航。案例和计划不自动升格为规则。按 [维护规则](./维护与发布.md) 提交差异，历史用 Git 查，不把旧版本拷回日常导航。
