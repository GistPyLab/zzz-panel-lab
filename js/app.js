/* Generic UI for registered character models. */
(function(){
"use strict";
const models=window.PanelModels||[];
const $=id=>document.getElementById(id);
const key="zzz-panel-lab:v1";
let persistent=true, stored={};
try{stored=JSON.parse(localStorage.getItem(key)||"{}")||{};}catch(e){persistent=false;}
let model=models.find(m=>m.id===stored.active)||models[0], data, editGroup="a";
if(!model){$("character-name").textContent="暂无角色模型";return;}
const fmt=(n,d=2)=>Number.isFinite(n)?n.toLocaleString("zh-CN",{minimumFractionDigits:d,maximumFractionDigits:d}):"—";
const num=(n,min,max)=>Math.max(min,Math.min(max,n));
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function clean(saved,defaults,fields){
 const out={...defaults};
 fields.forEach(f=>{
   const v=saved?.[f.key];
   if(f.type==="select"){if(f.options.some(o=>o.value===v))out[f.key]=v;}
   else if(typeof v==="number"&&Number.isFinite(v))out[f.key]=num(v,f.min,f.max);
 });
 return out;
}
function load(m){
 const old=stored[m.id]||{};
 return {a:clean(old.a,m.defaults,m.fields),b:clean(old.b,m.alternate||m.defaults,m.fields),s:clean(old.s,m.conditions,m.settings)};
}
function save(){
 stored[model.id]=data;stored.active=model.id;
 try{localStorage.setItem(key,JSON.stringify(stored));}
 catch(e){persistent=false;}
 $("storage-status").textContent=persistent?"自动保存":"未启用本地保存";
}
function fieldHTML(f,group,value){
 const id=group+"-"+f.key;
 const control=f.type==="select"?'<select id="'+esc(id)+'" data-group="'+group+'" data-key="'+esc(f.key)+'">'+f.options.map(o=>'<option value="'+esc(o.value)+'"'+(o.value===value?' selected':'')+'>'+esc(o.label)+'</option>').join("")+'</select>':'<input id="'+esc(id)+'" data-group="'+group+'" data-key="'+esc(f.key)+'" type="number" inputmode="decimal" min="'+f.min+'" max="'+f.max+'" step="'+f.step+'" value="'+esc(value)+'" aria-describedby="'+esc(id)+'-hint">';
 return '<div class="field"><label for="'+esc(id)+'">'+esc(f.label)+'<small id="'+esc(id)+'-hint">'+esc(f.help||"")+'</small></label><div class="input-wrap">'+control+(f.unit?'<span class="unit">'+esc(f.unit)+'</span>':'')+'</div></div>';
}
function renderAgents(){
 const query=$("search").value.trim().toLowerCase();
 $("agents").innerHTML=models.filter(m=>[m.name,m.roman,m.element,m.type].join(" ").toLowerCase().includes(query)).map(m=>'<button type="button" class="agent'+(m.id===model.id?' selected':'')+'" data-agent="'+esc(m.id)+'" aria-pressed="'+(m.id===model.id)+'"><span class="agent-mark">'+((m.theme?.thumbnail||m.theme?.portrait)?'<img src="'+esc(m.theme.thumbnail||m.theme.portrait)+'" alt="" loading="lazy">':esc(m.mark||"✦"))+'</span><span><b>'+esc(m.name)+'</b><small>'+esc(m.element)+' · '+esc(m.type)+'</small></span></button>').join("")||'<p class="hint">暂无匹配角色</p>';
}
function setEditor(g){
 editGroup=g; for(const k of ["a","b"]){$("fields-"+k).hidden=k!==g;$("edit-"+k).setAttribute("aria-pressed",String(k===g));}
}
function renderFields(){
 ["a","b"].forEach(g=>{$("fields-"+g).innerHTML=model.fields.map(f=>fieldHTML(f,g,data[g][f.key])).join("");});
 $("settings-fields").innerHTML=model.settings.map(f=>fieldHTML(f,"s",data.s[f.key])).join("");
 setEditor(editGroup);
}
function renderStatic(){
 document.documentElement.style.setProperty("--orange",model.accent||"#ef7940");
 $("character-name").textContent=model.name;
 $("roman").textContent=model.roman;
 $("mark").textContent=model.mark||"✦";
 $("gauge-title").textContent=model.gaugeTitle||"状态检查";
 for(const [id,path,fallback] of [["portrait-art",model.theme?.portrait,model.theme?.portraitFallback],["banner-art",model.theme?.banner,model.theme?.bannerFallback]]){const img=$(id);img.hidden=!path;img.dataset.fallback=fallback||"";img.dataset.fallbackUsed="false";img.classList.remove("preview-art");if(path)img.src=path;else img.removeAttribute("src");}
 $("hero-art").classList.toggle("no-art",!model.theme?.portrait);
 $("version").textContent="VERSION "+model.version;
 $("tags").innerHTML=[model.element,model.type].map(t=>'<span>'+esc(t)+'</span>').join("");
 $("description").textContent=model.description;
 $("hero-formula").textContent=model.formula;
 $("formula-text").textContent=model.formula;
 $("formula-notes").innerHTML=(model.formulaNotes||[]).map(t=>'<p>'+esc(t)+'</p>').join("");
 $("model-note").textContent=model.note;
 $("sources").innerHTML='<div class="source-list">'+(model.sources||[]).map(s=>'<a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.label)+' ↗</a>').join("")+'</div>';
}
const bar=(name,ratio,unit,kind)=>'<div class="bar-row"><span>'+esc(name)+'</span><div class="track"><div class="fill '+kind+'" style="width:'+num(ratio,0,100)+'%"></div></div><span class="bar-value">'+esc(unit)+'</span></div>';
function table(rows){return '<div class="table-wrap"><table><thead><tr><th scope="col">属性</th><th scope="col">方案 A</th><th scope="col">方案 B</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.label)+(r.detail?'<small>'+esc(r.detail)+'</small>':'')+'</td><td class="'+(r.best==="a"?'best':'')+'">'+esc(r.a)+'</td><td class="'+(r.best==="b"?'best':'')+'">'+esc(r.b)+'</td></tr>').join("")+'</tbody></table></div>';}
function render(){
 const s=data.s,a=model.evaluate(data.a,s),b=model.evaluate(data.b,s),max=Math.max(a.score,b.score);
 $("score-a").textContent=fmt(a.score);$("score-b").textContent=fmt(b.score);
 $("hero-formula").textContent=model.previewFormula?.(data.a,data.b,s)||model.formula;
 const equal=Math.abs(a.score-b.score)<1e-8, win=a.score>=b.score?"A":"B", min=Math.min(a.score,b.score);
 $("winner").textContent=equal?"两套方案持平":"方案 "+win+" 相对更优";
 for(const g of ["a","b"]){const winning=!equal&&win.toLowerCase()===g;$("card-"+g).classList.toggle("is-winner",winning);$("state-"+g).textContent=winning?"· 领先":"";}
 $("lead").textContent=equal?"0.00%":min>0?"+"+fmt((max/min-1)*100)+"%":"—";
 $("lead-note").textContent=equal?"期望伤害评分相同":min>0?"相对于较低评分方案":"较低方案评分为零，无法计算相对提升";
 $("compare-bars").innerHTML=bar("A",max>0?a.score/max*100:0,fmt(max>0?a.score/max*100:0)+"%","a")+bar("B",max>0?b.score/max*100:0,fmt(max>0?b.score/max*100:0)+"%","b");
 const ma=model.metrics(data.a,s,a),mb=model.metrics(data.b,s,b);
 const raw=model.fields.map(f=>({label:f.label,a:fmt(data.a[f.key],f.step<1?1:0)+f.unit,b:fmt(data.b[f.key],f.step<1?1:0)+f.unit}));
 $("metrics").innerHTML=table([...raw,...ma.map((m,i)=>({label:m.label,a:fmt(m.value,m.digits??1)+m.unit,b:fmt(mb[i].value,mb[i].digits??1)+mb[i].unit}))]);
 $("gauges").innerHTML=model.gauge?["a","b"].map(g=>{
   const v=model.gauge(data[g],s,g==="a"?a:b);
   return '<div class="gauge"><div class="gauge-top"><span>方案 '+g.toUpperCase()+' · '+esc(v.label)+'</span><strong>'+fmt(v.value,1)+'%</strong></div><div class="track" role="meter" aria-label="'+esc(v.label)+'" aria-valuemin="0" aria-valuemax="'+v.max+'" aria-valuenow="'+num(v.value,0,v.max)+'"><div class="fill '+g+'" style="width:'+num(v.value/v.max*100,0,100)+'%"></div>'+(v.mid!==undefined?'<i class="mid" style="left:'+num(v.mid/v.max*100,0,100)+'%"></i>':'')+'</div><div class="ticks"><span>0%</span>'+(v.mid!==undefined?'<span>'+v.mid+'%</span>':'')+'<span>'+v.max+'%</span></div><p class="'+(v.overflow>0?'warn':'')+'">'+esc(v.message)+'</p></div>';
 }).join(""):"";
 const increments=(model.increments||[]).map(i=>{
   const aa=a.score>0?(model.evaluate(i.apply(data.a,s),s).score/a.score-1)*100:null;
   const bb=b.score>0?(model.evaluate(i.apply(data.b,s),s).score/b.score-1)*100:null;
   return {label:i.label,detail:i.detail,aa,bb};
 });
 const am=Math.max(...increments.map(r=>r.aa??-Infinity)),bm=Math.max(...increments.map(r=>r.bb??-Infinity));
 const percent=n=>n===null?"—":(n>=0?"+":"")+fmt(n)+"%";
 $("marginals").innerHTML=table(increments.map(r=>({label:r.label,detail:r.detail,a:percent(r.aa),b:percent(r.bb),best:r.aa!==null&&r.aa===am?"a":r.bb!==null&&r.bb===bm?"b":""})));
 $("advice").innerHTML=(model.advice?model.advice(data.a,s,a):[]).map(t=>'<div class="advice-item"><span class="slot">'+esc(t.label)+'</span><div><strong>'+esc(t.value)+'</strong><p>'+esc(t.detail)+'</p></div></div>').join("");
}
function switchModel(next){
 if(!next)return;
 if(data)save();
 model=next;data=load(model);editGroup="a";
 renderAgents();renderFields();renderStatic();render();save();
}
function updateField(el,finish){
 const group=el.dataset.group, field=(group==="s"?model.settings:model.fields).find(f=>f.key===el.dataset.key);
 if(!field||!data[group])return;
 if(field.type==="select"){
   if(field.options.some(o=>o.value===el.value))data[group][field.key]=el.value;
 }else{
   if(el.value.trim()!==""&&Number.isFinite(el.valueAsNumber))data[group][field.key]=num(el.valueAsNumber,field.min,field.max);
   if(finish)el.value=String(data[group][field.key]);
 }
 render();save();
}
document.addEventListener("input",e=>{
 if(e.target.id==="search"){renderAgents();return;}
 if(e.target.matches("input[data-group]"))updateField(e.target,false);
});
document.addEventListener("change",e=>{if(e.target.matches("[data-group][data-key]"))updateField(e.target,true);});
document.addEventListener("focusout",e=>{if(e.target.matches("input[data-group]"))updateField(e.target,true);});
$("agents").addEventListener("click",e=>{const b=e.target.closest("[data-agent]");if(b)switchModel(models.find(m=>m.id===b.dataset.agent));});
$("edit-a").addEventListener("click",()=>setEditor("a"));
$("edit-b").addEventListener("click",()=>setEditor("b"));
for(const id of ["portrait-art","banner-art"]){$(id).addEventListener("error",()=>{const img=$(id);if(img.dataset.fallback&&img.dataset.fallbackUsed!=="true"){img.dataset.fallbackUsed="true";img.classList.add("preview-art");img.src=img.dataset.fallback;return;}img.hidden=true;if(id==="portrait-art")$("hero-art").classList.add("no-art");});}
$("swap").addEventListener("click",()=>{[data.a,data.b]=[data.b,data.a];renderFields();render();save();});
$("reset").addEventListener("click",()=>{editGroup="a";data={a:{...model.defaults},b:{...model.alternate||model.defaults},s:{...model.conditions}};renderFields();render();save();});
document.querySelectorAll(".rail a").forEach(link=>link.addEventListener("click",()=>{document.querySelectorAll(".rail a").forEach(a=>a.classList.toggle("active",a===link));if(link.getAttribute("href")==="#formula")$("formula").open=true;}));
document.querySelector(".formula-link").addEventListener("click",()=>{$("formula").open=true;});
switchModel(model);
})();
