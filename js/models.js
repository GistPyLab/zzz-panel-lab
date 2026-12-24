/* Values from the game UI are percentage points. No state, network or DOM here. */
(function (root) {
"use strict";
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const pct=(x,n=1)=>Number(x.toFixed(n))+"%";
const num=(key,label,unit,help,max=1000,group="",symbol="✦",min=0)=>({
  key,label,unit,help,max,min,group,symbol,step:"any",type:"number"
});
const choice=(key,label,entries,help,group="",symbol="◈")=>({
  key,label,help,group,symbol,type:"select",
  options:Object.entries(entries).map(([value,label])=>({value,label}))
});
const toggle=(k,l,h,g="",on="开启",off="关闭")=>choice(k,l,{on,off},h,g);
const active=x=>x==="on";
const theme={
  header:"assets/art/lab-brand-v5.webp",
  selfie:{normal:"assets/art/trio-normal-v5.webp",photo:"assets/art/trio-photo-v5.webp",
    charm:"assets/art/pull-charm-v5.webp",anchor:[0.05698,0.73552],flash:[0.078,0.535],charmAttach:[0.77922,0.19573]}
};
const cast=[
  ["sunbringer","挽昼","Wanzhou","燎源","3.4",887,[2719,109.6,141.2],[2435,120.3,155.6]],
  ["claret","克拉蕾","Claret","电","3.2",887,[2560,125.2,135.2],[2740,116.8,140]],
  ["sigrid","希格莉德","Sigrid","冰","3.1",1576,[3200,34,208],[3330,29.2,217.6]],
  ["severian","赛维里安","Severian","风","3.3",1571,[2980,90.4,148],[2840,100,143.2]],
  ["pyrois","佩洛伊斯","Pyrois","以太","3.0",1562,[3230,78.4,161.2],[3110,88,156.4]]
];
const common="队伍与其他增益",enemy="敌人与穿透",disc="装备补充",mech="技能与面板",rgroup="丽娜",bgroup="知更鸟";
function team(s){
  const rina=s.rina!=="off", robin=s.robin!=="off", potential=rina&&active(s.potential);
  const rp=rina?s.rinaPen+(potential?1.6:0):0;
  const pen=rina?Math.min(30,12+rp*.25)*(s.rina==="near"?1.3:1):0;
  const rdef=potential?Math.min(468,rp*6.5):0;
  const steps=clamp(Math.floor((s.hp-16000)/1000),0,10);
  const bdef=robin?steps*(44+3*s.skill)*(s.robin==="beat"?1.25:1):0;
  const dmg=(rina?Number(s.cradle):0)+(robin?(active(s.shield)?20:0)+6*Number(s.rabbit):0);
  return {dmg,pen,rdef,bdef,rp,def:rdef+bdef};
}
function model([id,name,romanName,element,version,base,left,right]){
  const sun=id==="sunbringer", claret=id==="claret", armor=sun||claret;
  const ice=id==="sigrid",wind=id==="severian", fire=id==="pyrois";
  const stat=armor?"def":"atk", title=armor?"防御力":"攻击力", symbol=armor?"D":"A";
  const el=sun?"火":element, limit=armor?200:100;
  const fields=[
    num(stat,title,"","直接填局外面板，含已穿戴的主属性。",100000,"",armor?"⛨":"✧"),
    num("crit","暴击率","%",armor?"默认填已含普通暴伤转化的局外暴击率，输入原始值时请切换口径。":"填局外暴击率，不含勾选的局内状态。",500,"","✦"),
    num("critDmg","暴击伤害","%",armor?"普通暴伤只参与初始转化。若暴击率已含转化，此项仅用于查看和模拟换盘。":"局外暴伤。已计入的战斗加成请在条件中关闭。",1000,"","✶"),
    choice("five","5 号位", {element:el+"伤 +30%",pen:"穿透率 +24%",other:"其他 / 自填"},"S 级满级主属性。选其他时，攻防主属性已含在面板内，增伤和穿透可在装备补充里填。"),
    choice("four","4 号位",{crit:"暴击率 +24%",critDmg:"暴伤 +48%",main:title+(armor?" +48%":" +30%"),none:"其他 / 未指定"},"仅用于 4 号盘换盘模拟，不会向面板重复加主属性。"),
    ...(sun?[choice("set","4 件套",{monument:"星之碑",rose:"荆棘玫瑰",none:"其他 / 手动"},"星之碑加 12% 暴击率，火属性锐化伤害无视 20% 防御。",disc)]:[]),
    num("damage","额外增伤","%","该方案专有的同乘区增伤。排除已选 5 号位和已勾选效果。",1000,disc),
    num("pen","额外穿透率","%","例如河豚电音 2 件的 8%。不含 5 号盘、丽娜和共用加成。",100,disc),
    num("flat","穿透值","","填面板的固定穿透值，不是百分比。",10000,disc),
    num("ignore","额外无视防御","%","该方案另有的减防或无视防御。",100,disc),
    num("critPlus","额外局内暴击","%","只填未在局外面板和其他设置中计入的方案专属增益。",300,disc),
    num(armor?"sharpPlus":"cdPlus",armor?"额外锐暴伤害":"额外局内暴伤","%","该方案额外的局内伤害加成，自动计入暴击乘区。",500,disc)
  ];
  const preset=(vals)=>({
    [stat]:vals[0],crit:vals[1],critDmg:vals[2],five:"element",four:ice?"critDmg":"crit",
    ...(sun?{set:"monument"}:{}),damage:0,pen:0,flat:0,ignore:0,critPlus:0,[armor?"sharpPlus":"cdPlus"]:0
  });
  const conditions={
    extraCrit:0,extraDmg:0,extraPen:0,enemyDef:953,shred:0,baseDef:base,
    ...(armor?{critMode:"converted",extraDef:0,sharp:150,link:sun?"auto":"on"}:
       {extraAtk:0,extraCD:0,atkRate:0,link:"on"}),
    ...(sun?{day:"on",signature:"on",critSource:"auto",rina:"off",rinaPen:70.4,potential:"on",cradle:"0",robin:"off",hp:26000,skill:"12",birdGear:"off",shield:"on",rabbit:"0"}:{}),
    ...(claret?{scarlet:"on"}:{}),
    ...(ice?{sky:"on",dye:"off"}:{}),
    ...(wind?{storm:"on",ally:"off"}:{}),
    ...(fire?{flare:"off",sunset:"off"}:{})
  };
  const settings=[
    ...(sun?[
      choice("link","众愿一心",{auto:"随知更鸟",on:"已触发 +25%",off:"关闭"},"有防护、击破或另一锋御且增益生效时，锐暴伤害 +25%。自动模式只检测知更鸟。"),
      toggle("day","极昼","开启时暴击率 +40%，无视目标 20% 防御。"),
      toggle("signature","蜃炎梦火","一阶音擎，按效果生效时计算暴击率 +20% 和火伤 +20%。共有的独立锐化倍率约去。","", "一阶生效","未装备"),
      choice("critSource","暴击增益来源",{auto:"按技能与装备计算",manual:"只用手填值"},"手填时忽略极昼、音擎和 4 件套的自动暴击，其他增益仍生效。",mech)
    ]:[]),
    ...(claret?[
      toggle("scarlet","铭刻 / 特定招式","猩红铭刻期间，或连携、终结、反制支援、支援突击期间暴击率 +30%。","","生效 +30%"),
      toggle("link","残锋","队伍存在击破、其他锋御或同属性且已触发毁伤时，锐暴伤害 +25%。","","生效 +25%")
    ]:[]),
    ...(ice?[
      toggle("sky","巡空枪势","核心技 F，激活或刷新枪势后的暴击率增益。","","增益 +66%"),
      toggle("link","天际联军","有支援或击破，按角色 60 级计算。","","攻击 +840"),
      toggle("dye","目标浸染","额外能力开启且命中浸染目标时，增伤 +15%。")
    ]:[]),
    ...(wind?[
      toggle("link","最优编配","队伍中有支援、击破或同阵营角色。每 1% 有效暴击率转 8.5 点攻击力，最多 850 点。","","暴击转攻击"),
      toggle("storm","核心暴伤","局外暴伤已含风回无终的 60% 时关闭。","","额外 +60%","已含在面板"),
      toggle("ally","其他风队友","风回无终自带 25% 增伤。存在其他风属性队友时再加 30%。","","有 +30%","无")
    ]:[]),
    ...(fire?[
      toggle("link","辉煌军势","有击破或支援时提供 40% 暴伤。","","暴伤 +40%"),
      toggle("flare","耀斑","下分支增伤，能量获取变化不折算输出。","","增伤 +40%"),
      toggle("sunset","阳炎爆发","仅对阳炎期间命中失衡目标的终结技生效。","","失衡终结技","常规招式")
    ]:[]),
    ...(armor?[
      choice("critMode","暴击率口径",{converted:"已含暴伤转化",raw:"原始暴击率"},"原始模式按暴伤的 35% 补算。若暴伤变化 4.8% 时暴击率同步变化 1.68 个百分点，选已含。",claret?"":mech),
      num("sharp","基础锐暴伤害","%","默认 150%，不含额外能力和方案另列的增益。",1000,mech)
    ]:[]),
    num("baseDef","基础"+title,"","角色与音擎的基础数值之和，仅影响百分比词条和主属性换盘估算。示例值请按实际修正。",10000,mech),
    num("extraCrit","共用暴击增益","%",sun?"自动模式仅补充额外暴击。手填模式输入包括极昼、音擎、套装在内的总增益。":"仅填技能开关和面板之外的暴击。",400,mech),
    ...(sun?[
      choice("rina","穿透共享",{off:"未生效",base:"基础 / 范围外",near:"1 影以上 · 近人偶"},"满核心且人偶在场。1 影以上、人偶 10 米内，穿透共享按 130% 计算。",rgroup),
      num("rinaPen","丽娜局外穿透率","%","不含潜能在局内提供的 1.6%。满配示例为 70.4%。",100,rgroup),
      toggle("potential","穿透转防御","启用该项潜能后，丽娜穿透率 +1.6%，每 1% 给全队 6.5 防御，最多 468。",rgroup,"潜能生效","未解锁"),
      choice("cradle","啜泣摇篮",{0:"未计入","10":"一阶 · 初始 +10%","20.2":"一阶 · 满层 +20.2%"},"按当前叠层选择，其他叠层和精炼可手填共用增伤。",rgroup),
      choice("robin","守护咏叹",{off:"未生效",normal:"常规协奏",beat:"重音节拍 · 强化"},"重音节拍使防御加成及上限提高 25%。",bgroup),
      num("hp","知更鸟初始生命","","按超过 16000 的完整千点估算，26000 封顶。",100000,bgroup),
      choice("skill","特殊技等级",Object.fromEntries(Array.from({length:16},(_,i)=>[String(i+1),"Lv. "+(i+1)])),"每档防御 = 44 + 3 × 等级。",bgroup),
      toggle("shield","激昂咏叹","获得和鸣护盾后的增伤，按覆盖期计算。",bgroup,"增伤 +20%"),
      choice("birdGear","星韵流彩",{off:"未装备",shield:"一阶 · 仅护盾",one:"一阶 · 追加 1 层",two:"一阶 · 追加 2 层"},"按一阶护盾锐暴 +15% 生效，追加攻击每层增伤 8.5%。",bgroup),
      choice("rabbit","雪兔梦游仙境",{0:"未计入",1:"1 层 +6%",2:"2 层 +12%",3:"3 层 +18%"},"只计已触发的 4 件套层数。",bgroup)
    ]:[]),
    ...(armor?[num("extraDef","其他固定防御","","不含已自动计入的队友防御。",50000,common)]:
      [num("extraAtk","其他固定攻击","","其他额外固定攻击力。",50000,common),
       num("atkRate","局内攻击提升","%","对局外攻击力生效，不乘固定攻击。",500,common),
       num("extraCD","其他暴伤","%","不含已勾选的额外能力。",500,common)]),
    num("extraDmg","共用增伤","%","填双方共有的同区增伤，例如场地、队友或驱动盘效果。不要重复填写已勾选的增益。",2000,common),
    num("extraPen","其他穿透率","%","不含已勾选的丽娜和 5 号盘。",100,enemy),
    num("shred","其他减防 / 无视","%","两者加算。挽昼勾选的极昼和星之碑会另计。",100,enemy),
    num("enemyDef","敌人原始防御","","60 级代理人等级基数 794。953 是算例，可改为目标原始防御。",100000,enemy)
  ];
  function evaluate(v,s){
    const party=sun?team(s):{def:0,dmg:0,pen:0};
    const ally=active(s.link)||(sun&&s.link==="auto"&&s.robin!=="off");
    const bird=sun&&s.robin!=="off"&&s.birdGear!=="off";
    const monument=sun&&v.set==="monument", rose=sun&&v.set==="rose";
    const engine=sun&&active(s.signature),day=sun&&active(s.day);
    const builtin=(day?40:0)+(engine?20:0)+(monument?12:0)+(rose?(v.def>=1800?16:v.def>=1000?8:0):0);
    const converted=v.crit+(armor&&s.critMode==="raw"?v.critDmg*.35:0);
    const autoCrit=(sun&&s.critSource==="auto"?builtin:0)+(claret&&active(s.scarlet)?30:0)+(ice&&active(s.sky)?66:0);
    const total=converted+autoCrit+s.extraCrit+v.critPlus;
    const p1=clamp(total/100),p2=armor?clamp(total/100-1):0;
    const fixed=armor?s.extraDef+party.def:s.extraAtk+(ally&&ice?840:0)+(ally&&wind?850*p1:0);
    const power=v[stat]*(armor?1:1+s.atkRate/100)+fixed;
    const critBonus=armor?s.sharp+v.sharpPlus+(ally?25:0)+(bird?15:0):
        v.critDmg+v.cdPlus+s.extraCD+(wind&&active(s.storm)?60:0)+(fire&&ally?40:0)+(fire&&active(s.sunset)?40:0);
    const r=critBonus/100, factor=(1+r*p1)*(1+r*p2);
    const dmg=s.extraDmg+v.damage+party.dmg+(v.five==="element"?30:0)+(engine?20:0)+(rose?15:0)
        +(ice&&ally&&active(s.dye)?15:0)+(wind?25+(active(s.ally)?30:0):0)+(fire&&active(s.flare)?40:0)
        +(bird?(s.birdGear==="two"?17:s.birdGear==="one"?8.5:0):0);
    const pen=s.extraPen+v.pen+party.pen+(v.five==="pen"?24:0);
    const ignore=s.shred+v.ignore+(day?20:0)+(monument?20:0);
    const residual=Math.max(0,s.enemyDef*clamp(1-ignore/100)*clamp(1-pen/100)-v.flat);
    const mitigation=794/(794+residual);
    // Keep one normalization for both sides even when sharp damage differs.
    const scale=armor?1+s.sharp/100:1;
    const score=power*factor*(1+dmg/100)*mitigation/scale;
    return {score,power,fixed,converted,total,p1,p2,factor,critBonus,dmg,pen,ignore,residual,mitigation,
      overflow:Math.max(0,total-limit),remaining:Math.max(0,limit-total),party,scale};
  }
  function change(v,s,kind,amt){
    const out={...v};
    if(kind==="main")out[stat]+=amt*s.baseDef/100;
    else out[kind]+=amt;
    if(armor&&kind==="critDmg"&&s.critMode==="converted")out.crit+=amt*.35;
    return out;
  }
  const increments=[
    ["暴击率","✦","crit",2.4],["暴伤","✶","critDmg",4.8],
    [armor?"大防御":"大攻击","⬟","main",armor?4.8:3],
    [armor?"小防御":"小攻击","◆",stat,armor?15:19],
    ["穿透值","◉","flat",9]
  ].map(([label,symbol,k,amt])=>({label,symbol,detail:"+"+amt+(k===stat||k==="flat"?"":"%"),
    apply:(v,s)=>change(v,s,k,amt)}));
  function compare(v,s,slot){
    const rows=[];
    if(slot==="five"){
      for(const [kind,label] of [["element",el+"伤 +30%"],["pen","穿透 +24%"]]){
        const e=evaluate({...v,five:kind},s);
        rows.push({label,score:e.score,detail:kind==="element"?"总增伤 "+pct(e.dmg):"总穿透率 "+pct(e.pen)});
      }
    }else{
      const boosts={crit:24,critDmg:48,main:armor?48:30};
      if(!boosts[v.four])return {error:"在面板中选好当前的 4 号主属性，即可模拟等副词条换盘。"};
      const base=change(v,s,v.four,-boosts[v.four]);
      if([base.crit,base.critDmg,base[stat]].some(x=>x<0))return {error:"当前面板低于所选主属性。请核对 4 号位和基础"+title+"。"};
      for(const [kind,label] of [["crit","暴击 +24%"],["critDmg","暴伤 +48%"],["main",title+" +"+boosts.main+"%"]]){
        const e=evaluate(change(base,s,kind,boosts[kind]),s);
        rows.push({label,score:e.score,detail:"局内暴击 "+pct(e.total)});
      }
    }
    const peak=Math.max(...rows.map(x=>x.score));
    return {rows:rows.map(x=>({...x,relative:peak>0?100*x.score/peak:0,best:Math.abs(x.score-peak)<1e-7})),peak};
  }
  const formula=armor?"S = D × (1+rP₁)(1+rP₂) × M / K":"S = A × (1 + cB) × M";
  const formulaNotes=[
    armor?"D 为局内防御，r 为有效锐暴伤害。P₁ 是局内暴击率截在 0 至 100% 的部分，P₂ 是超过 100% 的部分，最多 100%。K 为两套共用的 1 + 基础锐暴伤害，只用于缩放显示。普通暴伤每 1% 转化为 0.35% 初始暴击率。":
      "A 为局内攻击力，c 为局内暴击率，最高 100%。B 为有效暴击伤害。先算局外攻击和局内百分比，再加固定攻击。",
    "M = (1 + 同区总增伤) × 794 ÷ (794 + 剩余防御)。剩余防御 = 敌人原防 × (1 − 减防 − 无视防御) × (1 − 穿透率) − 穿透值。各剩余比例及防御最低为零。公式内百分比用小数。",
    "评分用于同一角色、相同招式和覆盖状态下比较期望伤害。其他相同倍率、抗性、易伤和独立乘区约去。更换技能、轮次、失衡次数或独立倍率不同时，结果不能代表全场 DPS。",
    "5 号位选择会直接给该方案加入 30% 属性伤害或 24% 穿透率。穿透率和增伤只补填未计入部分。4 号盘的数值已经包含在局外面板中，换盘模拟会先扣除原主属性。"
  ];
  if(sun)formulaNotes.push("自动模式下，极昼、星之碑、蜃炎梦火提供 40%、12%、20% 暴击率。荆棘玫瑰加 15% 伤害，按初始防御 1000 / 1800 提供 8% / 16% 暴击率。丽娜和知更鸟按已触发时的快照计算。双辅预设假定丽娜满核心、潜能转防生效且靠近人偶，知更鸟 12 级特殊技和重音节拍生效。请根据装备调整。");
  const sources=[{label:name+"技能",url:"https://astravoy.net/zh-Hans/zzz/agents/"+id},
    {label:"伤害与防御",url:"https://yuanaruru.com/zzz-wiki/zh-cn/systems/combat/"}];
  if(sun)sources.push({label:"丽娜",url:"https://astravoy.net/zh-Hans/zzz/agents/rina"},{label:"知更鸟",url:"https://astravoy.net/zh-Hans/zzz/agents/robin"},{label:"驱动盘",url:"https://astravoy.net/zh-Hans/zzz/drive-discs"});
  const portrait=sun?"assets/art/sunbringer-portrait-v5.webp":"assets/art/"+id+".jpg";
  return {id,name,romanName,version,element,armor,sun,stat,title,el,limit,roman:id.toUpperCase(),type:armor?"锋御":"强攻",
    theme:{...theme,portrait,thumbnail:sun?"assets/art/sunbringer-avatar-v5.webp":portrait,
      portraitFallback:sun?"assets/art/sunbringer-collage-v4.webp":""},
    defaults:preset(left),alternate:preset(right),conditions,fields,settings,evaluate,increments,compare,
    formula,formulaNotes,sources,
    gaugeTitle:armor?"锐暴上限检查":"暴击上限检查",
    summary:(v,s,e)=>[
      {label:"局内"+title,symbol:armor?"⛨":"◆",value:e.power},
      {label:"局内暴击率",value:e.total,unit:"%"},
      {label:armor?"锐暴伤害":"局内暴伤",symbol:"✶",value:e.critBonus,unit:"%"},
      {label:"总增伤",symbol:"↗",value:e.dmg,unit:"%"},
      {label:"穿透率",symbol:"◉",value:e.pen,unit:"%",digits:2},
      {label:"防御区倍率",symbol:"⬡",value:e.mitigation,digits:4,unit:"×"}
    ],
    gauge:(v,s,e)=>({value:e.total,max:limit,mid:limit/2,label:"局内暴击率",overflow:e.overflow,
      message:e.overflow>1e-7?"溢出 "+pct(e.overflow,2):e.remaining>1e-7?"差 "+pct(e.remaining,2):"已满"}),
    note:"输入局外面板。按 60 级、满核心和当前选择的增益估算。示例参数可改，评分不用于跨角色排名。"};
}
root.PanelModels=cast.map(model);
})(typeof window==="undefined"?globalThis:window);
