/* Model-independent UI. Keep the existing v1 storage key to preserve prior panels. */
(()=>{"use strict";
const $=id=>document.getElementById(id),models=window.PanelModels||[],key="zzz-panel-lab:v1";
let stored={},persistent=true;try{stored=JSON.parse(localStorage.getItem(key)||"{}")||{};if(typeof stored!=="object"||Array.isArray(stored))stored={};}catch(e){persistent=false;}
const requested=new URLSearchParams(location.search).get("agent");
let model=models.find(m=>m.id===requested)||models.find(m=>m.id===stored.active)||models[0],data,editGroup="a",slot="five";
if(!model)return;
const fmt=(n,d=2)=>Number.isFinite(n)?n.toLocaleString("zh-CN",{minimumFractionDigits:d,maximumFractionDigits:d}):"—";
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const asset=p=>window.PanelAssetMap?.[p]||p;
const num=(n,lo,hi)=>clamp(n,lo,hi);
function clean(saved,defaults,fields){const out={...defaults};for(const f of fields){const v=saved?.[f.key];if(f.type==="select"){if(f.options.some(o=>o.value===v))out[f.key]=v;}else if(typeof v==="number"&&Number.isFinite(v))out[f.key]=num(v,f.min,f.max);}return out;}
function load(m){
 const old=stored[m.id]||{};
 const settings=clean(old.s,m.conditions,m.settings);
 if(m.sun && old.s && !old.s.critSource && Number.isFinite(old.s.extraCrit)){
   if(old.s.extraCrit===72)settings.extraCrit=0;
   else settings.critSource="manual";
 }
 return {a:clean(old.a,m.defaults,m.fields),b:clean(old.b,m.alternate,m.fields),s:settings};
}
function save(){stored[model.id]=data;stored.active=model.id;try{localStorage.setItem(key,JSON.stringify(stored));}catch(e){persistent=false;}$('storage-status').textContent=persistent?"自动保存":"本地保存不可用";}
function fieldHTML(f,g,v){const id=g+"-"+f.key;const attrs=' id="'+esc(id)+'" data-group="'+g+'" data-key="'+esc(f.key)+'" aria-describedby="'+esc(id)+'-hint"';const control=f.type==="select"?'<select'+attrs+'>'+f.options.map(o=>'<option value="'+esc(o.value)+'"'+(o.value===v?' selected':'')+'>'+esc(o.label)+'</option>').join("")+'</select>':'<input'+attrs+' type="number" inputmode="decimal" min="'+f.min+'" max="'+f.max+'" step="'+f.step+'" value="'+esc(v)+'">';return '<div class="field"><label for="'+esc(id)+'" title="'+esc(f.help||"")+'"><span class="field-symbol" aria-hidden="true">'+esc(f.symbol||"✦")+'</span><span class="field-name">'+esc(f.short||f.label)+'</span></label><div class="input-wrap">'+control+(f.unit?'<span class="unit">'+esc(f.unit)+'</span>':'')+'</div><span class="sr" id="'+esc(id)+'-hint">'+esc(f.help||"")+'</span></div>';}
function setEditor(g){editGroup=g;for(const k of ["a","b"]){$("fields-"+k).hidden=k!==g;$("edit-"+k).setAttribute("aria-pressed",String(k===g));}$("editing").textContent=g.toUpperCase();
 for(const k of ["a","b"])$("quick-"+k).setAttribute("aria-pressed",String(k===g));
 $("editor-note").textContent="方案 "+g.toUpperCase()+" · 输入后自动保存";}
function fields(){
 for(const g of ["a","b"])$("fields-"+g).innerHTML=model.fields.filter(f=>!f.group).map(f=>fieldHTML(f,g,data[g][f.key])).join("");
 $("settings-fields").innerHTML=model.settings.filter(f=>!f.group).map(f=>fieldHTML(f,"s",data.s[f.key])).join("");
 setEditor(editGroup);
}
function agents(){$("agents").innerHTML=models.map(m=>'<button type="button" class="agent'+(m.id===model.id?' selected':'')+'" data-agent="'+esc(m.id)+'" aria-pressed="'+(m.id===model.id)+'"><span class="agent-thumb">'+(m.theme?.thumbnail?'<img src="'+esc(asset(m.theme.thumbnail))+'" alt="">':esc(m.mark||"✦"))+'</span><span>'+esc(m.name)+'</span></button>').join("");}
function setArt(id,p){const el=$(id);el.hidden=!p;if(p)el.src=asset(p);else el.removeAttribute("src");}
const multi=()=>model.anomaly||model.support;
function staticUI(){
 document.body.dataset.role=model.id;
 document.body.classList.toggle("anomaly",!!multi());
 document.body.classList.toggle("support",!!model.support);
 $("tab-6").hidden=!model.support;
 $("formula-title").textContent=multi()?"当前计算公式":"伤害评分公式";
 $("formula-context").textContent=multi()?"（同条件对比）":"（局内期望）";
 $("score-title").textContent="伤害评分对比";document.documentElement.style.setProperty("--orange",model.accent||"#f25525");$("character-name").textContent=model.name;$("roman-name").textContent=model.romanName||model.roman||"";$("roman-code").textContent=model.roman||"";$("tags").innerHTML=[model.element,model.type,multi()?"配装对比":"面板评分"].filter(Boolean).map(t=>'<span>'+esc(t)+'</span>').join("");$("marginal-name").textContent=model.name;$("gauge-title").textContent=model.gaugeTitle||"状态检查";$("preset").hidden=!model.sun;
 $("team-choice").hidden=model.sun;
 $("team-choice").innerHTML=Object.entries(model.team.labels).map(([value,label])=>'<option value="'+esc(value)+'">'+esc(value==="off"?"常用配队 · 未选择":label)+'</option>').join("");
 $("team-btn").textContent="队伍增益 ↗";
 $("more-btn").textContent="队伍与战斗设置 ↗";
setArt("header-art",model.theme?.header);document.querySelector(".masthead").classList.toggle("no-art",!model.theme?.header);setArt("portrait-art",model.theme?.portrait);$("art-mark").hidden=!!model.theme?.portrait;$("art-mark").textContent=model.mark||"✦";window.PanelActiveTheme=model.theme||{};document.dispatchEvent(new CustomEvent("panel-theme-change",{detail:window.PanelActiveTheme}));}
const metricText=m=>m.text??fmt(m.value,m.digits??1)+(m.unit||"");
function table(rows,cols){return '<table><thead><tr>'+cols.map(x=>'<th scope="col">'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr><td><span class="table-symbol" aria-hidden="true">'+esc(r.symbol||"✦")+'</span>'+esc(r.label)+(r.detail?' <span class="sub">'+esc(r.detail)+'</span>':'')+'</td><td class="'+(r.bestA?'best':'')+'">'+esc(r.a)+'</td><td class="'+(r.bestB?'best':'')+'">'+esc(r.b)+'</td></tr>').join("")+'</tbody></table>';}
const scoreBasis=e=>e.basis??e.score;
function outcomeTable(a,b,s){
 const columns=["对比项目","方案 A","方案 B","领先"];
 const body=a.rows.map((r,i)=>{
   const x=r.value,y=b.rows[i].value,tied=Math.abs(x-y)<1e-8;
   const lhs=r.basis??x,rhs=b.rows[i].basis??y;
   const diff=tied?(x===0&&!model.support?"—":"持平"):(x>y?"A ":"B ")+(Math.min(lhs,rhs)>0?lead(lhs,rhs):"领先");
   const cell=n=>'<td class="'+(!tied&&n===Math.max(x,y)?'best':'')+'">'+fmt(n,r.key==="direct"&&!model.support?0:2)+r.unit+'</td>';
   return '<tr'+(s.metric===r.key?' class="active-metric"':'')+'><th scope="row"><button type="button" data-metric="'+r.key+'" aria-pressed="'+(s.metric===r.key)+'">'+esc(r.label)+'</button></th>'+cell(x)+cell(y)+'<td class="metric-diff">'+esc(diff)+'</td></tr>';
 }).join("");
 return '<div class="table-box"><table class="outcomes"><thead><tr>'+columns.map(c=>'<th scope="col">'+c+'</th>').join("")+'</tr></thead><tbody>'+body+'</tbody></table></div><p class="anomaly-note">'+esc(model.notes(s,a,b))+'</p>';
}
$("gauges").addEventListener("click",e=>{
 const btn=e.target.closest("[data-metric]");
 if(!btn||!multi())return;
 $("s-metric").value=btn.dataset.metric;updateField($("s-metric"),true);
 $("gauges").querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
});
function render(){const s=data.s,a=model.evaluate(data.a,s),b=model.evaluate(data.b,s),eq=Math.abs(a.score-b.score)<1e-8,win=a.score>=b.score?"A":"B",min=Math.min(scoreBasis(a),scoreBasis(b)),max=Math.max(scoreBasis(a),scoreBasis(b));$("score-a").textContent=fmt(a.score);$("score-b").textContent=fmt(b.score);$("winner").textContent=eq?"两套方案持平":"方案 "+win+" 相对更优";$("lead").textContent=eq?"0.00%":min>0?"+"+lead(max,min):"—";$("lead-note").textContent=min>0?"同一招式下的期望差距 · 非全队 DPS":"低分方案为零，无法计算相对提升";if(multi()){
   $("score-title").textContent=a.current+"对比";
   for(const [k,e] of [["a",a],["b",b]])$("score-"+k).textContent=fmt(e.score)+e.unit;
   if(model.support){
     const memo={daze:"同招式、同目标 · 单次失衡值",gain:a.leadName+"同招式伤害对比 · 增幅差 "+fmt(Math.abs(a.gain-b.gain))+" 个百分点",stun:"失衡时的总倍率 · 不含延长时长",defense:"守护咏叹 · 只看初始生命和节拍",hp:"完整局外生命 · 加防门槛 26,000",shield:"从空盾开始 · 每位队友单独结算",cap:"每人独立累计 · 最高 60 秒",direct:"同一招式直伤期望 · 未失衡",energy:"每秒自动回复 · 不含命中产能",critGift:a.leadName+" · 对应属性增益"};
     $("lead-note").textContent=memo[s.metric];
     if(s.metric==="gain"&&!eq)$("winner").textContent="方案 "+win+" · 主力伤害";
     if(min===0&&!eq)$("lead").textContent="差 "+fmt(max)+a.unit;
   }else{
   $("lead-note").textContent=s.metric==="buildup"?"同一招式相对基础积蓄的百分比":s.metric==="direct"?"100% 倍率 · 非暴击":a.current.includes("参照")?"假设结算 · 当前配队不直接触发":"单次结算期望 · 不计全队循环";
   if(max===0){$("winner").textContent=a.remaining===0&&["disorder","vortex"].includes(s.metric)?"异常已结束":"暂无有效数值";$("lead").textContent="—";}
   }
 }
 for(const g of ["a","b"]){$("card-"+g).classList.toggle("wide",$("score-"+g).textContent.length>=9);const winning=!eq&&win.toLowerCase()===g;$("card-"+g).classList.toggle("is-winner",winning);$("state-"+g).textContent=winning?"（领先）":"";}
 const formula=model.previewFormula?.(data.a,data.b,s)||model.formula;$("hero-formula").textContent=formula;$("hero-formula").classList.toggle("long",formula.length>(multi()?24:37));
 const summary=model.summary||model.metrics,ma=summary(data.a,s,a),mb=summary(data.b,s,b);$("metrics").innerHTML=table(ma.map((m,i)=>({label:m.label,symbol:m.symbol,a:metricText(m),b:metricText(mb[i])})),["属性","方案 A","方案 B"]);
 if(multi()){$("gauges").innerHTML=outcomeTable(a,b,s);}
 else if(model.gauge){const ga=model.gauge(data.a,s,a),gb=model.gauge(data.b,s,b),overflow=ga.overflow>0||gb.overflow>0;$("gauges").innerHTML='<div class="gauge-scale"><span></span><div class="tick-track"><span>0%<small>局内</small></span><span>'+esc(ga.mid??ga.max/2)+'%<small>'+(model.armor?'首次满暴':'中点')+'</small></span><span>'+esc(ga.max)+'%<small>上限</small></span></div></div>'+[["A",ga],["B",gb]].map(([g,v])=>'<div class="gauge-row"><div class="gauge-label"><b>方案 '+g+'</b><span>'+fmt(v.value,1)+'%</span></div><div class="gauge-track" role="meter" aria-label="方案 '+g+' '+esc(v.label)+'" aria-valuemin="0" aria-valuemax="'+v.max+'" aria-valuenow="'+clamp(v.value,0,v.max)+'"><div class="gauge-fill" style="width:'+clamp(v.value/v.max*100,0,100)+'%"></div><i></i><i></i></div></div>').join("")+'<div class="gauge-status'+(overflow?' warn':'')+'"><b>'+(overflow?'!':'✓')+'</b><span>'+(overflow?'超过 '+ga.max+'% 的部分无额外收益。':'两套方案均未溢出'+(model.armor?'锐暴':'暴击')+'上限。')+'</span></div><p class="gauge-detail">A '+esc(ga.message)+'　·　B '+esc(gb.message)+'</p>' ;}else{$("gauges").innerHTML='<p>该角色暂无专用状态检查。</p>';}
 const benefit=(i,v,e)=>scoreBasis(e)>0?(scoreBasis(model.evaluate(i.apply(v,s),s))/scoreBasis(e)-1)*100:null;
 const inc=(model.increments||[]).map(i=>({label:i.label,symbol:i.symbol,detail:i.detail,a:benefit(i,data.a,a),b:benefit(i,data.b,b)}));const maxA=Math.max(...inc.map(i=>i.a??-Infinity)),maxB=Math.max(...inc.map(i=>i.b??-Infinity));const pc=n=>n===null?"—":(n>=0?"+":"")+fmt(n)+"%";$("marginals").innerHTML=table(inc.map(i=>({label:i.label,symbol:i.symbol,detail:i.detail,a:pc(i.a),b:pc(i.b),bestA:i.a!==null&&i.a===maxA&&maxA>0,bestB:i.b!==null&&i.b===maxB&&maxB>0})),["副词条（单次）","方案 A 收益","方案 B 收益"]);
 updateSummary(a,b);
 renderSlot();
 save();}
function switchModel(m){if(!m)return;
 if(m!==model){
   const u=new URL(location.href);u.searchParams.set("agent",m.id);
   try{history.replaceState(null,"",u);}catch{}
 }
 model=m;data=load(m);editGroup="a";slot=model.support?"six":"five";agents();staticUI();fields();render();}
function updateField(el,finish){const g=el.dataset.group,f=(g==="s"?model.settings:model.fields).find(f=>f.key===el.dataset.key);if(!f||!data[g])return;if(f.type==="select"){if(f.options.some(o=>o.value===el.value))data[g][f.key]=el.value;}else{if(el.value.trim()!==""&&Number.isFinite(el.valueAsNumber))data[g][f.key]=clamp(el.valueAsNumber,f.min,f.max);if(finish)el.value=String(data[g][f.key]);}render();}
function openDialog(type){$("dialog-result").hidden=true;$("dialog").classList.remove("configure");$("dialog-title").textContent=type==="changes"?"更新日志":"数据与公式 · "+model.name;$("dialog-body").innerHTML=type==="changes"?'<p><b>V0.9.0 / 击破与防护</b></p><p>新增诺姆、洛克茜、知更鸟的重绘立绘和 32 组配队。分别比较失衡、主力增幅、加防和护盾。点表格项目即可更改判优目标，4、5、6 号盘和副词条收益同步重算。</p><p><b>V0.8.0 / 异常与积蓄</b></p><p>新增维琳娜、蕾米埃尔、菲欧妮的重绘立绘和 33 组常用配队预设。点对比表中的项目即可切换判优目标。普通紊乱、乱流与积蓄单独计算，5 号盘同步显示两套方案的换盘结果。</p><p><b>V0.7.0 / 配队与穿透盘</b></p><p>克拉蕾、希格莉德、赛维里安、佩洛伊斯新增 34 组配队。调整队友潜能、音擎和驱动盘时，A、B 方案同步更新。五名角色默认对比 5 号盘，显示增伤分界点和另一套方案的换盘结论。</p><p><b>V0.6.1 / 角色立绘</b></p><p>重绘克拉蕾、希格莉德、赛维里安和佩洛伊斯的立绘。五人共用挽昼的网点背景和剪影排版，切换栏同步使用新头像。</p><p><b>V0.6 / FIVE AGENTS</b></p><p>新增克拉蕾、希格莉德、赛维里安、佩洛伊斯。挽昼支持丽娜和知更鸟增益，新增 5 号位穿透率与属性伤害对比。各角色独立保存方案。旧版 72% 转为同值的自动计算，自定义增益保留手填模式。</p><p><b>V0.5 / TRIPLE BEAT · SNAPSHOT</b></p><p>修正挽昼袖套，新增拉绳、阻尼回收、手机闪光与三人表情变化。</p><p><b>V0.4 / TRIPLE BEAT</b></p><p>按照已确认的参考图重构网页布局，使用原分辨率人物与品牌美术，计算引擎保持独立。新增实际 A/B 词条收益、可编辑共用锐暴参数、紧凑桌面及移动端布局。</p><p>V0.3：导航改造；V0.2：拼贴视觉；V0.1：挽昼面板模型。</p>':'<p class="dialog-formula">'+esc(multi()?model.previewFormula(data.a,data.b,data.s):model.formula)+'</p>'+(model.formulaNotes||[]).map(t=>'<p>'+esc(t)+'</p>').join("")+'<h3>参数说明</h3>'+[...model.fields,...model.settings].map(f=>'<p><b>'+esc(f.label)+'</b>　'+esc(f.help||"")+'</p>').join("")+'<p class="dialog-note">'+esc(model.note)+'</p><h3>资料来源</h3><div class="dialog-links">'+(model.sources||[]).map(r=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(r.url)+'">'+esc(r.label)+' ↗</a>').join("")+'</div>';if(!$("dialog").open)$("dialog").showModal();}
$("edit-a").addEventListener("click",()=>{setEditor("a");render();});$("edit-b").addEventListener("click",()=>{setEditor("b");render();});$("swap").addEventListener("click",()=>{[data.a,data.b]=[data.b,data.a];fields();render();});$("reset").addEventListener("click",()=>{editGroup="a";data={a:{...model.defaults},b:{...(model.alternate||model.defaults)},s:{...model.conditions}};fields();render();});$("agents").addEventListener("click",e=>{const b=e.target.closest("[data-agent]");if(b)switchModel(models.find(m=>m.id===b.dataset.agent));});document.addEventListener("input",e=>{if(e.target.matches("input[data-group]"))updateField(e.target,false);});document.addEventListener("change",e=>{if(e.target.matches("[data-group][data-key]"))updateField(e.target,true);});document.addEventListener("focusout",e=>{if(e.target.matches("input[data-group]"))updateField(e.target,true);});document.querySelectorAll("[data-dialog]").forEach(b=>b.addEventListener("click",()=>openDialog(b.dataset.dialog)));$("help-btn").addEventListener("click",()=>openDialog("formula"));$("settings-btn").addEventListener("click",()=>config("all"));
$("header-art").addEventListener("error",()=>{$("header-art").hidden=true;document.querySelector(".masthead").classList.add("no-art");});$("portrait-art").addEventListener("error",()=>{const el=$("portrait-art"),fallback=model.theme?.portraitFallback;if(fallback&&!el.src.endsWith(fallback)){el.src=asset(fallback);return;}el.hidden=true;$("art-mark").hidden=false;});
/* Advanced conditions */

const percent=x=>Number(x.toFixed(2))+"%";
function lead(a,b){
 const low=Math.min(a,b),top=Math.max(a,b);
 if(top<1e-8)return "请补全面板";
 if(top-low<1e-7)return "两者持平";
 if(low<=0)return "—";
 const d=(top/low-1)*100;
 return (d<.005?"<0.01":fmt(d))+"%";
}
function buffText(p){
 const labels={sheer:"贯穿力",def:"防御",atk:"攻击",rate:"攻击",crit:"暴击",cd:"暴伤",sharp:"锐暴",dmg:"增伤",pen:"穿透",shred:"减防",ap:"精通",ab:"异常",db:"紊乱",eff:"积蓄效率",lower:"积蓄减抗",conversion:"异化",vb:"风化与乱流",extend:"延时",dbBase:"紊乱倍率"};
 return Object.keys(labels).filter(k=>p[k]>0).map(k=>labels[k]+(k==="shred"?" ":" +")+
   (k==="sheer"||k==="def"||k==="atk"||k==="ap"?Number(p[k].toFixed(1)):k==="extend"?p[k]+" 秒":percent(p[k]))).join(" · ");
}
function pickFive(g){
 const result=model.compare(data[g],data.s,"five");
 if(!result.peak||result.error)return "请核对面板";
 if(model.anomaly){
   const ranked=[...result.rows].sort((x,y)=>y.score-x.score);
   if(ranked.every(r=>r.best))return "主属性持平";
   return ranked.filter(r=>r.best).map(r=>r.label.split(" ")[0]).join(" / ")+(ranked[1].best?" 并列":" +"+lead(ranked[0].score,ranked[1].score));
 }
 const [elem,pen]=result.rows;
 if(elem.best&&pen.best)return "两盘持平";
 return (elem.best?model.el+"伤盘":"穿透盘")+" +"+lead(elem.score,pen.score);
}
function updateSummary(a,b){
 const s=data.s,v=data[editGroup],p=a.party,duo=p.active.length>0;
 $("preset").textContent=duo?"清除队友":"丽娜 + 知更鸟";
 $("preset").setAttribute("aria-pressed",String(duo));
 if(!model.sun){
   $("team-choice").value=s.squad;
   $("team-choice").classList.toggle("chosen",duo);
   if(model.id==="severian"){
     const ally=$("s-ally");
     ally.disabled=duo;
     ally.value=duo?(p.windAlly?"on":"off"):s.ally;
     ally.closest(".field").querySelector(".field-name").textContent=duo?"风队友 · 自动":"其他风队友";
   }
 }
 $("gear-btn").textContent="方案 "+editGroup.toUpperCase()+" · "+(model.sun?({monument:"星之碑",rose:"荆棘玫瑰",none:"自定义"})[v.set]+" / ":"")+"补充 ↗";
 $("buff").textContent=duo?(buffText(p)||"暂无额外面板增益"):(model.sun?"双辅未开启":"选择队友后，A / B 同步更新");
 $("buff").title=p.name;
 $("method").textContent=model.sun?(s.critSource==="manual"?"手填暴击 +"+percent(s.extraCrit):"自动暴击")+(s.critMode==="raw"?" · 原始暴击率":" · 已含转化"):model.armor?(s.critMode==="raw"?"原始暴击率":"已含暴伤转化"):"当前生效状态";
 if(model.anomaly){
   const pair=(key,n=1)=>fmt(a[key],n)+(a[key]===b[key]?"":" / "+fmt(b[key],n));
   const entries=[];
   if(a.rBoost||b.rBoost)entries.push("加攻 +"+pair("rBoost",0));
   if(p.dmg)entries.push("增伤 +"+percent(p.dmg));
   if(a.conversion||b.conversion)entries.push("异化 "+pair("conversion",2)+"%");
   if(a.crit||b.crit)entries.push("灼蚀暴率 "+pair("crit",1)+"%");
   if(p.eff)entries.push("积蓄 +"+percent(p.eff));
   if(p.extend)entries.push("持续 +"+p.extend+" 秒");
   if(!a.rBoost&&!b.rBoost&&p.atk)entries.unshift("加攻 +"+fmt(p.atk,0));
   if((a.rBoost||b.rBoost)&&p.atk!==a.rBoost)entries.push("其他加攻 +"+fmt(p.atk-a.rBoost,0));
   $("buff").textContent=entries.join(" · ")||(duo?"详情见队伍增益":"选择常用配队以计入队友增益");
   $("method").textContent=model.id==="remielle"?"流明点数固定 · 积蓄看队友":model.id==="velina"?"按初始回能转化增伤和掌控":"初始掌控 255 时灼蚀满暴";
 }
 if(model.support){
   const duoValue=(key,n=1)=>Number(a[key].toFixed(n))+(Math.abs(a[key]-b[key])<1e-7?"":" / "+Number(b[key].toFixed(n)));
   $("buff").textContent=a.leadName+" · 增伤 +"+duoValue("dmgGift")+"%"+(a.cdGift||b.cdGift?" · "+(a.armor?"锐暴":"暴伤")+" +"+duoValue("cdGift")+"%":"")+
    (model.id==="robin"?" · 防御 +"+duoValue("defense"):" · 失衡易伤 +"+duoValue("stunBonus")+"%");
   $("method").textContent=model.id==="norma"?"层数在各方案的补充中设置":model.id==="roxy"?"暴击看局内，回能看局外":"重音节拍使加防提高 25%";
   if(model.id==="roxy"){
     const menu=$("s-metric");
     if(menu.options)Array.from(menu.options).find(o=>o.value==="critGift").textContent=a.armor?"队友锐暴":"队友暴伤";
   }
 }
 $("live-result").textContent=$("winner").textContent+" "+$("lead").textContent;
 const foot=$("breakdown");
 if(foot){
   if(model.support){
     const tags=items=>items.filter(Boolean).map(t=>'<span>'+esc(t)+'</span>').join("");
     const src=e=>e.sources.map(i=>i.source+"　"+buffText(i.values));
     const names=src(a.ally);
     const lines=[["A",a],["B",b]].map(([g,e])=>{
       const partyStats=["增伤 +"+percent(e.dmgGift),e.cdGift?(e.armor?"锐暴":"暴伤")+" +"+percent(e.cdGift):"",
         e.defense?"防御 +"+fmt(e.defense,1):"",e.stunBonus?"失衡易伤 +"+e.stunBonus+" 个百分点":"",
         e.exposure?"风化额外直伤 +"+percent(e.exposure):"",model.id==="robin"&&p.active.some(k=>["roxy","norma","koleda"].includes(k))?"击破攻击 +800":"",
         e.leadName+"增幅 "+percent(e.gain)];
       const own=["局内攻击 "+fmt(e.power,1),"暴击 "+percent(e.crit),"暴伤 "+percent(e.cd),"增伤 "+percent(e.dmg),
          "穿透 "+percent(e.pen),"防御倍率 "+fmt(e.mitigation,4),e.skill[0]+" · "+fmt(e.direct)+" 万"];
       return '<div><b>'+g+'</b>'+tags(partyStats)+'</div><div class="applied">'+tags(["本人",...own])+'</div>';
     }).join("");
     const sources=names.length?'<div class="applied">'+tags(["给"+a.leadName,...names])+'</div>':"";
     const self=src(p);
     if(p.active.includes("robin"))self.push("知更鸟 · 击破攻击 +800");
     foot.innerHTML=sources+(self.length?'<div class="applied">'+tags(["给"+model.name,...self])+'</div>':"")+lines+'<p>'+esc(model.notes(s,a,b))+'</p>';
     return;
   }
   if(model.anomaly){
     const lines=[["A",a],["B",b]].map(([g,e])=>{
       const info=e.party.sources.map(item=>esc(item.source)+" "+esc(buffText(item.values)));
       return '<div><b>'+g+'</b><span>攻击 '+fmt(e.power,1)+'</span><span>精通 '+fmt(e.ap,1)+'</span><span>穿透 '+percent(e.pen)+'</span><span>防御倍率 '+fmt(e.mitigation,4)+'</span><span>'+esc(e.current)+' '+fmt(e.score)+e.unit+'</span></div>'+
          (info.length?'<div class="applied">'+info.map(line=>'<span>'+line+'</span>').join("")+'</div>':"");
     }).join("");
     foot.innerHTML=lines+'<p>'+esc(model.notes(s,a))+'</p><div class="disc-summary"><b>5 号位</b><span>A　'+esc(pickFive("a"))+'</span><span>B　'+esc(pickFive("b"))+'</span></div>';
     return;
   }
   const f=(e,g)=>'<div><b>'+g+'</b><span>'+model.title+' '+fmt(e.power,1)+'</span><span>暴击 '+percent(e.total)+'</span><span>'+ (model.armor?"锐暴 ":"暴伤 ")+percent(e.critBonus)+'</span><span>增伤 '+percent(e.dmg)+'</span><span>穿透率 '+percent(e.pen)+'</span><span>剩余防御 '+fmt(e.residual,1)+'</span></div>';
   const details=p.sources.map(x=>'<span>'+esc(x.source)+'　'+esc(buffText(x.values))+'</span>').join("");
   foot.innerHTML=(details?'<div class="applied">'+details+'</div>':"")+f(a,"A")+f(b,"B")+
     '<div class="disc-summary"><b>5 号位</b><span>A　'+esc(pickFive("a"))+'</span><span>B　'+esc(pickFive("b"))+'</span></div>';
 }
}
function renderSlot(){
 const five=slot==="five",g=editGroup.toUpperCase(),s=data.s;
 $("tab-4").setAttribute("aria-pressed",String(slot==="four"));$("tab-6").setAttribute("aria-pressed",String(slot==="six"));$("tab-5").setAttribute("aria-pressed",String(five));
 $("slot-title").textContent=model.support?({four:4,five:5,six:6}[slot]+" 号换盘 · "+g):(five?(model.anomaly?(model.id==="remielle"?"攻击与穿透":"5 号位换盘"):model.el+"伤与穿透"):"4 号位换盘")+" · "+g;
 const result=model.compare(data[editGroup],s,slot);
 if(result.error||(!result.peak&&!model.support)){$("advice").innerHTML='<p>'+esc(result.error||(model.anomaly?"该项为零，请核对异常剩余时间和面板。":"请先输入有效面板"))+'</p>';return;}
 const rows=result.rows,rank=[...rows].sort((a,b)=>b.score-a.score);
 const diff=lead(scoreBasis(rank[0]),scoreBasis(rank[1]));
 const bars=rows.map(r=>'<div class="slot-row'+(r.best?'':' secondary')+'"><div><strong>'+esc(r.label)+'</strong><small>'+(r.selected?"当前 · ":"")+esc(r.detail)+'</small></div><div class="slot-track"><div class="slot-fill" style="width:'+r.relative+'%"></div></div><b>'+fmt(r.score,multi()?2:1)+esc(r.unit||"")+'</b></div>').join("");
 const title=rank.every(r=>r.best)?"持平":rank[1].best?"并列":rank[0].label.split(' ')[0];
 let detail="",hint="已扣除所选 4 号主属性，按相同副词条模拟。领先幅度相对次优。";
 if(model.support){
   const other=editGroup==="a"?"b":"a",alt=model.compare(data[other],s,slot);
   const now=model.evaluate(data[editGroup],s);
   const target=slot==="six"&&s.metric!=="energy"?"energy":"direct";
   detail='<div class="disc-cross"><span>'+esc(result.cross)+'</span><strong>'+other.toUpperCase()+' · '+esc(alt.label||"请核对面板")+'</strong></div>';
   hint=esc(now.current)+' · 同副词条 <button type="button" id="disc-edit">修改原盘 ↗</button>'+
     (s.metric===target?"":' <button type="button" id="disc-metric" data-next="'+target+'">对比'+(target==="energy"?"回能":"直伤")+' ↗</button>');
 }else if(five){
   const other=editGroup==="a"?"b":"a";
   if(model.anomaly){
     detail='<div class="disc-cross"><span>'+esc(result.cross)+'</span><strong>'+other.toUpperCase()+' · '+esc(pickFive(other))+'</strong></div>';
     hint=esc(model.evaluate(data[editGroup],s).current)+" · 敌防 "+fmt(s.enemyDef,0)+' · 相同副词条 <button type="button" id="enemy-edit">调整敌防 ↗</button>';
   }else{
   const cross=result.threshold===null?"穿透不再降低防御":result.threshold<0?"当前穿透盘始终领先":
     "超过 "+percent(result.threshold)+" 时穿透盘领先";
   detail='<div class="disc-cross"><span>盘外增伤 '+percent(result.outside)+'，'+cross+'。</span><strong>'+other.toUpperCase()+' · '+esc(pickFive(other))+'</strong></div>';
   hint="敌防 "+Number(s.enemyDef.toFixed(1))+" · 保持副词条相同"+
      (data[editGroup].five==="other"?"，自填时请先扣除原盘增伤和穿透。":data[editGroup].five==="main"?"，已扣除原盘"+model.title+"。":"。")+
      ' <button type="button" id="enemy-edit">调整敌防 ↗</button>';
   }
 }
 $("advice").innerHTML='<div class="slot-content"><div class="slot-bars">'+bars+'</div><div class="recommend"><small>方案 '+g+' 优选</small><strong>'+esc(title)+'</strong><span>'+esc(rank[1].best?(model.support?"相同数值":"相同期望"):diff==="—"?"—":"+"+diff)+'</span></div></div>'+detail+'<p class="slot-foot">'+hint+'</p>';
}
function squadPicker(){
 const choices=Object.entries(model.team.labels).map(([key,label])=>
   '<button type="button" data-squad="'+esc(key)+'" aria-pressed="'+(key===data.s.squad)+'">'+esc(label)+'</button>').join("");
 return '<div class="team-picker" role="group" aria-label="常用配队">'+choices+'</div>';
}
function config(which){
 const gear=which==="gear",g=gear?editGroup:"s";
 const selected=model.sun?model.team.roster:model.team.members(data.s);
 const entries=(gear?model.fields:model.settings).filter(x=>{
   if(!x.group||x.key==="squad"||x.member&&!selected.includes(x.member))return false;
   if(!model.support||gear)return true;
   const armor=selected.length?["claret","sunbringer"].includes(selected[0]):model.id==="robin";
   if(x.key==="shock")return selected.includes("claret");
   if(["leadDef","armorCrit","sharp"].includes(x.key))return armor;
   if(["leadCrit","leadCd"].includes(x.key))return !armor;
   return true;
 });
 const groups=[...new Set(entries.map(f=>f.group))];
 const order=[...(which==="enemy"?["敌人与穿透"]:[]),...(model.anomaly?["非风异常来源",model.name]:[]),...(model.support?["当前驱动盘","战斗条件","主力面板"]:[]),...selected.map(k=>model.team.names[k]),"队伍与其他增益"];
 const priority=x=>order.includes(x)?order.indexOf(x):order.length;
 groups.sort((a,b)=>priority(a)-priority(b));
 const title=gear?"方案 "+g.toUpperCase()+" · 装备补充":"队伍与战斗设置";
 $("dialog-title").textContent=model.name+" / "+title;
 $("dialog").classList.add("configure");
 $("dialog-result").hidden=false;
 const hint=model.support?(gear?"只影响方案 "+g.toUpperCase()+"。请先核对当前 4、5、6 号盘。局外面板已含所穿主属性，属性伤害和穿透率由 5 号盘加入。":"选中的第一位是主力。主力增幅保留另一位队友的增益，比较当前角色加入前后的单次直伤。条件由 A、B 共用，主力面板为可改示例。"):model.anomaly?(gear?"只改变方案 "+g.toUpperCase()+"。初始攻击和精通应含已穿主属性，自动加成请勿重复填写。":"队伍与敌方条件由两套方案共用。仅计算已选队友，默认队伍技能生效，专属音擎关闭。异常来源的示例数值可在下方修改。"):gear?'此处只影响方案 '+g.toUpperCase()+'。排除 5 号位、套装及共用条件已计入的数值。':
   'A、B 共用以下状态。请按出招时的实际增益选择，手填项会额外叠加。'+
   (!model.sun?'专武和队友套装默认关闭，同名套装取最高值。'+(selected.length?'':'选择一组队友即可调整详细参数。'):'');
 const hints={
   ...model.team.hints,
   "敌人与穿透":"953 为示例敌防。按 60 级攻击方计算，减防和无视防御加算，与穿透率乘算。",
   "技能与面板":model.sun?"自动计算极昼、音擎与套装的暴击率。手填模式不重复计入自动暴击。基础防御仅用于词条和换盘估算。":"基础攻防填角色和音擎白值之和，仅用于词条和换盘估算。",
   "队伍与其他增益":"只补充未被开关计入的加成。增伤仅限同一乘区，失衡易伤和其他共同倍率在对比中约去。",
   "装备补充":"穿透值填固定数值。额外穿透率不含 5 号位，额外增伤不含已选效果。",
   ...(multi()?model.team.hints:{})
 };
 $("dialog-body").innerHTML=(!gear&&!model.sun?squadPicker():"")+'<div id="breakdown"></div><p class="hint">'+hint+'</p><div class="config-grid">'+groups.map(label=>{
   const members=entries.filter(f=>f.group===label);
   return '<section><h3>'+esc(label)+'</h3>'+members.map(f=>fieldHTML(f,g,data[g][f.key])).join("")+'<p>'+esc(hints[label])+'</p></section>';
 }).join("")+'</div>';
 render();
 if(!$("dialog").open)$("dialog").showModal();
 $("dialog").scrollTop=0;
}
function setSquad(value){
 if(model.sun||!(value==="off"||model.team.list.includes(value)))return;
 data.s.squad=value;
 if($("dialog").open){
   config("team");
   $("dialog-body").querySelector('[data-squad][aria-pressed="true"]').focus({preventScroll:true});
 }else render();
}
$("team-choice").onchange=e=>setSquad(e.target.value);
$("dialog-body").addEventListener("click",e=>{
 const b=e.target.closest("[data-squad]");
 if(b)setSquad(b.dataset.squad);
});
for(const k of ["a","b"])$("quick-"+k).onclick=()=>{setEditor(k);render();};
$("done").onclick=()=>$("dialog").close();
$("team-btn").onclick=()=>config("team");
$("gear-btn").onclick=()=>config("gear");
$("more-btn").onclick=()=>config("all");
$("tab-4").onclick=()=>{slot="four";renderSlot();};
$("tab-5").onclick=()=>{slot="five";renderSlot();};
$("tab-6").onclick=()=>{if(model.support){slot="six";renderSlot();}};
$("advice").onclick=e=>{
 if(e.target.id==="enemy-edit")config("enemy");
 if(e.target.id==="disc-edit")config("gear");
 if(e.target.id==="disc-metric"){
   $("s-metric").value=e.target.dataset.next;
   updateField($("s-metric"),true);
 }
};
$("preset").onclick=()=>{
 const s=data.s;
 if(!model.sun)return;
 if(s.rina!=="off"||s.robin!=="off"){
   s.rina="off";s.robin="off";
 }else{
   Object.assign(s,{rina:"near",robin:"beat"});
 }
 fields();render();
};
switchModel(model);
})();
