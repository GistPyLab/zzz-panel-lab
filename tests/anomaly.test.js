const test=require("node:test");
const assert=require("node:assert/strict");
require("../js/models");
require("../js/anomaly");
const models=global.PanelModels.slice(5);
const [V,R,P]=models;
const ev=(m,v={},s={})=>m.evaluate({...m.defaults,...v},{...m.conditions,...s});
function near(a,b){assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-7,a+" != "+b);}
test("33 distinct presets within their panels, all options, score targets and disc swaps stay finite",()=>{
  assert.deepEqual(models.map(m=>m.team.list.length),[10,13,10]);
  for(const m of models){
    const keys=m.settings.map(f=>f.key);
    assert.equal(new Set(keys).size,keys.length);
    assert.equal(new Set(m.team.list).size,m.team.list.length);
    for(const [fs,d] of [[m.settings,m.conditions],[m.fields,m.defaults],[m.fields,m.alternate]]){
      for(const f of fs)assert.ok(f.type==="select"?f.options.some(o=>o.value===d[f.key]):Number.isFinite(d[f.key]),m.id+" "+f.key);
    }
    for(const squad of [...m.team.list,"off"]){
      const c={...m.conditions,squad};
      const actors=m.team.members(c);
      assert.equal(new Set([m.id,...actors]).size,squad==="off"?1:3);
      for(const metric of m.settings.find(f=>f.key==="metric").options.map(o=>o.value)){
        const s={...c,metric};
        for(const v of [m.defaults,m.alternate]){
          const e=m.evaluate(v,s);
          assert.ok(e.score>0&&Number.isFinite(e.score));
          near(e.score,e.rows.find(r=>r.key===metric).value);
          for(const slot of ["four","five"]){
            const {rows,peak}=m.compare(v,s,slot);
            assert.ok(rows.every(r=>r.relative>=0&&r.relative<=100+1e-7));
            near(rows.find(r=>r.key===v[slot]).score,e.score);
            near(Math.max(...rows.map(r=>r.score)),peak);
            assert.ok(rows.some(r=>r.best));
          }
          for(const i of m.increments)assert.ok(Number.isFinite(m.evaluate(i.apply(v,s),s).score));
        }
      }
      for(const f of m.settings.filter(f=>!f.member||actors.includes(f.member))){
        for(const val of f.type==="select"?f.options.map(o=>o.value):[f.min,f.max]){
          const e=ev(m,{},{squad,[f.key]:val});
          assert.ok(e.rows.every(r=>Number.isFinite(r.value)&&r.value>=0),m.id+" "+squad+" "+f.key);
        }
      }
    }
  }
});
test("Phoenix: 155–255 independent crit, no Disorder crit, time rounding and expired anomaly",()=>{
 const low=ev(P,{am:105}),half=ev(P,{am:205}),full=ev(P,{am:255});
 near(low.crit,30);near(half.crit,65);near(full.crit,100);near(ev(P,{am:366}).crit,100);
 near(ev(P,{am:155,plusAM:100}).crit,30);
 near(full.cd,40);near(ev(P,{},{squad:"off"}).cd,25);
 const plain=ev(P,{},{scorch:"off"});
 near(full.anomaly,1.4*plain.anomaly);near(full.vortex,1.4*plain.vortex);
 near(low.disorder,full.disorder);near(plain.disorder,full.disorder);
 near(full.disorderMult,1250);near(full.vortexMult,1700);
 near(ev(P,{},{elapsed:2.1}).disorderMult,1200);
 near(ev(P,{},{elapsed:10}).disorder,0);
 near(ev(P,{},{elapsed:10}).vortex,0);
 near(ev(P,{},{squad:"remielle+burnice"}).multiplier,1300);
 assert.ok(ev(P,{},{squad:"remielle+vivian"}).hasPair);
 assert.ok(!full.hasPair);
});
test("Phoenix: neutral 60-level hand calculation, PEN cap, resistance and threshold",()=>{
 const s={enemyDef:0,squad:"off",coreAP:"off",scorch:"off",elapsed:4};
 const v={atk:2000,ap:300,am:200,five:"other"};
 const e=ev(P,v,s);
 near(e.anomaly,2000*3*2*10);near(e.disorder,2000*3*2*10.5);near(e.buildup,200);
 near(ev(P,{...v,set:"on"},{...s,resist:20}).buildup,200);
 near(ev(P,{...v,pen:88,five:"pen"}).pen,100);
 near(ev(P,{...v,flat:90,five:"pen"},{shred:15}).residual,953*.85*.76-90);
 const {threshold,outside}=P.compare(P.defaults,P.conditions,"five");
 const [a,b]=P.compare({...P.defaults,damage:threshold-outside},P.conditions,"five").rows;
 near(a.score,b.score);
});
test("Velina: wind conversion caps, cyclone and windbite are scoped, reaction uses non-wind source",()=>{
 const a=ev(V),b=ev(V,{five:"pen",flat:98,ap:805,atk:4001,damage:55});
 near(a.disorder,b.disorder);near(a.vortex,b.vortex);assert.notEqual(a.anomaly,b.anomaly);
 near(a.am,196);near(a.dmg,83);near(ev(V,{er:1.2}).am,112);
 near(ev(V,{er:1.22}).am,113);near(ev(V,{er:5}).am,196);
 near(a.lower,14);near(ev(V,{},{squad:"off"}).lower,7);
 near(ev(V,{},{windbite:"on"}).vortexMult,1850);
 near(ev(V,{},{hit:"cyclone"}).eff,30);
 near(ev(V,{},{srcPen:50}).anomaly,a.anomaly);
 assert.ok(ev(V,{},{srcPen:50}).vortex>a.vortex);
 near(ev(V,{},{squad:"remielle+aria"}).vortexMult,650+22*62.5);
 near(ev(V,{},{squad:"remielle+yanagi"}).disorderMult,450+8*125+250);
 near(ev(V,{},{squad:"remielle+alice"}).disorderMult,450+8*(7.5+18));
});
test("Remielle: 4000 cap, ally PEN is recorded, own PEN only affects direct damage",()=>{
 const a=ev(R),b=ev(R,{pen:24,flat:50,damage:66});
 near(a.anomaly,b.anomaly);near(a.disorder,b.disorder);near(a.buildup,b.buildup);
 assert.ok(b.direct>a.direct);
 near(a.conversion,17.2);near(a.rBoost,1600);
 near(ev(R,{atk:3990}).rBoost,1596);near(ev(R,{atk:5000}).rBoost,1600);
 near(ev(R,{},{squad:"phoenix+yuzuha"}).rBoost,480);
 near(ev(R,{},{squad:"phoenix+yuzuha"}).conversion,7.2);
 near(ev(R,{},{charges:"1"}).anomaly*3,a.anomaly);
 near(a.multiplier,3*(320+360*.2));
 assert.ok(ev(R,{},{srcPen:24}).anomaly>a.anomaly);
 near(ev(R,{},{prism:"off"}).buildup*1.15,a.buildup);
 near(ev(R,{},{rSkill:0}).party.dmg,0);
});
test("Deselected teammates cannot leak passive effects or equipment into a different team",()=>{
 const s={squad:"vivian+yuzuha"};
 const a=ev(P,{},s),b=ev(P,{},{...s,vWeapon:"on",rWeapon:"on",windbite:"on",rAtk:2400,rAP:822,rSkill:14});
 assert.deepEqual(a,b);
 near(a.party.atk,1200);near(a.party.dmg,15);near(a.party.ab,20);near(a.party.db,20);
 near(a.party.eff,20);near(a.conversion,0);near(a.lower,0);
 const c=ev(P,{},{vWeapon:"on",rWeapon:"on"});
 near(c.ap,P.defaults.ap+85+60);near(c.conversion,20.2);near(c.party.dmg,48);
 near(ev(P,{},{squad:"yu+yuzuha",stun:"chain"}).eff,80);
});
