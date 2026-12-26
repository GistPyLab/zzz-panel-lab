# 昼衡 · PANEL LAB

绝区零角色面板评分工作台。纯静态站点，无后端、无第三方依赖。

## V0.9.0 击破与防护

[诺姆](https://gistpylab.github.io/zzz-panel-lab/?agent=norma) · [洛克茜](https://gistpylab.github.io/zzz-panel-lab/?agent=roxy) · [知更鸟](https://gistpylab.github.io/zzz-panel-lab/?agent=robin)

新增三套重绘立绘与头像，分别提供 12、13、7 组配队。11 个角色独立保存方案。用表格左侧的行名切换判优项目，副词条和 4、5、6 号位主属性随之重算。

- 诺姆按同招式的单次失衡值比较，暴击转失衡只用于特殊技、强化特殊技和终结技。技术鸿沟每层提高 3 个百分点失衡易伤，层数可以按方案填写。
- 洛克茜按初始回能换算攻击与冲击。局内暴击率分别换算对应属性与风属性的暴伤或锐暴伤害。选择主力时自动切换职业对应的增益。
- 知更鸟默认搭配挽昼和丽娜。初始生命达到 26,000 后加防满档，继续堆生命仍会提高单次盾量和每人持盾上限。协奏、重音节拍、特殊技等级、激昂咏叹和音擎被动独立可调。
- 在「补充」中选择当前驱动盘。面板含主属性，5 号位属性伤害或穿透由选项自动计入。模拟换盘保持副词条相同。若失衡或辅助持平，可切换「本人直伤」或「每秒回能」判断取舍。
- 「主力增幅」保留同一主力和另一位队友，以移除当前辅助提供的增益为基准。固定主力面板可在「队伍增益」修改。示例为单次出手，未模拟循环、实际覆盖率、失衡次数和护盾消耗。
- [诺姆技能](https://astravoy.net/zh-Hans/zzz/agents/norma) · [洛克茜技能](https://astravoy.net/zh-Hans/zzz/agents/roxy) · [知更鸟技能](https://astravoy.net/zh-Hans/zzz/agents/robin) · [知更鸟配队](https://www.miyoushe.com/zzz/article/80116477) · [驱动盘属性](https://yuanaruru.com/zzz-wiki/zh-cn/systems/drive-disc-stats/)

## V0.8.0 异常与积蓄

[维琳娜](https://gistpylab.github.io/zzz-panel-lab/?agent=velina) · [蕾米埃尔](https://gistpylab.github.io/zzz-panel-lab/?agent=remielle) · [菲欧妮](https://gistpylab.github.io/zzz-panel-lab/?agent=phoenix)

三位角色各有独立的立绘、头像与 A/B 存档，提供 10、13、10 组配队预设。点选对比表中的项目或使用「判优项目」，可以切换主评分、词条收益和主属性建议。伤害按万显示，积蓄按相同招式基础值的百分比显示。

- 维琳娜用初始回能换算增伤和掌控。风化与乱流分开计算。风化和另一种异常相遇时结算乱流，乱流采用非风来源的攻击、精通、增伤及穿透。
- 蕾米埃尔以同来源的 1 至 3 枚虚曜估算耀变，使用异化后的队友记录。5 号位比较攻击和穿透，全队加攻受初始攻击力影响，常规耀变不继承本人穿透。流明点数按招式施加，积蓄一栏显示队友的效率。未模拟特殊虚曜。
- 菲欧妮独立计算灼蚀暴击、完整灼烧及按剩余整跳结算的伤害。局外精通若已含涅槃的 85 点，请在「技能与面板」关闭该项。灼蚀不影响普通紊乱。
- 「队伍增益」可核对条件、音擎、队友增益和敌防。非风来源用共用示例，换队后请按新队友实际个人面板调整，排除已勾选的全队增益。多来源积蓄、混合虚曜和实战覆盖率需要另行分析。缺少触发条件时，假设结算行标为「参照」。不同结算不相加。
- 角色资料及配队取自 [AstraVoy](https://astravoy.net/zh-Hans/zzz/team-comps/velina)。可对照[异常与紊乱机制](https://yuanaruru.com/zzz-wiki/zh-cn/systems/combat/)、[乱流倍率](https://github.com/ZztIsolation/zzz_calculator/blob/main/docs/modeling.md)、[异化与耀变](https://www.4399.com/pcgame/topic/53681368.html)及站内「数据与公式」的各角色链接。

## V0.7.0 配队增益与 5 号盘

[打开 ZZZ Panel Lab](https://gistpylab.github.io/zzz-panel-lab/)

挽昼、克拉蕾使用防御力和两次锐暴判定。希格莉德、赛维里安、佩洛伊斯使用攻击与常规暴击。评分针对 60 级代理人，在同一角色、同一技能和当前增益生效时比较两套方案。独立倍率和共同的抗性区、易伤区等约去，不能用来比较不同技能、角色或整队循环。

- 在局外面板填入完整攻防和双暴。锋御默认面板已含暴伤转化。输入原始暴击率时切换口径。
- 5 号位选择直接计入 30% 属性伤害或 24% 穿透。额外属性中排除已勾选的效果。4 号位只用于扣掉原主属性后模拟换盘。百分比词条的基础攻防用角色与音擎白值之和，请按实际装备调整。
- 挽昼可在两套方案中分别选择星之碑或荆棘玫瑰，设置丽娜、知更鸟和敌方防御。快捷组合假定一影以上丽娜靠近人偶且潜能转防生效，知更鸟以重音节拍进入协奏。首次使用不默认叠加两位队友的专属音擎和雪兔 4 件效果。敌防 953 为可编辑算例。角色和装备按技能说明的触发条件取值，不自动假定覆盖率。
- 防御区按 794 / (794 + 剩余防御) 估算。减防与无视防御相加，再与穿透率分别作用，最后扣除固定穿透值。剩余防御最低为 0。
- 每名角色保存独立 A/B 数据，沿用浏览器中的 zzz-panel-lab:v1。挽昼旧版 72% 迁移为 40% 极昼、20% 音擎和 12% 星之碑，其他旧值迁移为手动输入。
- 运行 `node --test tests/*.test.js` 检查公式和全部配队。网页不需要 Node 或构建步骤。使用 `python -m http.server 8000` 即可本地预览。

### 常用配队

在伤害评分下选择两名队友，点「队伍增益」可切换配队、核对各项来源、调整技能状态和装备。只读取当前队友的参数，切走后保留各自的设置。选择「手动 / 未选队友」即可恢复手填。共用手填增益始终相加，旧方案若已手填队友效果，请先扣除重叠部分。

| 主输出 | 预设数 | 队友示例 | 需要确认的条件 |
| --- | ---: | --- | --- |
| [克拉蕾](https://astravoy.net/zh-Hans/zzz/team-comps/claret) | 9 | 洛克茜与丽娜、珂蕾妲与丽娜 | 锐暴伤害、丽娜共享距离、潜能、感电状态 |
| [希格莉德](https://astravoy.net/zh-Hans/zzz/team-comps/sigrid) | 8 | 琉音与耀嘉音、诺姆与千夏 | 浸染、二影枪式、震音入场 |
| [赛维里安](https://astravoy.net/zh-Hans/zzz/agents/severian) | 7 | 洛克茜与千夏、洛克茜与耀嘉音 | 风队友自动识别，二影穿透按生效时间选择 |
| [佩洛伊斯](https://astravoy.net/zh-Hans/zzz/team-comps/pyrois) | 10 | 诺姆与耀嘉音、安比与妮可 | 耀斑、失衡终结技、妮可减防的覆盖时间 |

预设包含常见组合及替代队友。默认按核心 F 和主要技能已触发估算，丽娜和珂蕾妲的潜能默认开启，额外影画、队友音擎效果和四件套默认未计入。同名套装取生效的最高一档。洛克茜的增益需满足对应属性条件，和希格莉德的目标浸染状态分别设置。失衡易伤、独立易伤、抗性等双方共同的乘区约去，不用于整队强度排名。

五人默认对比 5 号位，换盘保持每个方案的副词条不变。选择攻击或防御主属性时，先按基础值扣除原盘再模拟。设属性盘和穿透盘的防御区倍率分别为 E、P，盘外同区增伤以百分点表示，打平值为 `30 × E / (P − E) − 100`。当两者防御区倍率相等时，额外穿透无收益。A、B 分开计算，另一套方案的结论同步显示。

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
js/anomaly.js       异常队伍、结算来源、换盘和积蓄效率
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
