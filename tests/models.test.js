// node --test tests/models.test.js
const test=require('node:test');
const assert=require('node:assert/strict');
require('../js/models.js');
const [sun,claret,ice,wind,pyrois]=global.PanelModels;
const ev=(m,v={},s={})=>m.evaluate({...m.defaults,...v},{...m.conditions,...s});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b);
test("Each preset, field, upgrade and disc comparison is valid",()=>{
 assert.equal(PanelModels.length,5);
 for(const m of PanelModels){
   const s=m.conditions;
   for(const v of [m.defaults,m.alternate]){
     const e=m.evaluate(v,s);
     for(const f of [...m.fields,...m.settings]){
       const item=(m.fields.includes(f)?v:s)[f.key];
       if(f.type==='select')assert.ok(f.options.some(o=>item===o.value),m.name+f.key);
       else assert.ok(item>=f.min&&item<=f.max,m.name+f.key);
     }
     for(const i of m.increments)assert.ok(m.evaluate(i.apply(v,s),s).score>=e.score);
     for(const slot of ['four','five']){
       const {rows}=m.compare(v,s,slot);
       assert.ok(rows.some(x=>Math.abs(x.score-e.score)<1e-6));
       near(Math.max(...rows.map(x=>x.relative)),100);
     }
   }
 }
});
test("Sharp conversion only happens once and caps at two crits",()=>{
 const a=ev(sun,{crit:60,critDmg:100},{critSource:"manual",extraCrit:0});
 near(a.factor,1.9);
 for(const [crit,expected] of [[0,1],[100,2.5],[150,4.375],[200,6.25],[225,6.25]])
   near(ev(sun,{crit},{critSource:'manual'}).factor,expected);
 near(ev(sun,{crit:60,critDmg:100},{critMode:"raw"}).converted,95);
 near(ev(sun,{crit:128}).total,200);
 near(ev(sun,{crit:124,set:"rose"}).total,200);
 near(ev(sun,{crit:124,set:"rose",def:1600}).total,192);
 near(ev(sun,{crit:120,set:"rose"},{critSource:"manual",extraCrit:61}).total,181);
 near(ev(claret,{crit:130}).total,160);
 near(ev(claret,{}, {scarlet:'off',link:'off'}).critBonus,150);
 near(ev(claret,{}).critBonus,175);
});
test("Sunbringer team, solo and alternative disc projections",()=>{
 const s={rina:"near",robin:"beat"};
 const e=ev(sun,{},s),b=ev(sun,sun.alternate,s);
 near(e.power,2719+1000+468);
 near(e.pen,39);near(e.ignore,40);near(e.dmg,70);near(e.critBonus,175);
 near(e.total,181.6);
 near(e.score,4187*(1+1.75)*(1+1.75*.816)*1.70*794/(794+953*.6*.61)/2.5);
 near(b.score/e.score,3903*(1+.923*1.75)/(4187*(1+.816*1.75)));
 near(ev(sun).score/ev(sun,sun.alternate).score,6047.056/5806.2575);
 near(ev(sun,{five:'pen',flat:18,pen:8},s).residual,953*.60*.29-18);
 near(ev(sun,{five:'pen',flat:1000},s).mitigation,1);
 near(ev(sun,{five:'pen',pen:80},{...s,shred:90}).mitigation,1);
 near(ev(sun,{five:'pen'},{...s,enemyDef:0}).mitigation,1);
 near(ev(sun,{}, {...s,hp:25000,robin:"normal"}).party.bdef,720);
 near(ev(sun,{}, {...s,hp:32000}).party.bdef,1000);
 near(ev(sun,{}, {...s,hp:10000}).party.bdef,0);
 near(ev(sun,{}, {rina:"base",potential:"off"}).pen,29.6);
 near(ev(sun,{}, {rina:"base",potential:"off"}).power,2719);
 near(ev(sun,{}, {...s,cradle:"20.2",rabbit:"3",birdGear:"two"}).dmg,125.2);
 near(ev(sun,{}, {robin:"off",rabbit:"3",cradle:"20.2",birdGear:"two"}).dmg,50);
 assert.equal(ev(sun,{five:"element"}).score>ev(sun,{five:"pen"}).score,true);
 assert.equal(ev(sun,{five:"element"},{...s,extraDmg:150}).score<ev(sun,{five:"pen"},{...s,extraDmg:150}).score,true);
});
test("Attack class uses normal crit and character-specific state",()=>{
 near(ev(ice,{crit:34}).p1,1);
 near(ev(ice,{crit:40}).overflow,6);
 near(ev(ice,{atk:2850}).power,3690);
 near(ev(ice,{crit:28},{sky:"off",link:"off",dye:"on"}).dmg,30);
 near(ev(wind,{crit:105}).fixed,850);
 near(ev(wind,{crit:80}).fixed,680);
 near(ev(wind,{critDmg:140}).critBonus,200);
 near(ev(wind,{critDmg:140},{storm:"off"}).critBonus,140);
 near(ev(pyrois,{critDmg:120},{sunset:'on',flare:'on'}).critBonus,200);
 near(ev(pyrois,{critDmg:120},{sunset:'on',flare:'on'}).dmg,70);
 near(ev(pyrois,{crit:115}).p2,0);
});
