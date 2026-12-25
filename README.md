# 昼衡 · PANEL LAB

绝区零角色面板评分工作台。纯静态站点，无后端、无第三方依赖。

## V0.6.1 五角色配装对比

[打开 ZZZ Panel Lab](https://gistpylab.github.io/zzz-panel-lab/)

挽昼、克拉蕾使用防御力和两次锐暴判定。希格莉德、赛维里安、佩洛伊斯使用攻击与常规暴击。评分针对 60 级代理人，在同一角色、同一技能和当前增益生效时比较两套方案。独立倍率和共同的抗性区、易伤区等约去，不能用来比较不同技能、角色或整队循环。

- 在局外面板填入完整攻防和双暴。锋御默认面板已含暴伤转化。输入原始暴击率时切换口径。
- 5 号位选择直接计入 30% 属性伤害或 24% 穿透。额外属性中排除已勾选的效果。4 号位只用于扣掉原主属性后模拟换盘。百分比词条的基础攻防用角色与音擎白值之和，请按实际装备调整。
- 挽昼可在两套方案中分别选择星之碑或荆棘玫瑰，设置丽娜、知更鸟和敌方防御。快捷组合假定一影以上丽娜靠近人偶且潜能转防生效，知更鸟以重音节拍进入协奏。首次使用不默认叠加两位队友的专属音擎和雪兔 4 件效果。敌防 953 为可编辑算例。角色和装备按技能说明的触发条件取值，不自动假定覆盖率。
- 防御区按 794 / (794 + 剩余防御) 估算。减防与无视防御相加，再与穿透率分别作用，最后扣除固定穿透值。剩余防御最低为 0。
- 每名角色保存独立 A/B 数据，沿用浏览器中的 zzz-panel-lab:v1。挽昼旧版 72% 迁移为 40% 极昼、20% 音擎和 12% 星之碑，其他旧值迁移为手动输入。
- 运行 `node --test tests/models.test.js` 检查公式。网页不需要 Node 或构建步骤。使用 `python -m http.server 8000` 即可本地预览。

### 资料和插图

技能说明参考 [AstraVoy](https://astravoy.net/zh-Hans/zzz/agents)及[战斗机制](https://yuanaruru.com/zzz-wiki/zh-cn/systems/combat/)。详细参数见各角色的公式说明。
五名角色均使用本站重绘的透明立绘和独立头像。挽昼沿用 V0.5 的原图，其余四张为 V0.6.1 新绘。角色及游戏美术版权归原权利人。造型参考[克拉蕾](https://wikiwiki.jp/zenless/クラレッタ)、[希格莉德](https://www.prydwen.gg/zenless/characters/sigrid)、[赛维里安](https://zzz.gachabase.net/agents/1631/severian/release?lang=chs)、[佩洛伊斯](https://gamewith.jp/zenless/559151)。服装和武器细节另参考 Prydwen 的[赛维里安](https://www.prydwen.gg/zenless/characters/severian)和[佩洛伊斯](https://www.prydwen.gg/zenless/characters/pyrois)图鉴。本站为非官方同人计算工具。

<details><summary>早期版本记录</summary>

## 历史版本 V0.2 / Triple Beat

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

在 GitHub 仓库 Settings → Pages 中，选择 Deploy from a branch，选择 main / (root)，保存。无需 npm 或构建。站点在启用且部署成功后通常为 https://gistpylab.github.io/zzz-panel-lab/ 。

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

</details>
