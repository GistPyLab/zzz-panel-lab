# 昼衡 · PANEL LAB

绝区零角色面板评分工作台。纯静态站点，无后端、无第三方依赖。

## V0.2 / Triple Beat

采用已确认的街头朋克拼贴概念稿：顶部横幅、左侧角色插画、A/B 编辑切换、对比贴纸、金属撕纸框与底部角色卡。计算与本地存储沿用 V0.1。

插画为用户确认的概念稿局部裁切（低分辨率），保存在 `assets/art/`，并非官方原始立绘。其他纹理、边框与贴纸由本项目独立 SVG 绘制。新增角色时可选定义 `theme.portrait`、`theme.banner`；缺少图片时使用角色标记。

## 设计目标

- 选择角色后动态加载对应的面板字段、战斗条件、伤害模型、边际收益与公式说明。
- 同一角色两套配装横向比较；不跨角色比较绝对评分，不将评分称为团队 DPS。
- 默认采用公开的参考参数，支持手动修正；所有面板仅保存在用户浏览器。
- 首版角色：挽昼（3.4）。未来角色应独立实现其机制，不直接套用挽昼锐暴公式。

## 文件结构

```text
index.html          通用界面与语义结构
assets/style.css    独立视觉系统
js/models.js        角色注册表、模型及数据定义（纯函数）
js/app.js           通用渲染、输入、比较、本地保存
```

新增角色时，在 `js/models.js` 中注册角色模型，定义字段、默认参数、evaluate 函数、指标、词条增量和曲线，再补充对应资料来源。通用 UI 不依赖某个角色的专用字段。

## 部署

在 GitHub 仓库 Settings → Pages 中，选择 Deploy from a branch，选择 main / (root)，保存。无需 npm 或构建。站点在启用且部署成功后通常为 https://geistyp.github.io/zzz-panel-lab/ 。

本地可用任意静态文件服务器预览，例如 `python -m http.server 8000`。

## 计算边界

挽昼默认使用 DEF × (1+rP1) × (1+rP2) / (1+r)，并假设两个配装的其他乘区、技能倍率、输出手法一致。普通暴伤可根据输入来源选择是否额外转化。锐暴伤害与局内增益可修改，避免重复计入。评分并非 DPS，也不用于不同角色横评。

资料：
- 正式服技能：https://zzz.gachabase.net/agents/1601/sunbringer/release?lang=chs
- 3.4 社区攻略（默认阈值参考）：https://www.miyoushe.com/sr/article/79904588
- 工作台信息组织参考：https://h-void.github.io/zzz-dmg-calculator/

独立实现，不复制参考计算站的代码。角色图像来自已确认的概念稿裁切，非官方工具。

## V0.3 高清素材与导航

导航栏使用独立矢量金属轨道、矢量图标及漫画式按钮。角色图片采用 contain 显示，避免裁掉脸和强制拉伸。高清素材需上传到 `assets/art/sunbringer-portrait-hd.webp`（1024×1536 重绘）和 `assets/art/triple-beat-banner-hd.webp`（1303×726 游戏参考图临时裁切）。尚未上传时仅使用小尺寸旧预览，不再放大。
