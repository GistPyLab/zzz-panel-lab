/* Single-hit daze and support. Keep the lead's damage and the wearer's damage separate. */
(function(root){
"use strict";
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const round=x=>Math.round(x*1e6)/1e6;
const fmt=(x,n=1)=>Number(x.toFixed(n));
const on=x=>x==="on";
const times=p=>1+p/100;
const num=(key,label,unit,help,max=1000,group="",min=0)=>({key,label,unit,help,max,min,group,symbol:"✦",step:"any",type:"number"});
const choice=(key,label,items,help,group="")=>({key,label,help,group,symbol:"◈",type:"select",
  options:Object.entries(items).map(([value,label])=>({value,label}))});
const toggle=(k,l,h,g="",yes="生效",no="关闭")=>choice(k,l,{on:yes,off:no},h,g);
const levels=(n,u)=>Object.fromEntries(Array.from({length:n+1},(_,i)=>[i,i+" "+u]));
const names={sunbringer:"挽昼",claret:"克拉蕾",sigrid:"希格莉德",pyrois:"佩洛伊斯",severian:"赛维里安",
  yixuan:"仪玄",evelyn:"伊芙琳",lucia:"卢西娅",norma:"诺姆",roxy:"洛克茜",robin:"知更鸟"};
const shared=["claret+rina","sunbringer+robin","claret+robin","sunbringer+rina","sigrid+astra-yao",
  "pyrois+astra-yao","sigrid+sunna","pyrois+sunna","sigrid+rina","yixuan+lucia"];
const rosters={
  norma:[...shared,"evelyn+astra-yao","severian+astra-yao"],
  roxy:[...shared,"severian+astra-yao","severian+sunna","claret+norma"],
  robin:["sunbringer+rina","sunbringer+roxy","sunbringer+norma","claret+rina","claret+roxy","claret+norma","claret+koleda"]
};
// Level 12. The last flag marks Norma attacks eligible for the initial CR conversion.
const skills={
  norma:{tap:["弹幕 · 点按",541.2,1027.1,true],hold:["弹幕 · 长按 2 秒",1248.4,2335.7,true],
    turret:["打靶练习",227.2,390.8,true],ult:["优势火力学说",1189.6,3873.6,true],
    chain:["冲击钻探",297,1506.2,false],assist:["技术压制",499.6,901.8,false]},
  roxy:{spin:["自旋 · 1 秒",695.1,2608.6],special:["劳驾",97.6,102.6],hammer:["恕不远送",106.9,500.8],
    ult:["葬夜安魂曲",1582.3,4263.3],chain:["葬风巨锤",487.3,1805.3]},
  robin:{ex:["震律齐鸣 · 8%",305.8,1036.1],follow:["弦歌相和 · 4%",82.5,280.8],entry:["同歌 · 2%",200.1,338.6]}
};
const title={daze:"单次失衡",stun:"失衡易伤",critGift:"队友暴伤",gain:"主力增幅",defense:"守护加防",hp:"初始生命",
  shield:"单次护盾",cap:"持盾上限",direct:"本人直伤",energy:"每秒回能"};
const units={gain:"%",stun:"%",critGift:"%",direct:"万"};
const equip="当前驱动盘",more="本人面板补充",target="主力面板",enemy="敌人与穿透",combat="战斗条件";
const baseURL="https://astravoy.net/zh-Hans/zzz/";
const critFactor=(c,d,armor)=> (1+clamp(c/100)*d/100)*(1+(armor?clamp(c/100-1)*d/100:0));
const hpBase=8754;
function make(id,romanName,element,version,baseImpact,baseAtk){
  const name=names[id],n=id==="norma",x=id==="roxy",bird=id==="robin";
  const list=rosters[id],leads=[...new Set(list.map(pair=>pair.split("+")[0]))];
  const team=root.PanelTeams(id,false,{choice,toggle,num},{names,list,leads});
  const keys=n?["daze","stun","gain","energy","direct"]:x?["daze","critGift","gain","stun","energy","direct"]:
    ["defense","hp","shield","cap","gain","energy","direct"];
  const disc={
    crit:["暴击率",24,"crit",()=>24],cd:["暴伤",48,"cd",()=>48],
    atk:["攻击",30,"atk",v=>.3*v.white],hp:["生命",30,"hp",()=>.3*hpBase],
    elem:[element+"伤",30],pen:["穿透率",24],impact:["冲击力",18,"impact",()=>baseImpact*.18],
    er:["回能",60,"er",()=>.72]
  };
  const slots={four:["crit","cd","atk"],five:["elem","pen","atk"],six:["impact","er","atk"]};
  if(bird)for(const k in slots)slots[k].unshift("hp");
  const slotName={four:"4",five:"5",six:"6"};
  const discLabel=k=>disc[k][0]+" +"+disc[k][1]+"%";
  const defaults={atk:bird?1680:n?2250:2180,white:baseAtk,crit:bird?25:n?94:76,cd:bird?78:n?105:120,
    er:bird?1.44:n?1.44:3.12,impact:bird?90:n?125.08:100,four:bird?"hp":"crit",five:bird?"hp":"elem",six:bird?"hp":n?"impact":"er",
    gear:bird?"morph":n?"2":"active",set:"none",dmg:0,extraPen:0,flat:18,extraCrit:0,
    ...(bird?{hp:27300}:{dazeUp:0,impactUp:0}),...(n?{stacks:"10",sheer:0}:{})};
  const alternate={...defaults,...(n?{crit:86,cd:132,impact:106,er:2.16,five:"pen",six:"er"}:
    x?{crit:69,cd:139,er:2.4,impact:118,five:"pen",six:"impact"}:{hp:24674,er:2.16,six:"er",crit:30,cd:68})};
  const fields=[
    ...(bird?[num("hp","初始生命","","局外最大生命，含音擎高级属性和驱动盘，排除局内被动。",100000)]:
      [num("impact","初始冲击力","","局外面板已含冲击盘。排除战斗中的固定冲击与被动。",1000)]),
    num("er","初始回能","/秒","局外每秒能量自动回复，含音擎与驱动盘。60% 回能盘相当于 +0.72/秒。",20),
    ...(!bird?[num("crit","初始暴击率","%","只填局外数值，绯月银棺的局内暴击另计。",500)]:[]),
    num("atk","初始攻击","","完整局外攻击。换盘计算按本人基础攻击加减。",50000),
    ...Object.keys(slots).map(k=>choice(k,slotName[k]+" 号盘",
      {...Object.fromEntries(slots[k].map(t=>[t,discLabel(t)])),other:"其他 / 空位"},
      "选择当前主属性。攻击、双暴、回能、生命和冲击已含在局外值中，属性伤害和穿透自动加入。",k==="six"?"":equip)),
    choice("gear","音擎被动",n?{none:"不计",0:"首席跟班 · 0 层",1:"首席跟班 · 1 层",2:"首席跟班 · 2 层"}:
      x?{none:"不计",idle:"绯月银棺 · 未触发",active:"绯月银棺 · 已触发"}:
      {none:"不计",morph:"正版变身器 · 一阶",morph5:"正版变身器 · 五阶",0:"星韵流彩 · 仅盾",1:"星韵流彩 · 1 层",2:"星韵流彩 · 2 层"},
      n?"首席跟班一阶，固定冲击 +30，火抗无视 15%，每层全队增伤 12.5%。":x?"绯月银棺一阶，局内暴击 +24%，无视风抗 15%。触发后自身失衡值 +16%，其他队友增伤 20%。":
      "星韵流彩一阶护盾量及护盾锐暴伤害 +15%，追加每层全队增伤 8.5%。正版变身器的局内生命只加成重击。",bird?"":equip),
    choice("set","驱动套装",bird?{none:"未计入",rabbit1:"雪兔 · 1 层",rabbit2:"雪兔 · 2 层",rabbit3:"雪兔 · 3 层",punk:"原始朋克 · 已触发"}:
      {none:"未计入",king2:"山大王 · 2 件",king:"山大王 · 4 件触发",jazz:"摇摆爵士 · 4 件触发",voice:"静听嘉音 · 主力 3 层"},
      bird?"雪兔每层增伤 6%，最多 3 层。原始朋克触发后 +15%。":"山大王 2 件提升 6% 失衡值，4 件生效时依暴击率提高全队暴伤 15% 或 30%，不能转为锐暴。静听嘉音只计算主力快速支援入场。",equip),
    ...(n?[choice("stacks","技术鸿沟",levels(10,"层"),"每半秒最多新增一层。实际层数由命中和时间决定，换盘不会自动加层。",equip),
      num("sheer","其他贯穿力","","排除卢西娅已提供的贯穿力。",5000,more)]:[]),
    ...(bird?[num("crit","初始暴击率","%","局外数值，仅影响本人直伤。",500,more)]:[
      num("dazeUp","额外失衡值","%","手动补充未计入的失衡值增益。",500,more),
      num("impactUp","局内冲击提升","%","局外冲击力的百分比，不含已选被动。",500,more)]),
    num("white","基础攻击","","角色与音擎白值之和，只用于换盘及攻击词条估算。",10000,more),
    num("cd","初始暴击伤害","%","已含 4 号盘，排除战斗中生效的暴伤。",1000,more),
    num("extraCrit","局内额外暴击","%","排除自动计入的暴击。",500,more),
    num("dmg","额外增伤","%","不含 5 号盘、已选技能和套装。",1500,more),
    num("extraPen","额外穿透率","%","不含 5 号盘与丽娜。",100,more),
    num("flat","穿透值","","固定穿透，不是百分比。",5000,more)
  ];

  const conditions={...team.defaults,squad:list[0],metric:keys[0],action:Object.keys(skills[id])[0],
    window:"on",link:"auto",leadDmg:90,leadCrit:85,leadCd:155,armorCrit:172,sharp:175,leadDef:2600,
    enemyDef:953,shred:0,resist:0,stunBase:150,
    ...(n?{salvo:"on",back:"off"}:{}),...(x?{infusion:"match",weather:"on"}:{}),...(!n?{normaStacks:"10"}:{}),
    ...(bird?{song:"beat",songLevel:"12",anthem:"on",rina:"near"}:{resDaze:0,taken:0})};
  const settings=[
    choice("metric","判优项目",Object.fromEntries(keys.map(k=>[k,title[k]])),"选择一个项目判优。词条与主属性换盘结果同步切换。"),
    choice("action",bird?"护盾来源":"测试招式",Object.fromEntries(Object.entries(skills[id]).map(([k,a])=>[k,a[0]])),
      bird?"相同技能下比较单次授盾和个人直伤，按特殊技 12 级倍率。":"相同招式下比较失衡和直伤。技能倍率按 12 级。"),
    n?toggle("salvo","嗯呢弹幕","仅在额外能力激活且弹幕持续时提供增益。","","弹幕期间","未覆盖"):
      x?choice("infusion","属性增益",{match:"风＋对应属性",wind:"仅风属性",off:"未触发"},"浸染、净化或风化刷新后 50 秒内的属性增益。"):
      choice("song","守护咏叹",{beat:"重音节拍",normal:"常规协奏",off:"未覆盖"},"仅控制加防，结束协奏后保留 15 秒。"),
    ...(n?[toggle("back","后台回能","一阶首席跟班非当前角色时每秒回能 +0.4。",combat,"后台","前台")]:[]),
    ...(x?[toggle("weather","风化已生效","按洛克茜额外能力，对风及浸染对应属性的直接伤害额外提升 8%。",combat)]:[]),
    ...(!n?[
      {...choice("normaStacks","技术鸿沟",levels(10,"层"),"每层额外提供 3 个百分点失衡易伤。","诺姆"),member:"norma"}]:[]),
    ...(!bird?[
      choice("link","额外能力",{auto:"随配队",on:"手动开启",off:"关闭"},n?"强攻、命破或同阵营队友。":"强攻、命破或锋御队友。",combat),
      num("resDaze","敌方失衡抗性","%","失衡值乘以一减抗性。",100,combat,-100),
      num("taken","受到失衡值提升","%","敌方受到的失衡值提升，独立于自身失衡增益。",1000,combat)
    ]:[
      choice("songLevel","加防技能等级",Object.fromEntries(Array.from({length:16},(_,i)=>[i+1,"Lv. "+(i+1)])),"只改变守护咏叹的每档加防和上限。本人直伤固定用 12 级技能对比。",combat),
      toggle("anthem","激昂咏叹","获得和鸣护盾后，全队增伤 20%，持续 20 秒。",combat)
    ]),
    toggle("window","主力出手时机","只影响主力增幅。单次失衡和本人直伤统一按目标未失衡时测算。",combat,"失衡期间","平时"),
    num("stunBase","基础失衡易伤","%","不含已勾选角色的易伤，例如 150%。",1000,combat,100),
    num("leadDmg","主力已有增伤","%","不含已勾选的两名队友提供的增益。",2000,target),
    num("leadDef","锋御防御力","","主力局外防御及本身增益之和。",50000,target,1),
    num("armorCrit","锋御局内暴击","%","填已计入自身暴伤转化的战斗暴击率。两次锐暴判定各自上限 100%。",500,target),
    num("sharp","自身锐暴伤害","%","示例 175% 已含主力自身的 25% 锐暴伤害增益。",1000,target),
    num("leadCrit","常规局内暴击","%","强攻或命破角色，排除本页已计入的增益。",500,target),
    num("leadCd","自身暴击伤害","%","强攻或命破角色，排除本页已计入的增益。",1000,target),
    ...team.fields,
    num("enemyDef","敌方防御","","953 为演示值。",100000,enemy),
    num("shred","减防与无视","%","除已计入技能以外的敌方减防与无视防御。",100,enemy),
    num("resist",element+"属性抗性","%","目标对本人属性的抗性，未扣除音擎无视抗性。",100,enemy,-100)
  ];
  Object.assign(team.hints,{
    [equip]:"填写已穿的主属性。换盘先减原主属性，再加替换项。穿透率、属性伤害由 5 号盘选择自动加入。音擎只计被动，高级属性应已包含在局外面板。",
    [more]:"输入局外值。额外增伤、穿透和暴击均排除已勾选的效果。基础攻击按实际音擎白值调整。",
    [target]:"队伍第一位为主力。锋御用防御力与两次锐暴期望，其他主力用常规双暴。换队后请按实际面板调整，不含本页已选队友加成。",
    [combat]:bird?"协奏期间及结束后 15 秒加防。获得护盾后 20 秒增伤。两种增益可分别设置。":
      "测试招式统一按目标尚未失衡计算。主力出手时机只影响主力增幅。预设队伍均满足额外能力条件。",
    [enemy]:"仅影响本人直伤。60 级防御基数 794，先计算减防和无视，再计算百分比与固定穿透。",
    "知更鸟":"协奏加防最高 10 档。额外能力给击破角色 800 攻击，该加攻与协奏状态独立。"
  });
  // Gear effects are incremental to other team members' active sets, so equal sets never stack.
  function evaluate(v,s){
    const active=team.members(s),lead=active[0];
    const armor=lead==="sunbringer"||lead==="claret"||(!lead&&bird);
    const party=team.calculate(s,false),ally=team.calculate(s,armor);
    const leadName=names[lead]||(armor?"示例锋御":"示例强攻");
    const linked=s.link==="on"||(s.link==="auto"&&active.length>0);
    const skill=skills[id][s.action],gun=n&&v.gear!=="none",coffin=x&&v.gear!=="none";
    const lit=coffin&&v.gear==="active",star=bird&&["0","1","2"].includes(v.gear);
    const crit=v.crit+v.extraCrit+party.crit+(coffin?24:0);
    const stacks=n&&linked?Number(v.stacks):0,stunBonus=stacks*3+(x&&linked?30:0);
    const otherStun=active.includes("norma")?3*Number(s.normaStacks):active.includes("roxy")?30:0;
    const stun=s.stunBase+otherStun+stunBonus,extension=stunBonus||otherStun?2:0;
    const isWind=lead==="severian",match=s.infusion==="match"||isWind;
    const infused=x&&s.infusion!=="off",gift=infused?Math.min(100,crit)*.4:0;
    const critGift=match?gift*(armor ? .5 : 1):0;
    const windExposure=x&&on(s.weather)&&linked?8:0;
    const salvo=n&&linked&&on(s.salvo);
    const normCrit=n?clamp(v.crit-50,0,50):0;
    const ticks=x?clamp(Math.floor(round((v.er-1.2)*100)),0,192):0;
    const energy=v.er+(gun&&on(s.back) ? .4 : 0);
    const impact=v.impact*times(v.impactUp||0)+ticks*.4+(gun?30:0);
    const dazeBonus=(v.dazeUp||0)+(skill[3] ? .8*normCrit : 0)+(lit?16:0)+(v.set.startsWith("king")?6:0);
    const daze=impact*skill[1]/100*times(dazeBonus)*times(-(s.resDaze||0))*times(s.taken||0);
    const hp=bird?v.hp:0,steps=clamp(Math.floor(round((hp-16000)/1000)),0,10);
    const point=bird?(44+3*Number(s.songLevel))*(s.song==="beat"?1.25:1):0;
    const defense=bird&&s.song!=="off"?steps*point:0;
    const cap=hp*.12,shield=bird?Math.min(cap,hp*({ex:.08,follow:.04,entry:.02})[s.action]*(star?1.15:1)):0;
    const ownDmg=(salvo?20:0)+(gun?12.5*Number(v.gear):0)+(bird&&on(s.anthem)?20:0)+(star?8.5*Number(v.gear):0);
    const set=(key,amount,kind="dmg")=>Math.max(0,amount-(party.sources.find(r=>r.source===key)?.values[kind]||0));
    const king=v.set==="king"?set("山大王",crit>=50?30:15,"cd"):0;
    const sharedSet=v.set.startsWith("rabbit")?6*Number(v.set.slice(-1)):v.set==="jazz"?set("摇摆爵士",15):v.set==="punk"?set("原始朋克",15):0;
    const leadSet=v.set==="voice"?set("静听嘉音",24):0;
    const dmgGift=ownDmg+sharedSet+leadSet+(lit?20:0)+(x&&isWind?30:0);
    const cdGift=critGift+(armor?(star?15:0):king);
    const c=armor?s.armorCrit:s.leadCrit,d=(armor?s.sharp+ally.sharp:s.leadCd+ally.cd);
    const leadDefense=s.leadDef+ally.def;
    // Compare the same lead with the same third teammate. Only this agent's support varies.
    const leadBoost=(armor?1+defense/leadDefense:1)*times(ally.dmg+s.leadDmg+dmgGift)/times(ally.dmg+s.leadDmg)
      *critFactor(c,d+cdGift,armor)/critFactor(c,d,armor)
      *(on(s.window)?stun/(s.stunBase+otherStun):1)*times(match?windExposure:0);
    const gain=(leadBoost-1)*100;
    const power=v.atk*times(party.rate)+party.atk+ticks*5+(salvo?870:0)+
      (n?Math.min(1200,(v.sheer+party.sheer)*1.25):0)+(active.includes("robin")?800:0);
    const cd=v.cd+party.cd+normCrit*1.7+gift+king;
    const dmg=v.dmg+party.dmg+ownDmg+sharedSet+(v.five==="elem"?30:0)+(x&&linked?80:0);
    const pen=Math.min(100,v.extraPen+party.pen+(v.five==="pen"?24:0));
    const residual=Math.max(0,s.enemyDef*clamp(1-(s.shred+party.shred)/100)*clamp(1-pen/100)-v.flat);
    const mitigation=794/(794+residual);
    const combatHP=hp*(v.gear==="morph"?1.08:v.gear==="morph5"?1.125:1);
    const direct=(power*skill[2]/100+(bird&&s.action==="ex"?1.4*combatHP:0))*times(dmg)*critFactor(crit,cd,false)
      *mitigation*times(-s.resist+(gun||coffin?15:0))*times(windExposure)/10000;
    const values={hp,defense,cap,shield,daze,stun,critGift,direct,gain,energy};
    // A gain of 20% represents 120% of the same lead's original damage.
    const rows=keys.map(key=>({key,value:values[key],basis:key==="gain"?100+values[key]:values[key],label:key==="critGift"&&armor?"队友锐暴":title[key],unit:units[key]||""}));
    const currentRow=rows.find(r=>r.key===s.metric)||rows[0];
    return {...values,score:currentRow.value,basis:currentRow.basis,unit:currentRow.unit,current:currentRow.label,rows,party,ally,armor,leadName,
      leadDefense,crit,impact,power,cd,dmg,pen,mitigation,stunBonus,extension,dazeBonus,stacks,ticks,normCrit,
      point,steps,dmgGift,cdGift,exposure:match?windExposure:0,skill,linked};
  }

  function summary(v,s,e){
    const row=(label,value,unit="",digits=1)=>({label,value,unit,digits});
    const common=[row("局内攻击",e.power,"",0),row("局内暴击",e.crit,"%"),row("穿透率",e.pen,"%")];
    if(bird)return [row("加防档位",e.steps," / 10",0),row("距满档",Math.max(0,26000-v.hp),"",0),
      row("主力防御",e.leadDefense+e.defense,"",0),row("授予增伤",e.dmgGift,"%"),row("授予锐暴",e.cdGift,"%"),
      {label:"自回 40 能量",text:e.energy>0?fmt(40/e.energy)+" 秒":"—"}];
    return [row("局内冲击",e.impact,"",2),row("失衡加成",e.dazeBonus,"%"),...common,
      n?row("技术鸿沟",e.stacks," 层",0):row("回能转冲击",e.ticks*.4)];
  }
  function notes(s,e,b=e){
    const duo=(f,u)=>f(e)+(f(e)===f(b)?"":" / "+f(b))+u;
    if(s.metric==="gain")return "保留另一位队友。增幅相差 "+Math.abs(e.gain-b.gain).toFixed(2)+" 个百分点，领先幅度按"+e.leadName+"同一招式的总伤害计算。";
    if(bird)return "初始生命 26,000 加防满档，护盾继续成长。"+e.leadName+"的增幅按"+(s.song==="beat"?"重音节拍":s.song==="normal"?"常规协奏":"无加防")+"计算。回能时间只计自回。";
    const stun="失衡延长 "+duo(z=>z.extension," 秒")+"。";
    if(n)return "技术鸿沟每层提高 3 个百分点，"+stun+(e.skill[3]?"初始暴击超过 50% 提升本招失衡值。":"本招不享受暴击转失衡。");
    return "回能 3.12 转化满档。"+e.leadName+(e.armor?"吃锐暴":"吃暴伤")+"，局内暴击 100% 达上限。"+stun;
  }
  function compare(v,s,slot){
    const old=disc[v[slot]],current=evaluate(v,s);
    const base={...v};
    if(old?.[2]){
      base[old[2]]=round(base[old[2]]-old[3](v));
      if(base[old[2]]<0)return {error:"面板低于已选主属性，请检查方案的 "+slotName[slot]+" 号盘和局外数值。"};
    }
    const rows=slots[slot].map(key=>{
      const candidate={...base,[slot]:key};
      const [, ,prop,amount]=disc[key];
      if(prop)candidate[prop]=round(base[prop]+amount(v));
      const e=evaluate(candidate,s);
      const detail=slot==="six"&&s.metric!=="energy"?
        ("回能 "+fmt(e.energy,2)+"/秒"+(bird?" · "+e.steps+" 档":"")):
        s.metric==="direct"?(bird?"加防 "+fmt(e.defense):"失衡 "+fmt(e.daze)):
        "直伤 "+e.direct.toFixed(2)+" 万";
      return {key,score:e.score,basis:e.basis,unit:e.unit,label:discLabel(key),detail,values:e,selected:key===v[slot]};
    });
    const peak=Math.max(...rows.map(r=>r.score));
    const bestBasis=Math.max(...rows.map(r=>r.basis));
    for(const r of rows){
      r.best=peak-r.score<1e-7;
      r.relative=peak>0?100*r.basis/bestBasis:0;
    }
    const label=rows.every(r=>r.best)?"持平":rows.filter(r=>r.best).map(r=>disc[r.key][0]).join(" / ");
    const cross=rows.every(r=>r.best)&&s.metric!=="direct"?
      (slot==="six"&&s.metric!=="energy"?"此项持平，可再比较每秒回能。":"此项持平，可切换到本人直伤。"):
      "按"+current.current+"判优，原盘 "+(old?old[0]:"其他")+"。";
    return {rows,peak,label,cross};
  }
  const rolls=[["暴击率","+2.4%","crit",()=>2.4],["暴击伤害","+4.8%","cd",()=>4.8],
    ["攻击力","+3%","atk",v=>v.white*.03],["固定攻击","+19","atk",()=>19],["穿透值","+9","flat",()=>9]];
  if(bird)rolls.unshift(["生命值","+3%","hp",()=>hpBase*.03],["固定生命","+112","hp",()=>112]);
  const increments=rolls.map(([label,detail,key,add])=>({label,detail,apply:v=>({...v,[key]:v[key]+add(v)})}));
  const formulae={daze:"失衡值 ＝ 冲击力 × 招式倍率 × 失衡加成 × 抗性区",
    stun:n?"失衡易伤 ＝ 基础倍率 ＋ 技术鸿沟层数 × 3%":"失衡易伤 ＝ 基础倍率 ＋ 队友增益 ＋ 额外能力",
    critGift:"局内暴击率 × 0.4（常规）或 × 0.2（锋御）",
    gain:"主力增幅 ＝ 加入当前辅助后的期望 ÷ 原期望 − 1",
    defense:"守护加防 ＝ 生命档位 × 每档防御 × 节拍倍率",
    hp:"初始生命 ＝ 基础生命 × (1 ＋ 生命加成) ＋ 固定生命",
    shield:"单次护盾 ＝ 初始生命 × 技能比例 × 护盾加成",
    cap:"每人持盾上限 ＝ 初始最大生命 × 12%",
    direct:"本人直伤 ＝ 招式基础伤害 × 暴击期望 × 增伤区 × 防抗区",
    energy:n?"每秒回能 ＝ 初始回能 ＋ 音擎后台回复":"每秒回能 ＝ 1.2 × (1 ＋ 局外回能加成)"};
  function previewFormula(a,b,s){return formulae[s.metric];}
  const formulaNotes=[
    "默认 60 级、核心 F、零影、招式 12 级。每一行独立比较，点击行名可同步切换评分、词条与换盘目标。固定效果不随面板改变，出现持平是正常的。",
    ...(bird?[
      "守护咏叹按初始最大生命超过 16,000 的完整千点计，最多 10 档。每档增加 44 + 3 × 特殊技等级点防御。以重音节拍进入协奏时乘 1.25。12 级技能提供至多 800 或 1,000 防御。",
      "万籁与我同歌、弦歌相和、震律齐鸣分别按初始生命的 2%、4%、8% 授盾。单次按空盾测算，每人独立累计，上限为初始生命的 12%。护盾持续 15 秒，最多累加至 60 秒。震律齐鸣需 40 能量，弦歌相和最多每 10 秒发动一次。",
      "激昂咏叹在获得护盾后提供 20% 增伤。与锋御或击破同队时，开场获得 3,000 喧响值，击破队友得到 800 攻击。终结技给锋御回复 20 点锐能，均不折算为主力增幅。"
    ]:[
      "单次失衡为未失衡目标受到的失衡值，未换算成百分比进度。用局内冲击 × 所选招式失衡倍率 × (1 + 失衡加成) × (1 − 失衡抗性) × (1 + 受到失衡值提升)。同一动作可比较效率，不外推整轮失衡次数。",
      n?"初始暴击率 50% 至 100% 区间，每多 1 个百分点提供 1.7% 暴伤及 0.8% 失衡值。失衡加成只覆盖特殊技、强化特殊技和终结技。贯穿力 × 1.25 转攻击，上限 1,200。嗯呢弹幕使用破甲弹头，点按失衡倍率 541.2%，延长每秒增加 353.6 个百分点。":
        "初始回能超过 1.20 后，每满 0.01 增加 5 攻击和 0.4 冲击，分别封顶 960 和 76.8。自旋按持续 1 秒计算，不包含滑行及收尾。恕不远送只计算锤击。",
      n?"技术鸿沟每 0.5 秒最多叠 1 层，最多 10 层，每层提高 3 个百分点失衡易伤。任意层数延长失衡 2 秒。弹幕期间额外能力提供 870 攻击和全队 20% 增伤。":
        "浸染、净化或风化刷新后的对应属性和风属性吃到暴伤，常规上限 40%，锋御锐暴伤害上限 20%。风化的额外直伤加成只单列洛克茜提供的 8%，省略风化本身的共同系数。额外能力提供本人 80% 增伤、目标 30 个百分点失衡易伤与 2 秒延长。延长效果不叠加。"
    ]),
    "主力增幅以同一位主力、同一个第三人、相同出手时机为基准，只移除当前角色提供的增益。普通暴击期望为 1 + 暴击率 × 暴伤。锋御按防御力与两次独立锐暴期望相乘，暴击率分别取前 100% 及后 100%。同区增伤加算。失衡期间按最终易伤与原易伤之比计，延长秒数不折算为伤害。选择主力增幅时，领先幅度、换盘建议和副词条收益均按实际期望之比计算。例如增幅从 20% 到 26%，相差 6 个百分点，伤害提高 5%。",
    "本人直伤按同招式、未失衡、无额外减伤的命中期望估算，单位为万。每次用攻击 × 技能倍率"+(bird?"，震律齐鸣另加局内最大生命的 140%":"")+"，再乘暴击期望、增伤、防御和抗性区。防御倍率 = 794 ÷ (794 + 剩余防御)。",
    "换盘只改变一块满级 S 盘主属性，固定副词条、套装与当前触发状态。输入已穿盘的完整局外面板。元素伤害、穿透率由 5 号位另加，回能盘增加 0.72/秒。冲击按白值 "+baseImpact+" 换算。"+(bird?"生命按白值 8,754 换算。":"")+"游戏面板取整可能使临界档位相差一点。"
  ];
  const sources=[{label:name+"技能与倍率",url:baseURL+"agents/"+id},
    {label:"满级属性",url:"https://yuanaruru.com/zzz-wiki/zh-cn/agents/"+id+"/"},
    {label:"配队参考",url:bird?"https://www.miyoushe.com/zzz/article/80116477":baseURL+"team-comps/"+id},
    {label:"挽昼配队",url:"https://www.miyoushe.com/wd/article/79948802"},
    {label:"战斗机制",url:"https://yuanaruru.com/zzz-wiki/zh-cn/systems/combat/"},
    {label:"驱动盘属性",url:"https://yuanaruru.com/zzz-wiki/zh-cn/systems/drive-disc-stats/"},
    {label:"音擎",url:baseURL+"w-engines"},
    ...team.roster.filter(k=>!leads.includes(k)).map(k=>({label:team.names[k],url:baseURL+"agents/"+k}))];
  const theme={...root.PanelModels[0].theme,thumbnail:"assets/art/"+id+"-avatar-v9.webp",
    portrait:"assets/art/"+id+"-portrait-v9.webp",portraitFallback:""};
  return {id,name,version,romanName,roman:id.toUpperCase(),el:element,element,type:bird?"防护":"击破",
    support:true,armor:false,sun:false,gaugeTitle:bird?"生存与辅助对比":"失衡与增益对比",title:bird?"生命值":"冲击力",stat:bird?"hp":"impact",
    theme,team,settings,conditions,fields,defaults,alternate,summary,evaluate,compare,notes,increments,previewFormula,
    formula:formulae[keys[0]],formulaNotes,sources,note:"配队和面板均为可调整的示例。更换队友后请校对主力数值和增益覆盖。单次对比不代表全队循环输出。"};
}
root.PanelModels.push(make("norma","Norma","火","3.0",106,1475),
  make("roxy","Roxy","风","3.2",100,1454),make("robin","Robin","以太","3.4",90,1344));
})(typeof window==="undefined"?globalThis:window);
