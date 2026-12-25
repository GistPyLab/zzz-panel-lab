const test=require("node:test");
const assert=require("node:assert/strict");
require("../js/models.js");
const [sun,claret,ice,wind,ether]=global.PanelModels;
const settings=(m,squad,flags={})=>({...m.conditions,squad,...flags});
const ev=(m,squad,flags={},v={})=>m.evaluate({...m.defaults,...v},settings(m,squad,flags));
function near(a,b){assert.ok(Math.abs(a-b)<1e-7,a+" ≠ "+b);}
test("Every team uses exactly its selected pair and both plans have reproducible scores",()=>{
 let count=0;
 for(const m of PanelModels.slice(1)){
  assert.equal(new Set(m.settings.map(f=>f.key)).size,m.settings.length);
  assert.equal(new Set(m.team.list).size,m.team.list.length);
  for(const squad of m.team.list){
   count++;
   const s=settings(m,squad),members=squad.split("+");
   assert.equal(new Set(members).size,2);
   assert.deepEqual(m.team.members(s),members);
   assert.equal(m.team.labels[squad],members.map(k=>m.team.names[k]).join(" + "));
   for(const k of members){
    assert.ok(m.settings.some(f=>f.member===k));
    assert.ok(m.team.hints[m.team.names[k]]);
   }
   for(const v of [m.defaults,m.alternate]){
    const e=m.evaluate(v,s);
    assert.ok(Number.isFinite(e.score)&&e.score>0);
    const {rows,threshold,outside}=m.compare(v,s,"five");
    near(rows[0].score,e.score);
    near(rows[1].score,m.evaluate({...v,five:"pen"},s).score);
    near(rows[0].score/rows[1].score,(130+outside)/(100+outside)*
      (794+953*(1-e.ignore/100)*(1-(e.pen+24)/100))/(794+e.residual));
    assert.ok(threshold!==null);
    assert.ok(m.compare(v,s,"four").rows.some(r=>Math.abs(r.score-e.score)<1e-7));
   }
   // Exercise each teammate control with every legal option or both numeric limits.
   for(const f of m.settings.filter(f=>members.includes(f.member))){
    const values=f.options?f.options.map(o=>o.value):[f.min,f.max];
    for(const value of values){
     const e=ev(m,squad,{[f.key]:value});
     assert.ok(Number.isFinite(e.score)&&e.score>=0,m.name+" "+squad+" "+f.key);
     near(ev(m,"off",{[f.key]:value}).score,ev(m,"off").score);
    }
   }
  }
 }
 assert.equal(count,34);
});
test("Claret gets sharp damage, conditional shock and capped Rina DEF, no ordinary CD",()=>{
 const r="roxy+rina";
 const e=ev(claret,r,{roxyCrit:75,shock:"on",rina:"near",cradle:"20.2",roxyGear:"on"});
 near(e.critBonus,150+25+15);near(e.total,155.2);near(e.dmg,30+10+20.2+20);
 near(e.power,2560+468);near(e.pen,39);
 near(ev(claret,r,{roxyCrit:190}).critBonus,195);
 near(ev(claret,r,{infused:"off"}).critBonus,175);
 near(ev(claret,r,{rina:"off",cradle:"20.2"}).pen,0);
 near(ev(claret,r,{rina:"off",cradle:"20.2"}).dmg,30);
 near(ev(claret,r,{potential:"off"}).pen,29.6);
 near(ev(claret,r,{rinaPen:40}).party.def,41.6*6.5);
 const k=ev(claret,"koleda+rina");
 near(k.critBonus,187);near(k.dmg,65);
 near(ev(claret,"koleda+rina",{furnace:"off",blast:"off"}).dmg,30);
 const b=ev(claret,"norma+robin",{normaGear:"2",birdGear:"two",rabbit:"3"});
 near(b.critBonus,190);near(b.dmg,30+45+20+17+18);near(b.fixed,1000);near(b.pen,0);
 near(ev(claret,"rina+robin",{rina:"near"}).fixed,1468);
});
test("Rina supplies ATK on attack agents and hidden controls never leak between parties",()=>{
 const r=ev(ice,"norma+rina",{rinaPen:100,rina:"near",astraGear:"2",cat:"3"});
 near(r.party.atk,576);near(r.fixed,576+840);near(r.pen,39);
 near(r.ignore,0);near(r.party.dmg,20);
 const flags={roxyGear:"on",cat:"3",sunnaGear:"2",rina:"near",cradle:"20.2",rinaSet:"moon"};
 near(ev(ice,"dialyn+astra-yao",flags).score,ev(ice,"dialyn+astra-yao").score);
 near(ev(ice,"off",flags).score,ev(ice,"off").score);
 near(ev(ice,"invalid",flags).score,ev(ice,"off").score);
});
test("Sigrid stacks attack, normal CD and skill-specific PEN exactly once",()=>{
 const t="dialyn+astra-yao";
 const e=ev(ice,t,{dye:"on",dialynGear:"on",astraGear:"2",mindPen:"on","astra-yaoSet":"moon",dialynSet:"king2"});
 near(e.fixed,840+1200);near(e.critBonus,208+25+30+30);
 near(e.dmg,30+15+40+20+20+18);near(e.pen,24);
 near(ev(ice,t,{mindPen:"on"},{five:"pen"}).pen,48);
 near(ev(ice,t,{aria:"sing",astraSkill:"10"}).fixed,840);
 near(ev(ice,t,{aria:"off",reviews:"off"}).party.dmg,0);
 near(ev(ice,t,{astraAtk:2000}).party.atk,700);
 near(ev(ice,t,{astraM2:"on"}).party.atk,1600);
 near(ev(ice,t,{astraSkill:"16"}).party.cd,31);
});
test("Severian automatically detects wind allies and separates fixed from percentage ATK",()=>{
 const t="roxy+sunna";
 const flags={sunnaGear:"2",sunnaM2:"on",cat:"3",roxyCrit:80,mindPen:"on",ally:"on"};
 const e=ev(wind,t,flags,{crit:80,atk:3000});
 near(e.dmg,30+25+30+25);near(e.ignore,21);near(e.pen,20);
 near(e.power,3000*1.2+680+1050+50);near(e.critBonus,148+60+32);
 near(ev(wind,t,{ally:"off"}).dmg,85);
 near(ev(wind,"norma+sunna",{ally:"on"}).dmg,30+25+20);
 near(ev(wind,"off",{ally:"on"}).dmg,85);
 near(ev(wind,t,{sunnaAtk:2000,veil:"off"}).party.atk,600);
});
test("Pyrois gets ether bonus, capped crit and additive DEF reduction. Duplicate sets do not stack",()=>{
 const t="astra-yao+nicole";
 const e=ev(ether,t,{nicoleM6:"10",vault:"24",shred:10,flare:"on",nicoleSet:"moon","astra-yaoSet":"moon"},{crit:94,ignore:5});
 near(e.dmg,30+40+25+24+20+18);near(e.total,109);near(e.overflow,9);
 near(e.ignore,55);near(e.residual,953*.45);
 near(ev(ether,t,{field:"off",nicoleSet:"voice1","astra-yaoSet":"voice3"}).dmg,30+20+24);
 near(ev(ether,"anby+nicole").dmg,55);
 const t2=ev(claret,"trigger+nicole",{gaze:"25",shred:15},{pen:8,five:"pen",flat:18});
 near(t2.ignore,80);near(t2.dmg,0);near(t2.residual,953*.2*.68-18);
});
test("Disc crossover tracks defense, flat penetration, capped PEN and pre-equipped main stats",()=>{
 for(const m of PanelModels){
  const s=settings(m,m.team.list[0]||"off"),v={...m.defaults,flat:18,pen:8};
  const a=m.compare(v,s,"five"),b=m.compare({...v,five:"pen"},s,"five");
  assert.deepEqual(a,b);
  const extraDmg=a.threshold-a.outside;
  const tied=m.compare(v,{...s,extraDmg},"five");
  near(tied.rows[0].score,tied.rows[1].score);
  assert.ok(m.compare(v,{...s,extraDmg:extraDmg+1},"five").rows[1].best);
  assert.ok(m.compare(v,{...s,extraDmg:extraDmg-1},"five").rows[0].best);
  for(const opt of [{enemyDef:0},{shred:100},{extraPen:100}]){
   const z=m.compare(v,{...s,...opt},"five");
   assert.equal(z.threshold,null);assert.ok(z.rows[0].best);
  }
  const main={...v,five:"main",[m.stat]:v[m.stat]+s.baseDef*(m.armor ? 0.48 : 0.3)};
  near(m.compare(main,s,"five").rows[0].score,a.rows[0].score);
  assert.ok(m.compare({...main,[m.stat]:1},s,"five").error);
 }
 const s=settings(claret,"trigger+rina",{rina:"near",extraDmg:60});
 assert.ok(claret.compare(claret.defaults,s,"five").rows[1].best);
 assert.ok(claret.compare(claret.defaults,{...s,gaze:"25"},"five").rows[0].best);
});
