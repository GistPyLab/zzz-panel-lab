/* Model-independent UI. Keep the existing v1 storage key to preserve prior panels. */
(()=>{"use strict";
const $=id=>document.getElementById(id),models=window.PanelModels||[],key="zzz-panel-lab:v1";
let stored={},persistent=true;try{stored=JSON.parse(localStorage.getItem(key)||"{}")||{};if(typeof stored!=="object"||Array.isArray(stored))stored={};}catch(e){persistent=false;}
let model=models.find(m=>m.id===stored.active)||models[0],data,editGroup="a",slot="five";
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
function staticUI(){document.body.dataset.role=model.id;document.documentElement.style.setProperty("--orange",model.accent||"#f25525");$("character-name").textContent=model.name;$("roman-name").textContent=model.romanName||model.roman||"";$("roman-code").textContent=model.roman||"";$("tags").innerHTML=[model.element,model.type,"面板评分"].filter(Boolean).map(t=>'<span>'+esc(t)+'</span>').join("");$("marginal-name").textContent=model.name;$("gauge-title").textContent=model.gaugeTitle||"状态检查";$("preset").hidden=!model.sun;
 $("team-btn").textContent=model.sun?"队伍增益 ↗":"共用增益 ↗";
 $("more-btn").textContent=model.sun?"队伍与战斗设置 ↗":"战斗设置 ↗";
 $("art-mark").parentElement.dataset.caption=model.roman;
 $("art-mark").parentElement.dataset.ver="V. "+model.version+"  /  "+model.type;
setArt("header-art",model.theme?.header);document.querySelector(".masthead").classList.toggle("no-art",!model.theme?.header);setArt("portrait-art",model.theme?.portrait);$("art-mark").hidden=!!model.theme?.portrait;$("art-mark").textContent=model.mark||"✦";window.PanelActiveTheme=model.theme||{};document.dispatchEvent(new CustomEvent("panel-theme-change",{detail:window.PanelActiveTheme}));}
const metricText=m=>m.text??fmt(m.value,m.digits??1)+(m.unit||"");
function table(rows,cols){return '<table><thead><tr>'+cols.map(x=>'<th scope="col">'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr><td><span class="table-symbol" aria-hidden="true">'+esc(r.symbol||"✦")+'</span>'+esc(r.label)+(r.detail?' <span class="sub">'+esc(r.detail)+'</span>':'')+'</td><td class="'+(r.bestA?'best':'')+'">'+esc(r.a)+'</td><td class="'+(r.bestB?'best':'')+'">'+esc(r.b)+'</td></tr>').join("")+'</tbody></table>';}
function render(){const s=data.s,a=model.evaluate(data.a,s),b=model.evaluate(data.b,s),eq=Math.abs(a.score-b.score)<1e-8,win=a.score>=b.score?"A":"B",min=Math.min(a.score,b.score),max=Math.max(a.score,b.score);$("score-a").textContent=fmt(a.score);$("score-b").textContent=fmt(b.score);$("winner").textContent=eq?"两套方案持平":"方案 "+win+" 相对更优";$("lead").textContent=eq?"0.00%":min>0?"+"+lead(max,min):"—";$("lead-note").textContent=min>0?"同一招式下的期望差距 · 非全队 DPS":"低分方案为零，无法计算相对提升";for(const g of ["a","b"]){$("card-"+g).classList.toggle("wide",$("score-"+g).textContent.length>=9);const winning=!eq&&win.toLowerCase()===g;$("card-"+g).classList.toggle("is-winner",winning);$("state-"+g).textContent=winning?"（领先）":"";}
 const formula=model.previewFormula?.(data.a,data.b,s)||model.formula;$("hero-formula").textContent=formula;$("hero-formula").classList.toggle("long",formula.length>37);
 const summary=model.summary||model.metrics,ma=summary(data.a,s,a),mb=summary(data.b,s,b);$("metrics").innerHTML=table(ma.map((m,i)=>({label:m.label,symbol:m.symbol,a:metricText(m),b:metricText(mb[i])})),["属性","方案 A","方案 B"]);
 if(model.gauge){const ga=model.gauge(data.a,s,a),gb=model.gauge(data.b,s,b),overflow=ga.overflow>0||gb.overflow>0;$("gauges").innerHTML='<div class="gauge-scale"><span></span><div class="tick-track"><span>0%<small>局内</small></span><span>'+esc(ga.mid??ga.max/2)+'%<small>'+(model.armor?'首次满暴':'中点')+'</small></span><span>'+esc(ga.max)+'%<small>上限</small></span></div></div>'+[["A",ga],["B",gb]].map(([g,v])=>'<div class="gauge-row"><div class="gauge-label"><b>方案 '+g+'</b><span>'+fmt(v.value,1)+'%</span></div><div class="gauge-track" role="meter" aria-label="方案 '+g+' '+esc(v.label)+'" aria-valuemin="0" aria-valuemax="'+v.max+'" aria-valuenow="'+clamp(v.value,0,v.max)+'"><div class="gauge-fill" style="width:'+clamp(v.value/v.max*100,0,100)+'%"></div><i></i><i></i></div></div>').join("")+'<div class="gauge-status'+(overflow?' warn':'')+'"><b>'+(overflow?'!':'✓')+'</b><span>'+(overflow?'超过 '+ga.max+'% 的部分无额外收益。':'两套方案均未溢出'+(model.armor?'锐暴':'暴击')+'上限。')+'</span></div><p class="gauge-detail">A '+esc(ga.message)+'　·　B '+esc(gb.message)+'</p>' ;}else{$("gauges").innerHTML='<p>该角色暂无专用状态检查。</p>';}
 const inc=(model.increments||[]).map(i=>({label:i.label,symbol:i.symbol,detail:i.detail,a:a.score>0?(model.evaluate(i.apply(data.a,s),s).score/a.score-1)*100:null,b:b.score>0?(model.evaluate(i.apply(data.b,s),s).score/b.score-1)*100:null}));const maxA=Math.max(...inc.map(i=>i.a??-Infinity)),maxB=Math.max(...inc.map(i=>i.b??-Infinity));const pc=n=>n===null?"—":(n>=0?"+":"")+fmt(n)+"%";$("marginals").innerHTML=table(inc.map(i=>({label:i.label,symbol:i.symbol,detail:i.detail,a:pc(i.a),b:pc(i.b),bestA:i.a!==null&&i.a===maxA,bestB:i.b!==null&&i.b===maxB})),["副词条（单次）","方案 A 收益","方案 B 收益"]);
 updateSummary(a,b);
 renderSlot();
 save();}
function switchModel(m){if(!m)return;model=m;data=load(m);editGroup="a";slot=model.sun?"five":"four";agents();staticUI();fields();render();}
function updateField(el,finish){const g=el.dataset.group,f=(g==="s"?model.settings:model.fields).find(f=>f.key===el.dataset.key);if(!f||!data[g])return;if(f.type==="select"){if(f.options.some(o=>o.value===el.value))data[g][f.key]=el.value;}else{if(el.value.trim()!==""&&Number.isFinite(el.valueAsNumber))data[g][f.key]=clamp(el.valueAsNumber,f.min,f.max);if(finish)el.value=String(data[g][f.key]);}render();}
function openDialog(type){$("dialog-result").hidden=true;$("dialog").classList.remove("configure");$("dialog-title").textContent=type==="changes"?"更新日志":"数据与公式 · "+model.name;$("dialog-body").innerHTML=type==="changes"?'<p><b>V0.6 / FIVE AGENTS</b></p><p>新增克拉蕾、希格莉德、赛维里安、佩洛伊斯。挽昼支持丽娜和知更鸟增益，新增 5 号位穿透率与属性伤害对比。各角色独立保存方案。旧版 72% 转为同值的自动计算，自定义增益保留手填模式。</p><p><b>V0.5 / TRIPLE BEAT · SNAPSHOT</b></p><p>修正挽昼袖套，新增拉绳、阻尼回收、手机闪光与三人表情变化。</p><p><b>V0.4 / TRIPLE BEAT</b></p><p>按照已确认的参考图重构网页布局，使用原分辨率人物与品牌美术，计算引擎保持独立。新增实际 A/B 词条收益、可编辑共用锐暴参数、紧凑桌面及移动端布局。</p><p>V0.3：导航改造；V0.2：拼贴视觉；V0.1：挽昼面板模型。</p>':'<p class="dialog-formula">'+esc(model.formula)+'</p>'+(model.formulaNotes||[]).map(t=>'<p>'+esc(t)+'</p>').join("")+'<h3>参数说明</h3>'+[...model.fields,...model.settings].map(f=>'<p><b>'+esc(f.label)+'</b>　'+esc(f.help||"")+'</p>').join("")+'<p class="dialog-note">'+esc(model.note)+'</p><h3>资料来源</h3><div class="dialog-links">'+(model.sources||[]).map(r=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(r.url)+'">'+esc(r.label)+' ↗</a>').join("")+'</div>';if(!$("dialog").open)$("dialog").showModal();}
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
function updateSummary(a,b){
 const s=data.s,v=data[editGroup],p=a.party;
 const duo=model.sun&&(s.robin!=="off"||s.rina!=="off");
 $("preset").textContent=duo?"清除队友":"丽娜 + 知更鸟";
 $("preset").setAttribute("aria-pressed",String(!!duo));
 $("gear-btn").textContent="方案 "+editGroup.toUpperCase()+" · "+(model.sun?({monument:"星之碑",rose:"荆棘玫瑰",none:"自定义"})[v.set]+" / ":"")+"补充 ↗";
 const names=model.sun?[s.rina!=="off"?"丽娜":"",s.robin!=="off"?"知更鸟":""].filter(Boolean).join(" + "):"";
 const summary=duo?("防御 +"+Number(p.def.toFixed(1))+" · 穿透 +"+percent(p.pen)):
    (model.sun?(s.critSource==="manual"?"手填暴击 +"+percent(s.extraCrit):"双辅未开启"):
      (model.armor?"锐暴上限 200%":"暴击上限 100%"));
 $("buff").textContent=summary;
 $("buff").title=names;
 $("method").textContent=model.sun?(s.critSource==="manual"?"手填暴击 +"+percent(s.extraCrit):"自动暴击")+(s.critMode==="raw"?" · 原始暴击率":" · 已含转化"):model.armor?(s.critMode==="raw"?"原始暴击率":"已含暴伤转化"):"当前生效状态";

 $("live-result").textContent=$("winner").textContent+" "+$("lead").textContent;
 const foot=$("breakdown");
 if(foot){
   const f=(e,g)=>'<div><b>'+g+'</b><span>'+model.title+' '+fmt(e.power,1)+'</span><span>暴击 '+percent(e.total)+'</span><span>'+ (model.armor?"锐暴 ":"暴伤 ")+percent(e.critBonus)+'</span><span>增伤 '+percent(e.dmg)+'</span><span>穿透率 '+percent(e.pen)+'</span><span>剩余防御 '+fmt(e.residual,1)+'</span></div>';
   foot.innerHTML=(model.sun?'<p>'+esc(names||"双辅未开启")+'　防御 +'+fmt(p.def,1)+'　穿透率 +'+percent(p.pen)+'　增伤 +'+percent(p.dmg+(s.robin==="off"?0:({off:0,shield:0,one:8.5,two:17})[s.birdGear]))+'</p>':"")+f(a,"A")+f(b,"B");
 }
}
function renderSlot(){
 const five=slot==="five",g=editGroup.toUpperCase(),s=data.s;
 $("tab-4").setAttribute("aria-pressed",String(!five));$("tab-5").setAttribute("aria-pressed",String(five));
 $("slot-title").textContent=(five?model.el+"伤与穿透":"4 号位换盘")+" · "+g;
 const result=model.compare(data[editGroup],s,slot);
 if(result.error||!result.peak){$("advice").innerHTML='<p>'+esc(result.error||"请先输入有效面板")+'</p>';return;}
 const rows=result.rows,rank=[...rows].sort((a,b)=>b.score-a.score);
 const diff=lead(rank[0].score,rank[1].score);
 const bars=rows.map(r=>'<div class="slot-row'+(r.best?'':' secondary')+'"><div><strong>'+esc(r.label)+'</strong><small>'+esc(r.detail)+'</small></div><div class="slot-track"><div class="slot-fill" style="width:'+r.relative+'%"></div></div><b>'+fmt(r.score,1)+'</b></div>').join("");
 const title=rank[1].best?"持平":rank[0].label.split(' ')[0];
 const hint=five?"敌防 "+Number(s.enemyDef.toFixed(1))+" · 仅替换 5 号位主属性，其余词条不变。":"已扣除所选 4 号主属性，按相同副词条模拟。";
 $("advice").innerHTML='<div class="slot-content"><div class="slot-bars">'+bars+'</div><div class="recommend"><small>方案 '+g+' 优选</small><strong>'+esc(title)+'</strong><span>'+esc(rank[1].best?"相同期望":diff==="—"?"—":"+"+diff)+'</span></div></div><p class="slot-foot">'+hint+(five?' <button type="button" id="enemy-edit">调整敌防 ↗</button>':' 领先幅度相对次优。')+'</p>';
}
function config(which){
 const gear=which==="gear",g=gear?editGroup:"s";
 let entries=(gear?model.fields:model.settings).filter(x=>x.group);
 const groups=[...new Set(entries.map(f=>f.group))];
 const first=which==="team"?(model.sun?"丽娜":"队伍与其他增益"):which==="enemy"?"敌人与穿透":null;
 const order=first?[first,...(first==="丽娜"?["知更鸟"]:[])]:[];
 const priority=x=>order.includes(x)?order.indexOf(x):order.length;
 groups.sort((a,b)=>priority(a)-priority(b));
 const title=gear?"方案 "+g.toUpperCase()+" · 装备补充":"队伍与战斗设置";
 $("dialog-title").textContent=model.name+" / "+title;
 $("dialog").classList.add("configure");
 $("dialog-result").hidden=false;
 $("dialog-body").innerHTML='<div id="breakdown"></div><p class="hint">'+(gear?'此处只影响方案 '+g.toUpperCase()+'。排除 5 号位、套装及共用条件已计入的数值。':'以下设置对 A、B 同时生效。只计入当前招式生效的增益，修改后自动保存。')+'</p><div class="config-grid">'+groups.map(label=>{
   const members=entries.filter(f=>f.group===label);
   return '<section><h3>'+esc(label)+'</h3>'+members.map(f=>fieldHTML(f,g,data[g][f.key])).join("")+'<p>'+esc(({
     "丽娜":"核心 F，穿透率填局外值。人偶离场请关闭共享。近人偶按 10 米内计算。",
     "知更鸟":"最多计 26,000 生命。此组仅在协奏开启时计入。12 级特殊技提供 800 / 1,000 防御。",
     "敌人与穿透":"953 为示例敌防。按 60 级攻击方计算，减防和无视防御加算，与穿透率乘算。",
     "技能与面板":model.sun?"自动计算极昼、音擎与套装的暴击率。手填模式不重复计入自动暴击。基础防御仅用于词条和换盘估算。":"基础攻防填角色和音擎白值之和，仅用于词条和换盘估算。",
     "队伍与其他增益":"只补充未被开关计入的加成。增伤仅限同一乘区。",
     "装备补充":"穿透值填固定数值。额外穿透率不含 5 号位，额外增伤不含已选效果。"
   })[label])+'</p></section>';
 }).join("")+'</div>';
 render();$("dialog").showModal();$("dialog").scrollTop=0;
}
for(const k of ["a","b"])$("quick-"+k).onclick=()=>{setEditor(k);render();};
$("done").onclick=()=>$("dialog").close();
$("team-btn").onclick=()=>config("team");
$("gear-btn").onclick=()=>config("gear");
$("more-btn").onclick=()=>config("all");
$("tab-4").onclick=()=>{slot="four";renderSlot();};
$("tab-5").onclick=()=>{slot="five";renderSlot();};
$("advice").onclick=e=>{if(e.target.id==="enemy-edit")config("enemy");};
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
