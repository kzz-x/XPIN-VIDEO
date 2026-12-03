# 工具链 3｜Blender 三维制作与桥接防炸卡

> 定位：影视级物理渲染、复杂三维结构与写实材质工程的操作安全线、空间核查与 Blender–AE 互传规范（跨平台通用）。

---

## 一、桥接连接纪律与绝对禁令

1. **端口监听前置核查**（若通过 Blender MCP 等本地 Socket 插件连接，常见默认端口如 `9876`，以本机实际配置为准）：
   - **调用任何 Blender 远程工具前必须先确认监听端口已开启**——无人监听时工具调用往往会直接**无限挂起**而非报错。未开启时请先让创作者在 Blender 侧栏启动监听服务。
2. **常见连接异常处理**：
   - 遇 Socket 握手断开（如 `WinError 10053 / 10054` 或 `ConnectionResetError`）：先重启或重连活着的 Blender 实例再改场景（独立的 `--background` 无头验证脚本不受影响，可照常跑）。
   - 插件协议版本不匹配时，先按当前所用 MCP 插件文档更新并重连，检查活体状态后再改场景。
   - 部分 MCP 工具必填指定参数字段（如 `user_prompt`），调用前先核对工具 Schema，不传盲猜空对象。
3. **绝对禁令（头号防炸红线）**：
   - **绝对禁止在已连接插件的交互会话里调用 `bpy.ops.wm.read_factory_settings()`！** 它会重置用户偏好、直接关掉桥接 Addon 并断开 Socket，迫使手动重启 Blender。
   - 清空场景必须通过逐个移除 `object` / `collection` 与未引用孤立数据块完成。
4. **安全备份与无头模式**：
   - 写入前备份当前未保存状态且不改变活动路径：
     `bpy.ops.wm.save_as_mainfile(filepath=<副本路径>, copy=True)`
   - 无头命令行验证命令：
     `blender --background --factory-startup --python-exit-code 1`
   - 无头模式优先以 **Cycles CPU 渲染** + 保存 `.blend` + 输出 JSON 审计 + 第二个后台进程重开核验为稳态基线；**未经本机实测验证的无头 GPU 渲染不作支持承诺。**

---

## 二、运动架构、空间检查与版本适配经验

1. **先搭运动关系，再打少量关键帧**：
   - 先建立清晰的 `Empty` / `Parent` / `Rig` / `Constraint` / `Driver` 层级关系，再打少量高质量 Bezier F-Curve 关键帧，不暴力烘焙满屏逐帧键。
   - 主动画与本地微调（Delta / Local Transform）分离；摄影机的路径（Path）、目标（Aim）、焦距/焦点（Focus）与构图微调分离。
   - **改相机走父级 Rig 层叠**：如新建 `RIG_Camera_Orbit_*` 把原 `RIG_Camera` 挂进去做叠加修正，**绝不直接覆盖原有的相机关键帧与 Zoom 动画**。
2. **三项强制空间检查**：
   - **改构图扫全帧范围**：改完机位或主体位置后必须扫描整段起止帧，防止首帧正常但后半程边缘裁切。
   - **清穿模用 Bounding Box 8 角点采样**：严禁只采网格顶点（大平面穿插时顶点稀疏会严重低估真实重叠）。
   - **物体真实贴地**：从世界坐标 Bounding Box 计算最底面 Z 值并精准落到承载面，避免微小悬空产生「分离灰色脏影」破坏纵深感。
3. **版本适配与条件性经验（按当次代表帧实测决定，不作全局死规）**：
   - **渲染引擎枚举**：Blender 4.x/5.x 的 EEVEE 枚举名存在变更（如 `BLENDER_EEVEE_NEXT` 与 `BLENDER_EEVEE`），必须用 `try / except` 动态探测实际安装版本的枚举，绝不硬编码。
   - **视图变换**：若默认 `AgX` 导致特定科技图形或高饱和界面被冲淡发灰，可做代表帧对比测试 `scene.view_settings.view_transform = "Standard"` 后择优选用。
   - **中文文本物体**：Blender 内置字体渲染中文会直接空白，必须显式指定当前系统实存的 CJK 字体文件（优先遵循 `AGENTS.md` 字体底线；缺失时明说不静默替代）。
   - **单帧 vs 序列差异**：若单帧试渲与序列输出外观不同，重点排查持久渲染状态、物理/模拟缓存未烘焙与依赖图更新顺序。

---

## 三、性能优化、内嵌 N 面板与跨软件互传

1. **实例化与求值隔离**：
   - 重复结构一律使用共享 Mesh、Linked Duplicate（`Alt+D`）、Collection Instance 或几何节点 `Instance on Points`，非必要绝不 `Realize Instances` 爆内存。
   - 高成本源模型或备份资产必须从正式渲染与依赖图求值路径彻底隔离，不能只在 Outliner 点掉眼睛图标。
2. **内嵌中文 N 侧栏面板**：
   - 常用参数做成真实 `Custom Properties` 与 `Drivers`（保持活控件，不烘焙死）。
   - 侧栏中文面板脚本内嵌于 `.blend` 的 Text Data-Block 并勾选 **`Register`**，代码必须**幂等防重复注册**。
   - 遵守 Blender **`Trusted Source`** 安全机制，以**「完全退出 Blender 再重新打开工程」**作为面板与驱动的真实生效验收标准。
3. **Blender → AE 互传纪律（如 BlenderAe2 等桥接工具）**：
   - 严格执行：**只传最小数据集（Camera / Empty / 必要 Transform）→ 小样本先测对齐（FPS / 坐标 / 单位 / 焦距 / 时间偏移）→ 按镜头或逻辑组别分批导入**。
   - 始终保留 Blender 原生主 Rig，不在单次全量导入里把整套复杂工程硬塞进 AE。
