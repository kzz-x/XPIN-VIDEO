# 工具链 2｜After Effects 工程制作与避坑卡

> 单独调用本卡或直读章节，先运行 node "$HOME/.chadian-update/use.cjs" video。仅用本次成功回执核过的正文，已核不重查。

> 何时读取：真正读写 After Effects 工程、编写/审查 ExtendScript（JSX）或通过 AE MCP 桥接操作时。禁止自动加载冗长过时的巨型外部 AE 规范包。

---

## 一、先读后改、能力预检与执行路线

1. **Read Before Write / Patch First**：修改已有工程前先读取目标 Project / Comp / Layer / Property 的真实状态；用户说「当前 / 这个 / 选中的图层」时必须实时读取 `selectedLayers`，绝不猜图层名或选区；只做最小范围 Patch，保护人工修改。
2. **能力预检（不默认 Shape + Text 堆砌）**：动手前先判断最合适的 AE 能力——`真实素材 / SVG / PSD / 视频 / Text Animator / Mask / Matte / Effects / Expression / Precomp / Time Remap / 2.5D / Camera / Light / 3D 模型 / 原生高级能力 / 已装插件`。仅简单几何、UI 与数据图形优先 Shape；复杂产品、机械、建筑、人物与真实设备优先真实/官方/3D 资产而非低质手绘 Shape；不为显高级滥用 3D、Glow、粒子或插件。
3. **三路线分工**：**MCP** 负责读取当前工程、局部修改与状态回检；**JSX** 负责批量、重复与确定性搭建；**Hybrid** 采用 MCP 定位校验 + JSX 批量执行，选最少破坏现有工程的路径。
4. **缺失条件不悄悄降级**：缺素材、字体、插件或接口能力时，能继续就建高质量占位与替换槽并明告缺失，绝不偷偷用低质替代品拉低视觉目标。

---

## 二、运行环境与桥接（MCP）接口避坑

1. **环境基线**：跨平台适配 macOS / Windows 及非英文界面（如中文版 AE），实际宿主版本一律以 `app.version` 回读为准。
2. **桥接连通防坑**（若通过本地 After Effects MCP 桥接操作，端口以本机实际配置为准）：
   - 建议先启动 AE 并经活体检查（如 `check_setup`）确认畅通后再开其他 Adobe 宿主；若与 Premiere Pro 发生端口或桥接冲突，请创作者保存后关闭 PR，再复核 AE 连通；只有取得本次明确授权才代为操作。
   - `check_setup` 绿灯 **≠** ExtendScript 一定畅通；若反复出现 `Bad JSON from ExtendScript`，**立刻停止重试写入**，先检查 AE 弹窗或界面阻塞状态，绝不误判为「工程为空」。
   - `create_comp` 的 `bgColor` 必须传**数值数组**（如 `[0, 0, 0]`），传字符串数组会报类型错。
   - `saveFrameToPng` 可能瞬间返回文件不存在而磁盘仍在异步写入，需做延迟存在性与非空复核。
   - `run_jsx` 写入成功时可能返回 `null`，**绝不因返回 null 就盲目重跑**；失败脚本也可能已经部分写入，必须先读当前状态或 diff 再打局部补丁。若脚本内部自行管理 UndoGroup，必要时用 `run_jsx({undoGroup: false})` 防止外层总组强行合并或嵌套。
   - 工具级 `diff` 通常**不包含**属性值、表达式、效果参数、遮罩与形状细节，关键修改必须定向回读验证。
   - 现有工程里**不要为了图省事新建无关合成**；活动 AE 工程保存路径可能不同于当前工作区，交接前务必核实目标文件真实落盘且大小非零。

---

## 三、ExtendScript 编码规范、稳定寻址与高频脚本坑

1. **严格 ES3 + UTF-8**：AE ExtendScript 仅支持 **ECMAScript 3**——严禁箭头函数、`let`/`const`、模板字符串、`Promise`、解构赋值、现代数组高阶语法，以及对象字面量里使用保留字（如 `default`、`class`）作未加引号的 key。
2. **跨语言优先使用内部 `matchName`**：在中文或其他非英文界面 AE 中，**绝不按界面显示名查属性与效果**，必须一律用内部 `matchName` 或属性索引：

| 常用对象 / 属性 | 必须使用的内部 `matchName` |
|---|---|
| 变换组 | `ADBE Transform Group` |
| 位置 / 锚点 / 缩放 / 旋转 / 不透明度 | `ADBE Position` / `ADBE Anchor Point` / `ADBE Scale` / `ADBE Rotate Z` / `ADBE Opacity` |
| 摄影机 / 定向灯目标点（兴趣点） | `ADBE Anchor Point`（注意不是 `Point of Interest`） |
| 文本源文档 | `ADBE Text Properties` → `ADBE Text Document` |
| 效果组 | `ADBE Effect Parade`（优先复用已有原生控制与效果链） |
| 滑块 / 复选框 / 颜色 / 角度 / 点 / 图层控件 | `ADBE Slider Control` / `ADBE Checkbox Control` / `ADBE Color Control` / `ADBE Angle Control` / `ADBE Point Control` / `ADBE Layer Control` |
| 常用效果（高斯模糊 / 填充 / 投影） | `ADBE Gaussian Blur 2` / `ADBE Fill` / `ADBE Drop Shadow` |

3. **稳定寻址与 AE 高频报错坑**：
   - 图层一律按持久化 **`layer.id`**，或在 Layer Comment 写入 **`AI_ID=<唯一名>`** 定位，**绝不依赖 `layer(index)`**；新增效果、开关 Time Remap 或改结构后必须**重新获取 Property 引用**。
   - 变换属性必须先经 `layer.property("ADBE Transform Group")` 再取 `ADBE Position` 等，直接 `layer.property("ADBE Position")` 会返回 `null`。
   - **父子与排序坑**：`Null` 图层不传导 Opacity；设置 `.parent` 欲保持视觉位置时先挂父级再设局部坐标；`moveToBeginning()` 会把最后调用的层放到最顶，循环建层注意自底向上顺序；形状组内 `Repeater` 会级联影响同组上方路径。
   - **缓动下限坑**：`KeyframeEase` 的 `influence` 下限为 `0.1`（传入 `0` 会直接报错）。
   - **改字护栏**：优先改已有 Source Text，保留字形、样式、表达式和绑定；不用临时形状层覆盖冒充。

---

## 四、动画可编辑性、Time Remap 与工程安全

1. **主动画用真关键帧，次级联动用表达式**：
   - 主运动、关键节拍与 Camera 做成 **Graph Editor 真关键帧**（按 `U` 一眼可见），重要时间段优先 Marker 化。
   - 循环、跟随、抖动与参数联动放表达式；共享主运动用 **Parent / Null**，局部微调放 Child 层或 **`value + offset`**。
   - 保护创作者手调标记元素（如 `HUMAN_TUNED`）及母版原生 **Layer Styles、投影、内发光、折射与 Adjustment 依赖**——绝不用新半透明 Shape 层冒充覆盖。
   - 双关键帧切换状态时必须**检查中间过渡帧**，防旧内容未退出而新内容重叠的残影。
2. **Time Remap 防崩规则**：
   - 修改时间重映射前，**先添加目标关键帧，再删除多余旧帧**——**绝不清空到零键**；插键后按 `frameDuration` 设容差定位，不用裸浮点等号比较。
3. **预检、串行分批与撤销闭合**：
   - 写入前先预检（版本、API、插件、字体与素材路径），未知接口先极小样本试探。
   - 同一 AE 实例严格**串行写入 + 忙碌锁**；大型批量拆为每批 **2–5 秒**的小批交还事件循环，设循环安全上限，`app.scheduleTask()` 仅用于单次安全接续；超时先回读真实工程再判，不盲目重发。
   - 批次取消、失败或超时后先确认宿主状态，停排后续批次，仅清理本任务临时延续与锁；撤销后先只读回显，不自动补回。
   - 每个独立阶段用顶层 **`app.beginUndoGroup("...")` + `try / finally { app.endUndoGroup(); }`** 严密闭合，**严禁外层总组嵌套子组或跨调用悬空未关闭**；大型搭建或批量操作后**默认不主动清空 `UNDO_CACHES`**（保护创作者撤销历史），仅在明确内存告警时提示并交由创作者决定。

---

## 五、双轨交付、性能真相与 ScriptUI 面板持久化

1. **双轨交付与性能真相**：
   - 复杂效果或模板封装默认交付**优化主合成 + 完整「可编辑源」合成**，确认原始源层未留在主合成渲染求值路径里。
   - **两条性能铁律**：**预合成 ≠ 烘焙**（仍实时计算）、**Shy 隐藏开关 ≠ 停止渲染**（不省渲染时间）。先用 **Composition Profiler** 定位真瓶颈再局部预渲染；点阵/阵列优先用 **Repeater 或贴图**，不创建上百个独立形状层。
2. **ScriptUI 面板与 `.aep` 原生持久化**：
   - ScriptUI 只是便捷控制面，**所有核心参数、预设值与动画必须存于 `.aep` 原生控制层或 Effect Controls**（换到未装面板的电脑打开 `.aep` 照常可改）；面板实行**读写分离**（`onChange` 提交写入，加同步锁防回读触发写回死循环）。
   - **自动显示正确机制**：`.aep` 无法自嵌自动执行 JSX，`Scripts/Startup` 也不是「每次打开 `.aep` 弹面板」的事件；正确做法是将可停靠面板脚本放入 `Scripts/ScriptUI Panels`，停靠在专用工作区保存并开启「打开项目时保持当前工作区」，同时保持主脚本与面板版本同步。
3. **交付与验收**：默认交付**可编辑 `.aep` + 恢复备份 + 少量代表性真实 AE 关键帧截图**（严禁替身图冒充），创作者在 AE 前台预览；**默认不自动渲染任何视频（含整片导出与 2–10 秒模板短预览）**，仅在创作者明确授权时执行。涉及 ScriptUI 面板时，以**完全关闭重启 AE 后重新打开 `.aep` 核对参数与联动**作为真实生效验收。
