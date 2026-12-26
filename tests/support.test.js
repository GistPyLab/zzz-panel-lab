const test=require("node:test");
const assert=require("node:assert/strict");
require("../js/models");
require("../js/anomaly");
require("../js/support");
const models=global.PanelModels.filter(m=>m.support);
const [N,X,B]=models;
const ev=(m,v={},s={})=>m.evaluate({...m.defaults,...v},{...m.conditions,...s});
const near=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-6,a+" != "+b);
test("Eleven agents and 32 support presets have valid independent defaults",()=>{
  assert.equal(new Set(PanelModels.map(m=>m.id)).size,11);
  assert.deepEqual(models.map(m=>m.team.list.length),[12,13,7]);
  for(const m of models){
    for(const [fs,d] of [[m.settings,m.conditions],[m.fields,m.defaults],[m.fields,m.alternate]]){
      assert.equal(new Set(fs.map(f=>f.key)).size,fs.length);
      for(const f of fs)assert.ok(f.options?f.options.some(o=>o.value===d[f.key]):
        Number.isFinite(d[f.key])&&d[f.key]>=f.min&&d[f.key]<=f.max,m.id+" / "+f.key);
    }
    assert.equal(m.team.list.length,new Set(m.team.list).size);
    for(const squad of [...m.team.list,"off"]){
      const s={...m.conditions,squad};
      assert.deepEqual(m.team.members(s),squad==="off"?[]:squad.split("+"));
      if(squad!=="off")assert.equal(new Set([m.id,...m.team.members(s)]).size,3);
      for(const f of m.settings.concat(m.fields)){
        if(f.member&&!m.team.members(s).includes(f.member))continue;
        for(const v of f.options?f.options.map(o=>o.value):[f.min,f.max]){
          const r=m.settings.includes(f)?ev(m,{},{squad,[f.key]:v}):ev(m,{[f.key]:v},{squad});
          for(const row of r.rows)assert.ok(Number.isFinite(row.value)&&row.value>=-1e-8,[m.id,squad,f.key,v,row.key].join("/"));
        }
      }
    }
  }
});
test("Every slot and metric reproduces the equipped build for both plans and every team",()=>{
  for(const m of models)for(const squad of [...m.team.list,"off"])for(const v of [m.defaults,m.alternate]){
    const before=JSON.stringify(v);
    for(const row of ev(m,v,{squad}).rows){
      const s={...m.conditions,squad,metric:row.key};
      for(const slot of ["four","five","six"]){
        const r=m.compare(v,s,slot);
        assert.equal(r.rows.filter(d=>d.selected).length,1);
        near(r.rows.find(d=>d.selected).score,row.value);
        assert.ok(r.rows.some(d=>d.best));
        for(const d of r.rows)assert.ok(d.relative>=0&&d.relative<=100.000001);
        if(slot==="five")assert.ok(r.rows.some(d=>d.key==="pen"));
      }
      for(const item of m.increments)assert.ok(Number.isFinite(m.evaluate(item.apply(v,s),s).score));
    }
    assert.equal(JSON.stringify(v),before);
  }
});
test("Norma only converts initial crit on relevant actions, independently of stun stacks",()=>{
  const v={gear:"none",impact:100,crit:50};
  near(ev(N,v).daze,541.2);
  near(ev(N,{...v,crit:100}).daze,541.2*1.4);
  near(ev(N,{...v,crit:125}).cd,N.defaults.cd+85);
  near(ev(N,{...v,crit:120},{action:"chain"}).daze,297);
  near(ev(N,{...v,crit:80},{action:"assist"}).daze,499.6);
  near(ev(N,{...v,crit:80},{action:"turret"}).daze,227.2*1.24);
  near(ev(N,{...v,extraCrit:60},{resDaze:30,taken:20}).daze,541.2*.7*1.2);
  near(ev(N,{...v,stacks:"0"}).extension,0);
  near(ev(N,{...v,stacks:"1"}).extension,2);
  near(ev(N,{...v,stacks:"4"}).stun,162);
  near(ev(N,{...v,stacks:"10"}).stun,180);
  near(ev(N,v,{link:"off"}).stun,150);
  near(ev(N,v,{salvo:"off"}).gain,20);
  near(ev(N,v,{salvo:"off",window:"off"}).gain,0);
  near(ev(N,{...v,gear:"2"},{back:"on"}).energy,N.defaults.er+.4);
  near(ev(N,{gear:"0"},{squad:"yixuan+lucia"}).party.sheer,900);
  near(ev(N,{sheer:2000},{squad:"yixuan+lucia"}).power,N.defaults.atk+870+1200);
});
test("Roxy separates initial energy, combat crit, attribute matching and non-stacking extensions",()=>{
  const v={gear:"none",er:1.2,impact:100,crit:80};
  near(ev(X,v).impact,100);
  near(ev(X,{...v,er:1.209}).impact,100);
  near(ev(X,{...v,er:1.21}).impact,100.4);
  near(ev(X,{...v,er:3.12}).impact,176.8);
  near(ev(X,{...v,er:5}).power-ev(X,v).power,960);
  near(ev(X,{...v,gear:"active"}).daze,695.1*1.16);
  near(ev(X,v).critGift,16);
  near(ev(X,{...v,gear:"idle"}).critGift,20);
  near(ev(X,v,{squad:"pyrois+sunna"}).critGift,32);
  near(ev(X,v,{squad:"severian+sunna",infusion:"wind"}).critGift,32);
  near(ev(X,v,{infusion:"wind"}).critGift,0);
  near(ev(X,v,{infusion:"off"}).critGift,0);
  near(ev(X,v,{squad:"claret+norma"}).stun,210);
  near(ev(X,v,{squad:"claret+norma"}).extension,2);
  near(ev(X,v,{squad:"off"}).stun,150);
  near(ev(X,v,{squad:"off"}).exposure,0);
});
test("Robin has discrete DEF thresholds but continuous shields and independent skill states",()=>{
  for(const [hp,d] of [[15000,0],[16999,0],[17000,100],[25999,900],[26000,1000],[36000,1000]]){
    near(ev(B,{hp}).defense,d);
    near(ev(B,{hp},{song:"normal"}).defense,d*.8);
    near(ev(B,{hp},{song:"off"}).defense,0);
    near(ev(B,{hp}).cap,.12*hp);
  }
  near(ev(B,{hp:26000},{songLevel:"16"}).defense,1150);
  for(const [action,f] of [["entry",.02],["follow",.04],["ex",.08]]){
    near(ev(B,{hp:26000},{action}).shield,26000*f);
    near(ev(B,{hp:26000,gear:"2"},{action}).shield,26000*f*1.15);
  }
  near(ev(B,{hp:20000,gear:"morph5"}).defense,400);
  near(ev(B,{gear:"2",set:"rabbit3"}).dmgGift,20+17+18);
  near(ev(B,{gear:"0"}).cdGift,15);
  near(ev(B,{},{song:"off",anthem:"off"}).gain,0);
  near(ev(B,{hp:26000}).gain,((1+1000/(2600+468))*2.1/1.9-1)*100);
  near(ev(B,{hp:26000},{squad:"sunbringer+roxy"}).gain,((1+1000/2600)*2.1/1.9-1)*100);
});
test("Party bonuses apply to the correct recipient and inactive members are removed",()=>{
  const r=ev(B);
  near(r.party.pen,39);near(r.party.atk,576);near(r.ally.def,468);near(r.ally.atk,0);
  const off=ev(B,{},{squad:"off",rina:"near",roxyGear:"on",normaGear:"2"});
  near(off.party.pen,0);near(off.ally.dmg,0);near(off.ally.def,0);
  near(ev(N,{},{squad:"sunbringer+robin",robin:"off"}).power,2250+800+870);
  near(ev(N,{set:"jazz"},{squad:"sigrid+sunna",sunnaSet:"jazz"}).dmgGift,45);
  near(ev(X,{set:"king"}).cdGift,20);
  near(ev(X,{set:"king"},{squad:"sigrid+astra-yao"}).cdGift,70);
});
test("Main stats are removed exactly once and zero-valued ties remain defined",()=>{
  const r=B.compare(B.defaults,B.conditions,"six");
  near(r.rows.find(d=>d.key==="er").values.hp,27300-.3*8754);
  near(r.rows.find(d=>d.key==="er").values.energy,2.16);
  near(r.rows.find(d=>d.key==="er").score,800);
  const x=X.compare(X.defaults,X.conditions,"six");
  near(x.rows.find(d=>d.key==="impact").values.impact,118+.4*120);
  const z=N.compare({...N.defaults,stacks:"0",gear:"none"},{...N.conditions,metric:"gain",salvo:"off"},"five");
  assert.ok(z.rows.every(d=>d.best&&d.relative===0));
  const five=N.compare(N.defaults,{...N.conditions,metric:"direct"},"five");
  const pen=five.rows.find(d=>d.key==="pen").values, fire=five.rows.find(d=>d.key==="elem").values;
  near(pen.pen-fire.pen,24);near(fire.dmg-pen.dmg,30);
  near(fire.direct/pen.direct,(100+fire.dmg)/(100+pen.dmg)*fire.mitigation/pen.mitigation);
  assert.ok(N.compare({...N.defaults,crit:2},N.conditions,"four").error);
});

test("Lead comparisons use total expected damage, including the unchanged part",()=>{
  const s={...B.conditions,metric:"gain",leadDmg:0,squad:"off"};
  const a=B.evaluate({...B.defaults,hp:16000},s);
  const b=B.evaluate({...B.defaults,hp:16000,set:"rabbit1"},s);
  near(a.gain,20);near(b.gain,26);
  near(b.basis/a.basis,1.05);
  near(b.rows.find(row=>row.key==="gain").basis,126);
  const results=B.compare(B.defaults,s,"six").rows;
  const hp=results.find(r=>r.key==="hp"),er=results.find(r=>r.key==="er");
  near(er.relative,100*(100+er.score)/(100+hp.score));
});
