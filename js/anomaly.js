/* 60 级单次结算。增益单位为百分点。分别保留本人、非风异常来源和虚曜记录。 */
(function(root){
"use strict";
const names={velina:"维琳娜",remielle:"蕾米埃尔",phoenix:"菲欧妮",yuzuha:"浮波柚叶",
  aria:"爱芮",burnice:"柏妮丝",jane:"简·杜",promeia:"普罗米娅",alice:"爱丽丝",
  yanagi:"月城柳",vivian:"薇薇安",grace:"格莉丝",yu:"南宫羽"};
const teams={
  velina:["remielle+phoenix","remielle+aria","remielle+burnice","remielle+jane",
    "remielle+promeia","remielle+alice","remielle+yanagi","remielle+vivian",
    "remielle+grace","phoenix+yuzuha"],
  remielle:["velina+phoenix","velina+aria","velina+burnice","velina+jane",
    "velina+promeia","velina+alice","velina+yanagi","velina+vivian",
    "velina+grace","phoenix+vivian","phoenix+alice","phoenix+yuzuha","phoenix+aria"],
  phoenix:["velina+remielle","remielle+vivian","velina+yuzuha","remielle+burnice",
    "remielle+alice","remielle+yuzuha","vivian+yuzuha","remielle+aria","remielle+jane","yu+yuzuha"]
};
const elementByAgent={phoenix:"fire",burnice:"fire",aria:"ether",vivian:"ether",jane:"physical",
  alice:"physical",promeia:"ice",yanagi:"electric",grace:"electric"};
// 普通紊乱和乱流共用剩余时间项，但固定倍率和增伤区不同。
const types={
  fire:{name:"灼烧",step:.5,tick:50,vortex:900},
  ether:{name:"侵蚀",step:.5,tick:62.5,vortex:650},
  physical:{name:"强击",step:1,tick:7.5,vortex:800},
  ice:{name:"碎冰",step:1,tick:7.5,vortex:1300},
  electric:{name:"感电",step:1,tick:125,vortex:650}
};
const one=x=>1+x/100,clamp=(x,max)=>Math.min(max,Math.max(0,x)),on=x=>x==="on";
const num=(key,label,unit,help,max=1000,group="",symbol="✦",min=0)=>
  ({key,label,unit,help,max,min,group,symbol,step:"any",type:"number"});
const pick=(key,label,items,help,group="")=>({key,label,group,symbol:"◈",type:"select",help,
  options:Object.entries(items).map(([value,label])=>({value,label}))});
const toggle=(key,label,help,group)=>pick(key,label,{on:"开启",off:"关闭"},help,group);
const common="队伍与其他增益",enemy="敌人与穿透",disc="装备补充",source="非风异常来源",mech="技能与面板";
const act="异常结算",vName=names.velina,rName=names.remielle,pName=names.phoenix;
const hints={
  [source]:"默认取队内第一名可施加非风异常的队友。下方为共用示例，请填该队友在全队增益前的数值，含自身装备和个人效果。切队后请核对。手选属性可作假设对照。",
  [mech]:"基础攻击填角色与音擎白值之和，用于模拟攻击词条和换盘。核心技按 F 级计算。",
  [disc]:"攻击和精通填已穿盘的完整局外值。额外增伤、穿透率均不含 5 号盘。专武按 1 阶，仅计算所选被动，白值及高级属性请计入面板。",
  [common]:"同时影响 A、B。只填自动项目之外的全队增益，异常增伤不含普通紊乱。个人装备到「方案补充」调整。",
  [enemy]:"按 60 级计算，953 为示例敌防。积蓄抗性填减抗前的值，弱点可填负值。伤害按中性抗性、非失衡估算。",
  [vName]:"广域气旋命中降低风积蓄抗性，有额外能力时降低 14%。赋彩后才作用于相应非风属性。风蚀仅影响乱流。",
  [rName]:"相变时流按特殊技等级增伤，幻色提高积蓄效率。异化取记录时的局内精通，三异常队另加 10 个百分点。",
  [pName]:"灼蚀只看初始掌控，155 以下为 30%，255 时满暴。独立暴伤 25%，有额外能力再加 15%。普通紊乱不暴击。",
  [names.yuzuha]:"狸之愿最多提供 1200 攻击和 15% 增伤。掌控达到 200，积蓄、异常和紊乱增益均达 20%。",
  [names.yu]:"连携技和其他招式分开计算失衡期积蓄。妄想重奏仅在以太帷幕生效时开启。",
  [names.jane]:"啮咬延长畏缩 5 秒。强击暴击不计入普通紊乱。",
  [names.alice]:"剑心双虹仅对物理紊乱追加倍率，每剩余整秒 18 个百分点，上限 180。",
  [names.burnice]:"延长灼烧 3 秒。柏妮丝本人的余烬和额外积蓄不计入其他角色面板。",
  [names.aria]:"额外能力延长侵蚀 3 秒，只对以太来源生效。",
  [names.promeia]:"饮冰延长霜寒 3 秒。异放增益与普通异常、乱流分开。",
  [names.vivian]:"预言之泪仅增强侵蚀及其紊乱，不加成火属性紊乱或耀变。",
  [names.yanagi]:"强化特殊技后 15 秒内，普通紊乱的倍率增加 250 个百分点。"
};
function teamFor(id){
  const list=teams[id],labels={off:"手动 / 未选队友"};
  for(const key of list)labels[key]=key.split("+").map(k=>names[k]).join(" + ");
  return {names,list,labels,hints,roster:[...new Set(list.flatMap(k=>k.split("+")))],
    members:s=>list.includes(s.squad)?s.squad.split("+"):[]};
}
function defense(pen,flat,ignore,s){
  pen=clamp(pen+s.extraPen,100);
  const residual=Math.max(0,s.enemyDef*(1-clamp(ignore+s.shred,100)/100)*(1-pen/100)-flat);
  return {pen,residual,mitigation:794/(794+residual)};
}
function unit(atk,ap,dmg,zone,conversion){
  return atk*clamp(ap,1000)/100*one(dmg)*zone.mitigation*2*one(conversion);
}
function model(id,romanName,element,version,base,first,second){
  const wind=id==="velina",light=id==="remielle",fire=id==="phoenix",name=names[id],team=teamFor(id);
  const theme={...root.PanelModels[0].theme,portrait:"assets/art/"+id+"-portrait-v8.webp",
    portraitFallback:"",thumbnail:"assets/art/"+id+"-avatar-v8.webp"};
  const fiveOptions={...(!light?{element:element+"伤 +30%"}:{}),main:"攻击力 +30%",pen:"穿透率 +24%",other:"其他 / 自填"};
  const fourOptions={ap:"异常精通 +92",main:"攻击力 +30%",none:"其他 / 自填"};
  const metrics={anomaly:wind?"风化伤害":light?"耀变伤害":"灼烧伤害",disorder:"紊乱伤害",
    buildup:light?"队友积蓄效率":"异常积蓄效率",vortex:"乱流伤害",...(light?{direct:"流明直伤"}:{})};
  const fields=[
    num("atk","攻击力","","局外攻击力，已包含装备的攻击力主属性。",100000,"","▲"),
    num("ap","异常精通","","完整局外数值，含驱动盘，战斗中才生效的加成另计。",2000,"","✧"),
    ...(!light?[num("am","异常掌控","","填初始掌控，排除局内转化。每 1 点对应 1% 基础积蓄。",600,"","↗")]:[]),
    ...(wind?[num("er","初始回能","","初始每秒回复，高于 1.2 的部分转化为增伤和掌控。",10,"","⚡")]:[]),
    pick("five","5 号位",fiveOptions,"属性盘与穿透盘自动计入，攻击盘已包含在局外面板中。"),
    pick("four","4 号位",fourOptions,"换盘时先扣掉已穿的主属性，不重复叠加。",wind?disc:""),
    pick("engine","专属音擎",wind?{off:"无",base:"琳琅鎏心 · 0 层",one:"琳琅鎏心 · 1 层",on:"琳琅鎏心 · 2 层"}:
      {off:"无",base:light?"空羽 · 未触发":"初翎 · 未触发",on:light?"空羽 · 已异化":"初翎 · 已暴击"},
      wind?"精通 +70，每层风化与乱流增伤 7%，满层全队精通 +60。":light?"精通 +96，触发异化后全队增伤 30%，自身异常增伤 20%。":"精通 +90，异常暴击后火伤 +40%。",disc),
    toggle("set",wind?"呼啸沙龙 · 满层":light?"谶羽之誓 · 4 件":"自由蓝调 · 4 件",
      wind?"含风伤 10%、两层精通 50 及风化后 18% 增伤。":light?"四件套生效时精通 +50、耀变异常增伤 +15%，两件套填进局外。":"强化特殊技命中后火积蓄抗性降低 20%，两件套精通计入局外。",disc),
    num("plusAP","局内额外精通","","排除已勾选的精通。",1000,disc),
    ...(!light?[num("plusAM","局内额外掌控","","不改变初始掌控判断。",500,disc),
      num("eff","额外积蓄效率","%","该方案独有的积蓄增益。",500,disc)]:[]),
    num("damage",light?"流明直伤增伤":"额外增伤","%","本人常规增伤，不含已选属性盘和套装。",1000,disc),
    num("anomalyBonus","异常增伤","%","仅作用于本人的异常伤害，普通紊乱不享受。",1000,disc),
    ...(!light?[num("disorderBonus","自身紊乱增伤","%","只计入由本人施加的非风异常结算的普通紊乱。",1000,disc)]:[]),
    num("pen","额外穿透率","%","不含 5 号盘。",100,disc),
    num("flat","穿透值","","面板固定穿透，非百分比。",10000,disc),
    num("ignore","无视防御","%","本人额外无视防御。",100,disc)
  ].filter(f=>!(wind&&f.key==="disorderBonus"));
  function preset([atk,ap,am,er,five]){
    const v={atk,ap,am,er,five,four:"ap",engine:"off",set:"off"};
    return Object.fromEntries(fields.map(f=>[f.key,v[f.key]??0]));
  }
  const conditions={},settings=[];
  function add(f,value,member){
    if(member&&member!==id&&!team.roster.includes(member))return;
    if(member&&member!==id)f.member=member;
    settings.push(f);conditions[f.key]=value;
  }
  add(pick("metric","判优项目",metrics,"仅切换主评分、边际收益和换盘的比较目标，各项结果同时保留。"),"anomaly");
  add(num("elapsed","异常已持续","秒","非风异常施加至被结算的间隔，剩余时间按整跳计算。",15,"","◷"),2);
  if(light)add(pick("move","耀变招式",{entry:"花羽轮舞",ult:"缭乱终幕",basic:"垂虹",enhanced:"惊鸿"},"12 级招式，依次为 320%、336%、160%、320%。"),"entry");
  if(wind)add(pick("hit","积蓄招式",{normal:"常规招式",cyclone:"广域气旋"},"有额外能力时，广域气旋自身积蓄 +15%。"),"normal");
  if(fire)add(toggle("scorch","灼蚀暴击","按初始掌控计算灼蚀的独立暴击期望。",""),"on");
  add(pick("squad","常用配队",team.labels,"两套方案共用，切换队伍会停用已离队角色的增益。","常用配队"),team.list[0]);
  add(num("baseAtk","基础攻击力","","角色与音擎白值之和，示例按满级专武估算。",10000,mech),base);
  if(fire)add(toggle("coreAP","涅槃精通 +85","若输入的精通已含这 85 点，请关闭。",mech),"on");
  if(light)add(pick("charges","同来源虚曜",{1:"1 枚",2:"2 枚",3:"3 枚"},"只模拟相同来源、面板一致的虚曜，混合记录请分开计算。",mech),"3");
  if(!fire){
    add(pick("origin","来源属性",{auto:"随配队",...Object.fromEntries(Object.entries(types).map(([k,t])=>[k,t.name]))},"队内第一名常规非风异常队友。未组队时取灼烧示例。",source),"auto");
    for(const [key,label,u,value,max] of [["srcAtk","来源攻击力","",3100,50000],["srcAP","来源精通","",460,2000],
      ["srcDamage","来源常规增伤","%",45,1000],["srcPen","来源穿透率","%",0,100],["srcFlat","来源穿透值","",0,10000],
      ["srcIgnore","来源无视防御","%",0,100],...(light?[["srcAM","来源掌控","",210,500],["srcEff","来源积蓄效率","%",0,500]]:[])]){
      add(num(key,label,u,"非风来源的个人数值，含装备和角色自身效果，不含下列队伍增益。",max,source),value);
    }
  }
  if(!light){
    add(num("rAtk","初始攻击力","","三异常队按 40% 转化，最多 1600。",10000,rName),4000,"remielle");
    add(num("rAP","局内精通","","含本人装备，不含已勾选的全队精通。",2000,rName),450,"remielle");
    add(toggle("rWeapon","空羽复归之诗","1 阶，已触发时全队增伤 30%。",rName),"off","remielle");
  }
  add(num("rSkill","相变时流等级","","特殊技每级提供 1.5% 全队增伤，未触发填 0。",16,rName),12,"remielle");
  add(toggle("prism","幻色","全队积蓄效率 +15%，消失后延续 8 秒。",rName),"on","remielle");
  if(!light)add(toggle("refract","本次已异化","仅当异常由流明积蓄点强化时开启。",rName),"on","remielle");
  if(!wind)add(toggle("vWeapon","琳琅鎏心 · 满层","1 阶两层，全队精通 +60，风化及乱流增伤 14%。",vName),"off","velina");
  add(pick("cyclone","广域气旋",{off:"无",wind:"仅命中",both:"已赋彩命中"},"选择与本次积蓄属性一致的效果。",vName),"both","velina");
  add(toggle("windbite","消耗两点风蚀","按核心 F 级，为该次乱流增加 150 个倍率百分点。",vName),"off","velina");
  if(!fire){
    add(toggle("scorch","灼蚀暴击","普通紊乱不享受灼蚀。",pName),"on","phoenix");
    add(num("pAM","初始异常掌控","","灼蚀暴击率在 255 封顶。",600,pName),255,"phoenix");
  }
  add(toggle("wish","狸之愿","获得攻击、增伤和额外能力。",names.yuzuha),"on","yuzuha");
  add(num("yAtk","初始攻击力","","40% 作为全队固定攻击，最高 1200。",10000,names.yuzuha),3000,"yuzuha");
  add(num("yAM","异常掌控","","超过 100 的每点提供 0.2% 增益。",500,names.yuzuha),200,"yuzuha");
  add(toggle("dance","核心增伤","指定攻击命中后全队增伤 25%。",names.yu),"on","yu");
  add(toggle("veil","妄想重奏","终结技开启帷幕后全队攻击 +50。",names.yu),"off","yu");
  add(pick("stun","积蓄场景",{off:"常态",on:"失衡",chain:"失衡连携"},"失衡 +30%，连携技额外 +30%。",names.yu),"off","yu");
  for(const [member,label] of [["burnice","延长灼烧"],["aria","延长侵蚀"],["vivian","预言之泪"],
    ["jane","啮咬"],["alice","剑心双虹"],["promeia","延长霜寒"],["yanagi","强化特殊技"]]){
    if(!fire||member==="burnice")add(toggle(member+"On",label,hints[names[member]],names[member]),"on",member);
  }
  for(const [key,label,u,max] of [["extraAtk","固定攻击","",50000],["extraAP","额外精通","",1000],
    ["extraDmg","常规增伤","%",1000],["extraAnomaly","异常增伤","%",1000],["extraDisorder","紊乱增伤","%",1000],
    ["extraVortex","乱流增伤","%",1000],["extraEff","积蓄效率","%",500]]){
    add(num(key,label,u,"仅填全队尚未计入的"+label+"。",max,common),0);
  }
  add(num("enemyDef","敌方防御力","","与原面板相同，默认 953。",100000,enemy),953);
  add(num("shred","减防与无视防御","%","全队共用，与角色个人无视防御相加。",100,enemy),0);
  add(num("extraPen","全队穿透率","%","共用的穿透率，上限 100%。",100,enemy),0);
  add(num("resist","积蓄抗性","%","目标对应属性的初始积蓄抗性，弱点可填负值。",100,enemy,"◈",-100),0);
  add(num("lower","额外积蓄减抗","%","仅填未自动计入的积蓄减抗。",100,enemy),0);

  function evaluate(v,s){
    const active=team.members(s),squad=[id,...active],has=k=>squad.includes(k);
    const count=squad.filter(k=>!["yuzuha","yu"].includes(k)).length;
    const linked=count>1,hasR=has("remielle"),hasV=has("velina"),hasP=has("phoenix");
    const provider=fire?id:active.find(k=>elementByAgent[k]);
    const auto=fire||s.origin==="auto",kind=auto?(elementByAgent[provider]||"fire"):s.origin;
    const t=types[kind],from=auto&&provider?names[provider]:"自填",sourceName=from+"·"+t.name;
    const p={active,name:team.labels[s.squad],sources:[],atk:0,ap:0,dmg:0,eff:0,ab:0,db:0,lower:0,extend:0,vb:0,dbBase:0};
    function grant(source,values){
      if(!Object.values(values).some(x=>x>0))return;
      p.sources.push({source,values});
      for(const [key,n] of Object.entries(values))p[key]=(p[key]||0)+n;
    }
    const equipped=v.engine!=="off",ready=on(v.engine),set=on(v.set);
    const vStacks=hasV?(wind?(ready?2:v.engine==="one"?1:0):on(s.vWeapon)?2:0):0;
    const extraWind=hasV?(linked?10:0)+7*vStacks:0;
    if(vStacks===2)grant("琳琅鎏心",{ap:60});
    if(hasV){
      const lower=s.cyclone==="both"||(wind&&s.cyclone==="wind")?(linked?14:7):0;
      grant("广域气旋",{lower,eff:wind&&linked&&s.hit==="cyclone"?15:0});
      grant("茶会礼仪与音擎",{vb:extraWind});
    }
    if(has("yuzuha")&&on(s.wish)){
      const bonus=clamp((s.yAM-100)*.2,20);
      grant("狸之愿",{atk:Math.min(1200,s.yAtk*.4),dmg:15,ab:bonus,db:bonus,eff:bonus});
    }
    if(has("yu"))grant("南宫羽",{atk:on(s.veil)?50:0,dmg:on(s.dance)?25:0,eff:s.stun==="chain"?60:on(s.stun)?30:0});
    const rBoost=hasR&&linked?Math.min(1600,(light?v.atk:s.rAtk)*(count===3?.4:.12)):0;
    if(hasR){
      grant("芳菲之邀",{atk:rBoost,eff:linked&&on(s.prism)?15:0});
      grant("相变时流",{dmg:Math.floor(s.rSkill)*1.5});
      if(light?ready:on(s.rWeapon))grant("空羽复归之诗",{dmg:30});
    }
    const personalAP=v.ap+v.plusAP+(equipped?(light?96:wind?70:90):0)
      +(fire&&on(s.coreAP)?85:0)+(set&&!fire?50:0);
    const ap=personalAP+p.ap+s.extraAP;
    const rAP=light?ap:hasR?s.rAP+p.ap+s.extraAP:0;
    const conversion=hasR&&(light||on(s.refract))?rAP*.02+(count===3?10:0):0;
    grant("异化",{conversion});
    const crit=hasP&&on(s.scorch)?30+clamp((fire?v.am:s.pAM)-155,100)*.7:0;
    const cd=crit?25+(linked?15:0):0,expected=1+crit*cd/10000;
    grant("灼蚀",{crit,cd});
    if(kind==="fire"&&has("burnice")&&on(s.burniceOn))grant("星火燎原",{extend:3});
    if(kind==="ether"&&has("aria")&&on(s.ariaOn))grant("合作舞台",{extend:3});
    if(kind==="ice"&&has("promeia")&&on(s.promeiaOn))grant("饮冰",{extend:3});
    if(kind==="physical"&&has("jane")&&on(s.janeOn))grant("啮咬",{extend:5});
    if(kind==="ether"&&has("vivian")&&on(s.vivianOn))grant("预言之泪",{db:12});
    if(has("yanagi")&&on(s.yanagiOn))grant("月城柳",{dbBase:250});
    const duration=10+p.extend,remaining=Math.max(0,duration-s.elapsed),ticks=Math.floor(remaining/t.step+1e-8);
    if(kind==="physical"&&has("alice")&&on(s.aliceOn))grant("剑心双虹",{dbBase:Math.min(10,ticks)*18});
    const erSteps=wind?Math.floor(Math.max(0,v.er-1.2)*100+1e-7):0;
    const power=v.atk+p.atk+s.extraAtk;
    const dmg=v.damage+(v.five==="element"?30:0)+p.dmg+s.extraDmg+
      (wind?Math.min(35,.21*erSteps)+(set?28:0):fire&&ready?40:0);
    const zone=defense(v.pen+(v.five==="pen"?24:0),v.flat,v.ignore,s);
    const own=unit(power,ap,dmg,zone,conversion);
    const srcZone=fire?zone:defense(s.srcPen,s.srcFlat,s.srcIgnore,s);
    const src=fire?own:unit(s.srcAtk+p.atk+s.extraAtk,s.srcAP+p.ap+s.extraAP,s.srcDamage+p.dmg+s.extraDmg,srcZone,conversion);
    const ab=p.ab+s.extraAnomaly,individual=ab+v.anomalyBonus;
    const move={entry:320,ult:336,basic:160,enhanced:320}[s.move];
    const multiplier=wind?1250:light?(move+.2*ap)*Number(s.charges):duration*100;
    const bonus=individual+(wind?extraWind:light?(set?15:0)+(ready?20:0):0);
    const anomaly=(light?src:own)*multiplier/100*one(bonus)*expected;
    const disorderMult=remaining>0?450+p.dbBase+ticks*t.tick:0;
    const vortexMult=remaining>0?t.vortex+ticks*t.tick+(hasV&&on(s.windbite)?150:0):0;
    const disorder=src*disorderMult/100*one(s.extraDisorder+p.db+(fire?v.disorderBonus:0));
    const vortex=src*vortexMult/100*one(ab+p.vb+s.extraVortex+(wind?v.anomalyBonus:0))*expected;
    const am=clamp(Math.floor(light?s.srcAM:v.am+v.plusAM+Math.min(84,.5*erSteps)),300);
    const eff=(light?s.srcEff:v.eff)+s.extraEff+p.eff;
    const lower=p.lower+s.lower+(fire&&set?20:0);
    const buildup=am*one(eff)*Math.max(0,one(lower-s.resist));
    const direct=power*one(dmg)*zone.mitigation;
    const values={anomaly,disorder,vortex,buildup,direct};
    // 万伤 / 百分比 / 100% 非暴击直伤是三种独立单位，不加总。
    const scaled={anomaly:anomaly/10000,disorder:disorder/10000,vortex:vortex/10000,buildup,direct};
    const hasPair=new Set(squad.map(k=>elementByAgent[k]||(k==="yu"?"ether":null)).filter(Boolean)).size>=2;
    const label={...metrics,disorder:hasPair?"普通紊乱":"紊乱参照",vortex:hasV?"乱流伤害":"乱流参照"};
    const items=["anomaly","disorder",...(hasV||s.metric==="vortex"?["vortex"]:[]),"buildup",...(light?["direct"]:[])];
    const unitText=k=>k==="buildup"?"%":k==="direct"?"":"万";
    return {power,ap,am,dmg,eff,lower,crit,cd,rBoost,conversion,sourceName,srcZone,party:p,...zone,
      ...values,score:scaled[s.metric],multiplier,disorderMult,vortexMult,remaining,hasPair,hasV,
      current:label[s.metric],unit:unitText(s.metric),
      rows:items.map(k=>({key:k,label:label[k],value:scaled[k],unit:unitText(k)}))};
  }
  const increments=[["异常精通","✧","ap",9],["大攻击","▲","main",3],["小攻击","◆","atk",19],["穿透值","◉","flat",9]]
    .map(([label,symbol,key,n])=>({label,symbol,detail:"+"+n+(key==="main"?"%":""),
      apply:(v,s)=>key==="main"?{...v,atk:v.atk+s.baseAtk*n/100}:{...v,[key]:v[key]+n}}));
  function compare(v,s,slot){
    const five=slot==="five",atk=v.atk-(v[slot]==="main"?.3*s.baseAtk:0),ap=v.ap-(!five&&v.four==="ap"?92:0);
    if(atk<0||ap<0)return {error:"面板小于已选主属性，请核对攻击力、精通和白值。"};
    const keys=five?(light?["main","pen"]:["element","pen","main"]):["ap","main"];
    const rows=keys.map(key=>{
      const entry={...v,[slot]:key,atk:atk+(key==="main"?.3*s.baseAtk:0),ap:ap+(key==="ap"?92:0)};
      const e=evaluate(entry,s);
      return {key,label:(five?fiveOptions:fourOptions)[key],score:e.score,unit:e.unit,
        detail:light?"全队攻击 +"+Math.round(e.rBoost):"攻 "+Math.round(e.power)+" · 精通 "+Math.round(e.ap),
        direct:e.direct,mitigation:e.mitigation,dmg:e.dmg};
    });
    const peak=Math.max(...rows.map(r=>r.score));
    for(const r of rows){r.relative=peak>0?100*r.score/peak:0;r.best=Math.abs(r.score-peak)<1e-8;}
    const [first,pen]=rows,delta=pen.mitigation-first.mitigation;
    const threshold=five&&!light&&delta>1e-10?30*first.mitigation/delta-100:null;
    let cross="";
    if(five){
      if(light)cross="耀变沿用队友穿透。流明直伤指数 "+Math.round(first.direct)+" / "+Math.round(pen.direct)+"（攻 / 穿）。";
      else if(s.metric==="buildup")cross="5 号主属性不直接影响积蓄。";
      else if(wind&&s.metric!=="anomaly")cross="按非风来源结算，维琳娜自身换盘不改变这项伤害。";
      else if(threshold===null)cross="穿透盘无法进一步降低敌防。";
      else cross="盘外增伤 "+Number(pen.dmg.toFixed(1))+"%，"+(threshold<0?"穿透优于属性盘。":"超过 "+Number(threshold.toFixed(1))+"% 时穿透优于属性盘。");
    }
    return {rows,peak,threshold,cross,outside:pen?.dmg};
  }
  function summary(v,s,e){
    const row=(label,value,unit="",digits=0)=>({label,value,unit,digits,symbol:"◇"});
    return [row("局内攻击",e.power,"",1),row("异常精通",e.ap),
      ...(light?[row("全队加攻",e.rBoost,"",1),row("异化系数",e.conversion,"%",2)]:
        [row("有效掌控",e.am),row("灼蚀暴率",e.crit,"%",1)]),
      row(light?"本人穿透":"穿透率",e.pen,"%",1),row(light?"来源穿透":"常规增伤",light?e.srcZone.pen:e.dmg,"%",1)];
  }
  function notes(s,e){
    const result=light?"耀变取 "+s.charges+" 枚同源虚曜，积蓄看队友。":wind?"风化按本人，乱流取队友面板。":"灼烧按完整持续期，紊乱不吃灼蚀暴击。";
    return e.sourceName+" · 剩余 "+Number(e.remaining.toFixed(2))+" 秒。"+result+
      (e.hasV&&!e.hasPair?"风化与该异常触发乱流，紊乱仅作参照。":!e.hasPair?"紊乱需另一种常规属性异常。":"")+
      (!e.hasV&&s.metric==="vortex"?"当前未选风队友，乱流仅作参照。":"");
  }
  const formulaNotes=[
    "60 级、核心 F、零影。每次按一种面板独立完成积蓄，默认同一敌人、无减伤、无失衡，异常伤害以万为单位。判优项目只切换比较目标，不把几种结算相加。",
    "基础值 U = 攻击 × 精通 ÷ 100 × (1 + 常规增伤) × 防御倍率 × 2 × (1 + 异化系数)。精通有效上限按 1000。防御倍率为 794 ÷ (794 + 剩余防御)，先减防，再乘剩余穿透比例，最后减固定穿透值，最低为 0。",
    "异常积蓄效率 = 向下取整的掌控（最高 300）× (1 + 积蓄效率加成) × (1 − 积蓄抗性 + 减抗)。显示同一招式相对基础积蓄的百分比，未包含不同动作的频率、距离、阈值和冷却。",
    "普通紊乱看前一种非风异常。倍率为 450% 加剩余整跳，灼烧 / 侵蚀每半秒 50% / 62.5%，感电每秒 125%，物理和冰每秒 7.5%。过期按零算。只用紊乱增伤，不享受异常增伤和灼蚀暴击。",
    "风化与非风异常产生乱流。取非风来源 U，固定倍率按火 900%、以太和电 650%、物理 800%、冰 1300%，再加剩余时间项和风蚀。乱流享受异常与乱流增伤、灼蚀暴击。标注「参照」的行用于假设比较，当前队伍未必能触发。",
    wind?"风化倍率 1250%。初始能量自动回复超过 1.2 的部分，每 0.01 提高 0.21% 增伤和 0.5 掌控，分别封顶 35% 和 84。广域气旋本身的积蓄与气旋造成的减抗分开选择。":
    light?"流明积蓄点按招式施加，普攻第四段 1 点、强化特殊技 2 点。积蓄一栏对比所选队友，幻色生效时 +15%。常规耀变取同源虚曜记录的 U × 枚数 ×（招式倍率 + 局内精通 × 0.2%）× 自身异常增伤区 × 灼蚀期望。本人穿透只改变流明直伤指数（100% 倍率、不暴击），不模拟 1 影特殊虚曜。":
    "灼烧完整 10 秒共 20 跳，每跳 50%，与柏妮丝同队可延长。灼蚀暴击率以 30% 起算，初始掌控 155 至 255 每点增加 0.7%，额外能力生效时暴伤为 40%。精通若已计入涅槃的 85 点，请在技能与面板中关闭。",
    "蕾米埃尔初始攻击按双异常 12%、三异常 40% 提供给全队，最高 1600。异化系数为局内精通 × 0.02%，三异常额外 +10%。默认幻色、相变时流、异化已生效。队伍增益按已选时刻，专武和套装默认关闭。",
    "输入完整局外攻击与精通。穿透率和属性伤害由 5 号盘自动加入。换盘先扣已选主属性，再按相同副词条计算。当前编队若有多个异常贡献者，按单一来源估算，不模拟混合占比和全场输出。"
  ];
  const previewFormula=(a,b,s)=>({anomaly:wind?"风化 ＝ 风异常基础值 × 12.5 × 异常增伤区 × 灼蚀期望":
    light?"耀变 ＝ 虚曜记录之和 × 耀变倍率 × 异常增伤区 × 灼蚀期望":
    "灼烧 ＝ 火异常基础值 × 0.5 × 跳数 × 异常增伤区 × 灼蚀期望",
    disorder:"紊乱 ＝ 前次异常基础值 × 紊乱倍率 × 紊乱增伤区",
    vortex:"乱流 ＝ 非风异常基础值 × 乱流倍率 × 增伤区 × 灼蚀期望",
    buildup:"积蓄效率 ＝ 有效掌控 × 积蓄效率区 × 积蓄抗性区",
    direct:"流明直伤 ＝ 本人攻击 × 增伤区 × 防御区（100% 倍率）"})[s.metric];
  const sources=[
    {label:name+"技能",url:"https://astravoy.net/zh-Hans/zzz/agents/"+id},
    {label:"高难配队记录",url:"https://astravoy.net/zh-Hans/zzz/team-comps/"+id},
    {label:"异常与防御",url:"https://yuanaruru.com/zzz-wiki/zh-cn/systems/combat/"},
    {label:"紊乱与乱流",url:"https://github.com/ZztIsolation/zzz_calculator/blob/main/docs/modeling.md"},
    {label:"虚曜与异化",url:"https://www.4399.com/pcgame/topic/53681368.html"},
    {label:"驱动盘",url:"https://zzz.gachabase.net/drive-discs/release/3.4.0/20992092?lang=chs"},
    {label:"音擎",url:"https://astravoy.net/zh-Hans/zzz/w-engines"},
    ...team.roster.map(k=>({label:names[k],url:"https://astravoy.net/zh-Hans/zzz/agents/"+(k==="yu"?"nangong-yu":k)}))
  ];
  return {id,name,romanName,roman:id.toUpperCase(),version,element,el:element,type:"异常",title:"攻击力",stat:"atk",
    anomaly:true,armor:false,sun:false,team,fields,settings,conditions,defaults:preset(first),alternate:preset(second),
    evaluate,summary,increments,compare,notes,theme,gaugeTitle:"异常与积蓄对比",previewFormula,
    formula:previewFormula(null,null,conditions),formulaNotes,sources,
    note:"示例参数可改。表中各行独立比较，不能用来预估全队 DPS 或跨角色排名。"};
}
root.PanelModels.push(
  model("velina","Velina","风","3.0",1585,[2900,390,112,2.88,"element"],[3030,367,146,2.16,"pen"]),
  model("remielle","Remielle Dan","流明","3.1",1567,[4000,360,0,0,"main"],[3560,403,0,0,"pen"]),
  model("phoenix","Phoenix","火","3.3",1585,[2980,349,255,0,"element"],[3190,367,219,0,"pen"])
);
})(typeof window==="undefined"?globalThis:window);
