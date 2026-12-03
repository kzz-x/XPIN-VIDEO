# 工具链 2｜After Effects 轻量工程避坑卡

> **前置纪律**：禁止自动加载冗长过时的巨型外部 AE 规范包（实测会大幅推高开销并拖慢速度）；本卡仅在真正读写 AE 工程或审查 ExtendScript 脚本时按需查阅。

---

## 一、运行环境与桥接（MCP）接口避坑

1. **环境基线**：跨平台适配 macOS / Windows 及非英文界面（如中文版 AE），实际宿主版本一律以 `app.version` 回读为准。
2. **桥接连通防坑**（若通过本地 After Effects MCP 桥接操作，端口以本机实际配置为准，常见默认端口如 `7799`）：
   - 建议先启动 AE 并经活体检查（如 `check_setup`）确认畅通后再开其他 Adobe 宿主，防插件端口竞争。
   - `check_setup` 绿灯 **≠** ExtendScript 一定畅通；若反复出现 `Bad JSON from ExtendScript`，**立刻停止重试写入**，先检查 AE 弹窗或界面阻塞状态，绝不误判为「工程为空」。
   - `create_comp` 的 `bgColor` 必须传**数值数组**（如 `[0, 0, 0]`），传字符串数组会报类型错。
   - `saveFrameToPng` 可能瞬间返回文件不存在而磁盘仍在异步写入，需做延迟存在性与非空复核。
   - `run_jsx` 写入成功时可能返回 `null`，**绝不因返回 null 就盲目重跑**；失败脚本也可能已经部分写入，必须先读当前状态或 diff 再打局部补丁。
   - 工具级 `diff` 通常**不包含**属性值、表达式、效果参数、遮罩与形状细节，关键修改必须定向回读验证。
   - 现有工程里**不要为了图省事新建无关合成**；活动 AE 工程保存路径可能不同于当前工作区，交接前务必核实目标文件真实落盘且大小非零。

---

## 二、ExtendScript 编码规范与稳定寻址

1. **严格 ES3 + UTF-8**：AE ExtendScript 仅支持 **ECMAScript 3**——严禁箭头函数、`let`/`const`、模板字符串、`Promise`、解构赋值或现代数组高阶语法。
2. **全用内部 `matchName`（跨语言零失效）**：在中文或其他非英文界面 AE 中，**绝不按界面显示名查属性与效果**，必须一律用内部 `matchName` 或属性索引：

| 常用对象 / 属性 | 必须使用的内部 `matchName` |
|---|---|
| 变换组 | `ADBE Transform Group` |
| 位置 / 锚点 / 缩放 / 旋转 / 不透明度 | `ADBE Position` / `ADBE Anchor Point` / `ADBE Scale` / `ADBE Rotate Z` / `ADBE Opacity` |
| 摄影机 / 定向灯目标点（兴趣点） | `ADBE Anchor Point`（注意不是 `Point of Interest`） |
| 文本源文档 | `ADBE Text Properties` → `ADBE Text Document` |
| 效果组 | `ADBE Effect Parade` |
| 滑块 / 复选框 / 颜色 / 角度 / 点控件 | `ADBE Slider Control` / `ADBE Checkbox Control` / `ADBE Color Control` / `ADBE Angle Control` / `ADBE Point Control` |
| 常用效果（高斯模糊 / 填充 / 投影） | `ADBE Gaussian Blur 2` / `ADBE Fill` / `ADBE Drop Shadow` |

3. **稳定寻址不靠 `index`**：
   - 图层一律按持久化 **`layer.id`**，或在 Layer Comment 中写入唯一标记 **`AI_ID=<唯一名>`** 定位，**绝不依赖插入图层就会位移的 `layer(index)`**。
   - 新增效果、开关 Time Remap 或改图层结构后，旧的 Property 引用可能失效，必须**重新获取属性引用**后再写值。

---

## 三、动画可编辑性、Time Remap 与工程安全

1. **主动画用真关键帧，次级联动用表达式**：
   - 主运动（Primary Motion）、关键节拍与 Camera 必须做成 **Graph Editor 真关键帧**（选中控制器按 `U` 一眼可见），绝不埋在不可见表达式里。
   - 循环、跟随、抖动与参数联动放表达式；共享主运动用 **Parent / Null**，局部微调放 Child 层或 **`value + offset`**。
   - 严密保护创作者手调标记元素（如 `HUMAN_TUNED`），以及复杂视觉母版（如液态玻璃/折射合成）原生的 **Layer Styles、投影、内发光、斜面浮雕、折射与 Adjustment 依赖**——**绝不用新的半透明 Shape 层去冒充覆盖**。
   - 双关键帧切换状态时必须**检查中间过渡帧**，防止出现旧内容未完全退出而新内容已重叠的残影。
2. **Time Remap 防崩规则**：
   - 修改时间重映射前，**先添加目标关键帧，再删除多余旧帧**——**绝不把 Time Remap 关键帧清空到零键**（会导致时间重映射失效或报错）。
   - 插键后重新定位目标时间，时间比较按当前合成的 `frameDuration` 设容差，不用裸浮点等号比较。
3. **预检、串行分批与撤销闭合**：
   - 写入前先预检（版本、API、效果插件、字体与素材路径），未知接口先在极小样本上试探。
   - 同一 AE 实例严格**串行写入 + 忙碌锁**；大型批量操作拆分为目标每批 **2–5 秒**的小批交还事件循环，设置循环安全上限，`app.scheduleTask()` 仅用于单次安全接续；超时先回读真实工程再判，不盲目重发。
   - 每个独立阶段用顶层 **`app.beginUndoGroup("...")` + `try / finally { app.endUndoGroup(); }`** 严密闭合；**严禁外层总组嵌套子组，严禁跨多次工具调用长期悬空未关闭的 UndoGroup**。

---

## 四、双轨交付、性能真相与 ScriptUI 面板边界

1. **双轨交付与性能真相**：
   - 涉及复杂效果或模板封装时，默认交付**优化主合成 + 完整「可编辑源」合成**，并确认原始源层未留在主合成的渲染求值路径里。
   - **两条性能铁律**：**预合成 ≠ 烘焙**（Precomp 仍实时计算）、**Shy 隐藏开关 ≠ 停止渲染**（只隐藏时间轴列表，不省渲染时间）。
   - 优化卡顿前先用 **Composition Profiler** 找到真正耗时图层，再只对瓶颈局部预渲染；点阵/网格阵列优先用 **Repeater 或贴图**，绝不机械创建上百个独立形状层。
2. **ScriptUI 面板与 `.aep` 原生存储**：
   - ScriptUI 只是便捷操控面板，**所有核心参数、预设值与动画必须真实保存在 `.aep` 原生控制层或 Effect Controls 上**（换到未装面板的电脑上，打开 `.aep` 照常可改可用）。
   - 面板脚本实行**读写分离**：滑块拖动结束（`onChange`）再提交写入，加同步锁防止回读工程状态时误触发写回死循环。
   - 明确告知边界：`.aep` 文件无法自嵌自动运行的 JSX，交付时须附脚本文件与放入 AE 插件目录 `Scripts/ScriptUI Panels` 的简明说明。
3. **交付默认**：交付**可编辑 `.aep` + 恢复备份 + 真实 AE 截图**（严禁用替身图冒充 AE 截图）；整片视频渲染须创作者单独点名授权。
