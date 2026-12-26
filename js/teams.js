/* A preset selects two teammates. Only active members can contribute. All buffs
   describe the same attack window for both builds, not rotation averages. */
(function(root) {
"use strict";
const pairs={
  claret:["roxy+rina","koleda+rina","norma+rina","trigger+rina","roxy+robin",
    "norma+robin","rina+robin","koleda+robin","trigger+nicole"],
  sigrid:["dialyn+astra-yao","norma+astra-yao","norma+sunna","dialyn+sunna",
    "roxy+astra-yao","roxy+sunna","norma+rina","dialyn+rina"],
  severian:["roxy+sunna","roxy+astra-yao","norma+astra-yao","dialyn+astra-yao",
    "norma+sunna","dialyn+sunna","roxy+rina"],
  pyrois:["norma+astra-yao","dialyn+astra-yao","roxy+astra-yao","dialyn+sunna",
    "norma+sunna","roxy+sunna","norma+rina","astra-yao+nicole","trigger+astra-yao","anby+nicole"]
};
const allyNames={rina:"丽娜",robin:"知更鸟",roxy:"洛克茜",koleda:"珂蕾妲",norma:"诺姆",
  trigger:"扳机",nicole:"妮可",dialyn:"琉音","astra-yao":"耀嘉音",sunna:"千夏",anby:"安比"};
const supporting=["lucia","rina","astra-yao","sunna","nicole"];
const on=x=>x==="on";
const descriptions={
  norma:"嗯呢弹幕期间增伤 20%。一阶首席跟班按强化特殊技造成火伤后的层数计算。技术鸿沟至多增加 30% 失衡易伤，换盘时约去。",
  roxy:"输入含音擎的战斗暴击率。须已触发对应属性浸染、净化或风化刷新，增益持续 50 秒。风化易伤与失衡易伤另区约去。",
  koleda:"消耗熔炉升温后 40 秒内增伤 35%，爆破作业另加锐暴伤害 12%。未觉醒时两项均关闭。此处按常规招式计算，不含失衡连携专属效果。",
  trigger:"索魂影眸在电属性追加攻击命中后减防 5 秒。扳机提高的失衡易伤在同招式换盘时约去。",
  dialyn:"强化特殊技或终结技触发好评如潮，增伤 40%。昨夜来电按一阶叠满计算。失衡易伤在换盘时约去。",
  "astra-yao":"咏叹华彩提供增伤和暴伤，消耗能量追加震音后另给入场角色固定攻击，满核心上限 1,200。玲珑妆匣按一阶生效层数计算。",
  sunna:"天使协律取千夏初始攻击的 30%，最多 1,050。妄想重奏另加 50。猫的凝视减防需一影。思络成歌按一阶叠层，满层另加 10% 攻击。",
  rina:"满核心，局外穿透率不含潜能的 1.6%。近人偶指一影以上且相距 10 米内。人偶离场时关闭共享。",
  robin:"初始生命按完整千点计，26,000 封顶。12 级特殊技提供 800 或 1,000 防御，协奏关闭时整组不计。",
  nicole:"满核心，强化子弹或能量场命中后减防 40%，持续 3.5 秒。六影每层加 1.5% 暴击率。聚宝箱按触发后的 2 秒计算。",
  anby:"安比负责击破。普通失衡倍率在换盘时约去，可单独设置她提供的驱动盘增益。"
};
function setup(id,armor,{choice,toggle,num},presets={}){
  const names={...allyNames,...presets.names};
  const sun=id==="sunbringer",wind=id==="severian",claret=id==="claret",ether=id==="pyrois";
  const list=presets.list||pairs[id]||[], labels={off:"手动 / 未选队友"};
  for(const pair of list)labels[pair]=pair.split("+").map(k=>names[k]).join(" + ");
  const roster=sun?["rina","robin"]:[...new Set(list.flatMap(p=>p.split("+")))];
  const defaults={},fields=[],hints={},levels=Object.fromEntries(Array.from({length:16},(_,i)=>[i+1,"Lv. "+(i+1)]));
  function add(value,field,member){
    defaults[field.key]=value;
    fields.push(member?{...field,member,group:names[member]}:field);
  }
  if(!sun)add("off",choice("squad","常用配队",labels,"只启用所选两位队友的设置。手动补充项始终保留，请排除已计入的加成。","常用配队"));
  for(const k of roster){
    if(presets.leads?.includes(k))continue;
    hints[names[k]]=descriptions[k];
    const select=(key,label,options,help,value="0")=>add(value,choice(key,label,options,help),k);
    const flag=(key,label,yes,help,value="off",no="未生效")=>add(value,toggle(key,label,help,"",yes,no),k);
    const number=(key,label,unit,help,max,value)=>add(value,num(key,label,unit,help,max),k);
    const stacks=(key,label,amount,help)=>select(key,label,{0:"未计入",1:"1 层 +"+amount+"%",2:"2 层 +"+(amount*2)+"%"},help);
    switch(k){
      case "lucia":
        hints[names[k]]="满核心、12 级特殊技。按破暗与长夜诗篇生效期间计算。每 200 点生命提升 7.4 贯穿力。";
        flag("luciaActive","破暗与长夜诗篇","已生效","全队贯穿力上限 900，暴伤 +30%。","on");
        number("luciaHp","卢西娅初始生命","","24,000 达到上限。",100000,24000);
        break;
      case "rina":
        select("rina","穿透共享",{off:"未生效",base:"基础 / 范围外",near:"1 影以上 · 近人偶"},"满核心，基础共享上限 30%。一影以上、人偶 10 米内按 130% 计算。",sun?"off":"base");
        number("rinaPen","丽娜局外穿透率","%","不含潜能在局内提供的 1.6%。满配示例为 70.4%。",100,70.4);
        flag("potential",presets.leads?"潜能转化":armor?"穿透转防御":"穿透转攻击","潜能生效","共享期间，丽娜自身穿透率 +1.6%，每 1% 提供"+(presets.leads?" 给锋御 6.5 防御，最多 468。其余角色 8 攻击，最多 576。":armor?" 6.5 防御，最多 468。":" 8 攻击，最多 576。"),"on","未解锁");
        if(claret||presets.leads)flag("shock","场上有感电目标","电伤 +10%","克拉蕾可触发丽娜的额外能力。场上存在感电敌人时生效。");
        select("cradle","啜泣摇篮",{0:"未计入","10":"一阶 · 初始 +10%","20.2":"一阶 · 满层 +20.2%"},"人偶在场时按选定层数计算，其他层数可手填共用增伤。");
        break;
      case "robin":
        select("robin","守护咏叹",{off:"未生效",normal:"常规协奏",beat:"重音节拍 · 强化"},"重音节拍使防御加成及上限提高 25%。",sun?"off":"beat");
        number("hp","知更鸟初始生命","","超过 16,000 的完整千点，26,000 封顶。",100000,26000);
        select("skill","特殊技等级",levels,"每档防御 = 44 + 3 × 等级。","12");
        flag("shield","激昂咏叹","增伤 +20%","获得和鸣护盾时的增伤，按覆盖期计算。","on");
        select("birdGear","星韵流彩",{off:"未装备",shield:"一阶 · 仅护盾",one:"一阶 · 追加 1 层",two:"一阶 · 追加 2 层"},"一阶护盾锐暴伤害 +15%，追加攻击每层增伤 8.5%。","off");
        select("rabbit","雪兔梦游仙境",{0:"未计入",1:"1 层 +6%",2:"2 层 +12%",3:"3 层 +18%"},"只计已触发的 4 件套层数。");
        break;
      case "roxy":
        flag("infused","对应属性增益","已触发 · 50 秒","洛克茜每 1% 暴击率提供"+(armor?" 0.2% 锐暴伤害，最多 20%。":" 0.4% 暴击伤害，最多 40%。"),"on");
        number("roxyCrit","洛克茜暴击率","%","输入增益触发时的暴击率，含音擎提供的暴击。",500,100);
        flag("roxyGear","绯月银棺","一阶增伤 +20%","强化特殊技造成风属性伤害后生效。");
        if(wind)hints[names[k]]+=" 同队时另触发赛维里安的 30% 风队友增伤。";
        break;
      case "koleda":
        flag("furnace","熔炉升温","潜能增伤 +35%","潜能觉醒后，消耗熔炉升温的 40 秒内生效。","on");
        flag("blast","爆破作业","潜能锐暴 +12%","解锁此项潜能后，锋御角色锐暴伤害提升。","on");
        break;
      case "norma":
        flag("barrage","嗯呢弹幕","增伤 +20%","队中有强攻或同阵营克拉蕾，按弹幕期间计算。","on");
        stacks("normaGear","首席跟班",12.5,"一阶，强化特殊技造成火伤时叠层，最多 2 层。");
        break;
      case "trigger":
        select("gaze","索魂影眸",{0:"未计入",25:"一阶减防 25%",40:"五阶减防 40%"},"电属性追加攻击后 5 秒的减防。同名效果不可叠加。");
        break;
      case "dialyn":
        flag("reviews","好评如潮","增伤 +40%","队伍中有强攻，按强化特殊技或终结技增益期间计算。","on");
        flag("dialynGear","昨夜来电","一阶暴伤 +30%","强化特殊技造成物理伤害叠至 3 层后生效。");
        break;
      case "astra-yao":
        select("aria","咏叹华彩",{off:"未生效",sing:"仅演唱",entry:"演唱 + 震音入场"},"演唱提供增伤与暴伤，震音入场另加固定攻击。","entry");
        number("astraAtk","耀嘉音初始攻击","","满核心，按初始攻击力的 35% 计算，最多 1,200。",50000,3500);
        select("astraSkill","特殊技等级",levels,"增伤为 8 + 等级，暴伤为 7 + 1.5 × 等级，单位均为百分比。","12");
        flag("astraM2","二影强化","攻击上限 1,600","震音转化系数再加 19 个百分点，攻击力上限额外提高 400。");
        stacks("astraGear","玲珑妆匣",10,"一阶，消耗至少 25 点能量时叠层，最多 2 层。");
        break;
      case "sunna":
        flag("chorus","天使协律","固定攻击","千夏初始攻击的 30%，最多 1,050。","on");
        number("sunnaAtk","千夏初始攻击","","3,500 攻击时达到上限。",50000,3500);
        flag("veil","妄想重奏","攻击 +50","以太帷幕生效期间另加 50 点攻击。","on");
        select("cat","一影 · 猫的凝视",{0:"未计入",1:"1 层减防 7%",2:"2 层减防 14%",3:"3 层减防 21%"},"一影触发命中时每层减防 7%，各持续 40 秒。");
        flag("sunnaM2","二影 · 帷幕内","攻击 +10%","二影且千夏处于任意以太帷幕内时开启。");
        stacks("sunnaGear","思络成歌",12.5,"一阶，强化特殊技造成物理伤害时叠层，2 层另加 10% 攻击。");
        break;
      case "nicole":
        flag("field","强化弹 / 能量场","减防 40%","命中后 3.5 秒内减防。"+(ether?"同时提供 25% 以太增伤。":""),"on");
        if(ether)hints[names[k]]+=" 减防生效时同步计入 25% 以太伤害。";
        select("nicoleM6","六影 · 暴击",Object.fromEntries(Array.from({length:11},(_,i)=>[i,i?i+" 层 +"+(i*1.5)+"%":"未计入"])),"能量场伤害每层加 1.5% 暴击率，最多 10 层。");
        select("vault","聚宝箱",{0:"未计入",15:"一阶增伤 15%",24:"五阶增伤 24%"},"强化特殊技、连携技或终结技造成以太伤害后 2 秒内生效。");
        break;
    }
    if(!sun&&k!=="robin"){
      const support=supporting.includes(k);
      select(k+"Set","队友四件套",{none:"未计入",
        ...(support?{moon:"月光骑士颂 +18%"}:{}),
        ...(!support&&!armor?{king:"山大王 暴伤 +15%",king2:"山大王 暴伤 +30%"}:{}),
        jazz:"摇摆爵士 +15%",punk:"原始朋克 +15%",voice1:"静听嘉音 1 层 +8%",voice2:"静听嘉音 2 层 +16%",voice3:"静听嘉音 3 层 +24%"},
        "只选当前生效的套装。静听嘉音要求主输出快速支援入场，山大王满额需装备者暴击率至少 50%。同名效果仅取最高。","none");
    }
  }
  function members(s){
    if(sun)return ["rina","robin"].filter(k=>s[k]!=="off");
    return list.includes(s.squad)?s.squad.split("+"):[];
  }
  function calculate(s,asArmor=armor){
    const active=members(s);
    const p={sheer:0,atk:0,rate:0,def:0,rdef:0,rp:0,bdef:0,crit:0,cd:0,sharp:0,dmg:0,pen:0,shred:0,
      windAlly:wind&&(active.length?active.includes("roxy"):on(s.ally)),active,
      name:active.map(k=>names[k]).join(" + "),sources:[]};
    function addBuff(source,values){
      const applied={};
      for(const [key,v] of Object.entries(values))if(v){p[key]+=v;applied[key]=v;}
      if(Object.keys(applied).length)p.sources.push({source,values:applied});
    }
    const sets=new Map();
    for(const k of active){
      if(presets.leads?.includes(k))continue;
      const apply=values=>addBuff(names[k],values);
      switch(k){
        case "lucia":
          if(on(s.luciaActive))apply({sheer:Math.min(900,12+Math.floor(s.luciaHp/200)*7.4),cd:30});
          break;
        case "rina":
          if(s.rina!=="off"){
            const potential=on(s.potential);
            p.rp=s.rinaPen+(potential?1.6:0);
            p.rdef=asArmor&&potential?Math.min(468,p.rp*6.5):0;
            apply({pen:Math.min(30,12+p.rp*.25)*(s.rina==="near"?1.3:1),def:p.rdef,
              atk:!asArmor&&potential?Math.min(576,p.rp*8):0,dmg:+s.cradle});
          }
          if((claret||asArmor&&active.includes("claret"))&&on(s.shock))addBuff("感电",{dmg:10});
          break;
        case "robin":
          if(s.robin!=="off"){
            p.bdef=Math.min(10,Math.max(0,Math.floor((s.hp-16000)/1000)))*(44+3*s.skill)*(s.robin==="beat"?1.25:1);
            apply({def:p.bdef,sharp:s.birdGear==="off"?0:15,
              dmg:(on(s.shield)?20:0)+6*s.rabbit+(s.birdGear==="two"?17:s.birdGear==="one"?8.5:0)});
          }
          break;
        case "roxy":
          apply({[asArmor?"sharp":"cd"]:on(s.infused)?Math.min(100,s.roxyCrit)*(asArmor ? 0.2 : 0.4):0,dmg:on(s.roxyGear)?20:0});
          if(wind)addBuff("风回无终 · 同属性",{dmg:30});
          break;
        case "koleda":apply({dmg:on(s.furnace)?35:0,sharp:on(s.blast)?12:0});break;
        case "norma":apply({dmg:(on(s.barrage)?20:0)+12.5*s.normaGear});break;
        case "trigger":apply({shred:+s.gaze});break;
        case "dialyn":apply({dmg:on(s.reviews)?40:0,cd:on(s.dialynGear)?30:0});break;
        case "astra-yao":{
          const singing=s.aria!=="off",m2=on(s.astraM2);
          apply({dmg:(singing?8+Number(s.astraSkill):0)+10*s.astraGear,cd:singing?7+1.5*s.astraSkill:0,
            atk:s.aria==="entry"?Math.min(m2?1600:1200,s.astraAtk*(m2 ? 0.54 : 0.35)):0});
          break;
        }
        case "sunna":
          apply({atk:(on(s.chorus)?Math.min(1050,s.sunnaAtk*.3):0)+(on(s.veil)?50:0),
            rate:(on(s.sunnaM2)?10:0)+(s.sunnaGear==="2"?10:0),dmg:12.5*s.sunnaGear,shred:7*s.cat});
          break;
        case "nicole":
          apply({shred:on(s.field)?40:0,dmg:(on(s.field)&&ether?25:0)+Number(s.vault),crit:1.5*s.nicoleM6});
          break;
      }
      const set=s[k+"Set"];
      if(!sun&&set&&set!=="none"){
        const [key,value]={moon:["月光骑士颂",18],jazz:["摇摆爵士",15],punk:["原始朋克",15],
          voice1:["静听嘉音",8],voice2:["静听嘉音",16],voice3:["静听嘉音",24],king:["山大王",15],king2:["山大王",30]}[set];
        sets.set(key,Math.max(value,sets.get(key)||0));
      }
    }
    for(const [label,v] of sets)addBuff(label,{[label==="山大王"?"cd":"dmg"]:v});
    return p;
  }
  return {list,labels,names,roster,defaults,fields,hints,members,calculate};
}
root.PanelTeams=setup;
if(typeof module!=="undefined"&&module.exports)module.exports=setup;
})(typeof window==="undefined"?globalThis:window);
