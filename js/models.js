/* Role registry: calculation, input schema and role-specific presentation metadata. */
window.PanelModels = (function(){
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const f=(key,label,unit,min,max,step,help,symbol,short,placement)=>({key,label,unit,min,max,step,help,type:"number",symbol,short,placement});
const defaults={def:2719,crit:109.6,critDmg:141.2};
const alternate={def:2435,crit:120.3,critDmg:155.6};
const conditions={critMode:"converted",extraCrit:72,sharp:150,extraDef:0,baseDef:887};
const evaluate=(v,s)=>{
 const r=s.sharp/100, converted=s.critMode==="raw"?v.crit+v.critDmg*.35:v.crit, total=converted+s.extraCrit;
 const p1=clamp(total/100,0,1),p2=clamp((total-100)/100,0,1);
 const factor=(1+r*p1)*(1+r*p2);
 return {score:(v.def+s.extraDef)*factor/(1+r),factor,converted,total,p1,p2,overflow:Math.max(0,total-200),remaining:Math.max(0,200-total),cap:200-s.extraCrit};
};
const sun={
 id:"sunbringer",name:"挽昼",roman:"SUNBRINGER",romanName:"Wanzhou",version:"3.4",type:"锋御",element:"燎源",accent:"#f25525",mark:"日",description:"防御倍率 / 锐暴 / 暴伤转化",
 theme:{header:"assets/art/lab-brand-v5.webp",portrait:"assets/art/sunbringer-portrait-v5.webp",portraitFallback:"assets/art/sunbringer-collage-v4.webp",thumbnail:"assets/art/sunbringer-avatar-v5.webp",selfie:{normal:"assets/art/trio-normal-v5.webp",photo:"assets/art/trio-photo-v5.webp",charm:"assets/art/pull-charm-v5.webp",anchor:[0.05698,0.73552],flash:[0.078,0.535],charmAttach:[0.77922,0.19573]}},
 gaugeTitle:"暴击溢出检查",slotTitle:"4号位主属性对比",
 previewFormula:(a,b,s)=>s.extraCrit===72&&s.sharp===150&&s.extraDef===0&&s.critMode==="converted"&&a.crit>=28&&a.crit<=128&&b.crit>=28&&b.crit<=128?"S = D × (0.58 + 0.015 × C)":null,
 fields:[f("def","防御力","",0,100000,1,"输入局外防御力","⛨","防御力 D"),f("crit","暴击率","%",0,500,.1,"按计算设置选择已转化或原始暴击率","✦","暴击率 C"),f("critDmg","普通暴伤","%",0,1000,.1,"已转化模式下仅用于展示，不重复相加","✶","暴击伤害 B")],
 settings:[{key:"critMode",label:"暴击率输入口径",short:"暴击率口径",symbol:"✦",type:"select",options:[{value:"converted",label:"已含暴伤转化"},{value:"raw",label:"未含转化"}],help:"若换盘后暴伤减少4.8%且暴击同步减少1.68个百分点，说明已包含转化。"},f("extraCrit","未计入面板的局内暴击","%",0,200,.1,"默认72%为社区0+1参考假设；按实战核对，不重复计算","✪","局内暴击增益","editor"),f("sharp","局内锐暴伤害","%",0,1000,.1,"基础150%；其他锐暴增益按实战修改","✥","锐暴伤害","editor"),f("extraDef","额外固定防御","",0,100000,1,"单人默认0，比较相同队友增益可填入","⛨","额外防御"),f("baseDef","基础防御（词条估算）","",0,100000,1,"用于大防御词条增量；887为先前参考值，按实际基础属性修正","▣","基础防御")],
 defaults,alternate,conditions,evaluate,
 metrics:(v,s,e)=>[{label:"有效局外暴击",value:e.converted,unit:"%"},{label:"局内暴击（未截断）",value:e.total,unit:"%"},{label:"首次暴击概率",value:e.p1*100,unit:"%"},{label:"二次锐暴概率",value:e.p2*100,unit:"%"},{label:"锐暴期望乘区",value:e.factor,unit:"×",digits:3}],
 summary:(v,s,e)=>[{label:"防御力",symbol:"⛨",value:v.def,digits:0},{label:"暴击率（局外）",symbol:"✦",value:e.converted,unit:"%"},{label:"暴击伤害（普通）",symbol:"✶",value:v.critDmg,unit:"%"},{label:"局内暴击率",symbol:"✥",value:e.total,unit:"%"},{label:"锐暴判定",symbol:"◎",text:(e.p1*100).toFixed(1).replace(/\.0$/,"")+"% + "+(e.p2*100).toFixed(1).replace(/\.0$/,"")+"%"}],
 gauge:(v,s,e)=>({label:"局内暴击率",value:e.total,max:200,mid:100,overflow:e.overflow,remaining:e.remaining,message:e.overflow>0?"溢出 "+e.overflow.toFixed(1)+" 个百分点":e.remaining>0?"距离满锐暴 "+e.remaining.toFixed(1)+" 个百分点":"已达到满锐暴"}),
 increments:[
 {label:"暴击率",symbol:"✦",detail:"+2.4%",apply:(v,s)=>({...v,crit:v.crit+2.4})},
 {label:"普通暴伤",symbol:"✶",detail:"+4.8%",apply:(v,s)=>({...v,critDmg:v.critDmg+4.8,crit:v.crit+(s.critMode==="converted"?4.8*.35:0)})},
 {label:"大防御",symbol:"⛨",detail:"+4.8%",apply:(v,s)=>({...v,def:v.def+s.baseDef*.048})},
 {label:"小防御",symbol:"⛨",detail:"+15",apply:v=>({...v,def:v.def+15})}],
 formula:"S = (D + ΔD) × (1 + rP₁) × (1 + rP₂) / (1 + r)",
 formulaNotes:["P₁ = clamp((C + b)/100, 0, 1)；P₂ = clamp((C + b − 100)/100, 0, 1)。","C 为已转化暴击率；原始模式下 C = 暴击率 + 0.35 × 普通暴伤。","r 为锐暴伤害的小数形式，b 为尚未计入面板的额外暴击百分点。","当 r = 1.5、b = 72、ΔD = 0 且 28 ≤ C ≤ 128 时，S = D × (0.58 + 0.015C)。"],
 slotComparison:(v,s,e)=>({rows:[{label:"暴击率（24%）",symbol:"✦",detail:"提供 24.00% 有效暴击率",relative:100},{label:"暴击伤害（48%）",symbol:"✶",detail:"转化为 16.80% 有效暴击率",relative:70}],recommend:e.remaining<=0?"防御力":e.remaining<7.2?"按评分": "暴击率",note:e.remaining<=0?"已达锐暴上限，额外双暴无收益；比较防御盘。":"同等词条下暴击主属性转化效率更高；接近上限时比较实际整套评分。"}),
 advice:()=>[{label:"4号位",value:"暴击率",detail:"24%暴击率 > 48%暴伤转化的16.8%；接近上限时用实际配装评分比较防御盘。"},{label:"5号位",value:"火伤",detail:"比较时假设火伤、穿透与无视防御等其他乘区相同。"},{label:"6号位",value:"防御力",detail:"与暴击收益动态平衡，不必为了满锐暴强行牺牲防御。"}],
 sources:[{label:"3.4 机制与配装参考（米游社）",url:"https://www.miyoushe.com/dby/article/79904588"},{label:"角色技能资料",url:"https://zzz.gachabase.net/agents/1601/sunbringer/release?lang=chs"}],
 note:"同一角色、相同装备乘区与输出手法下的期望伤害评分，不是实战 DPS；不同角色不可直接横评。普通暴伤转化口径及72%参考增益仍应以实战属性确认。"
};
return [sun];})();
