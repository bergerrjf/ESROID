// Run the plan methods and generated program functions through a small syntax adapter.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=n=>fs.readFileSync(__dirname+'/../source/'+n+'.mc','utf8');
const lib=src('Programs').split('module EsroidPrograms {')[1].trim().slice(0,-1).replace(' as Toybox.Lang.Array','');
const programs=Function(lib+'; return {count,label,steps,cycles,defaultIndex}')();
const read=src('Plan').split('function readWechselTarget(index) {')[1].split('class LapPlan {')[0];
const body=('function readWechselTarget(index) {'+read+src('Plan').split('class LapPlan {')[1].split('class ChoosePlan')[0].trim().slice(0,-1))
.replaceAll(' as Lang.Array','').replaceAll('w instanceof Lang.Number','Number.isInteger(w)').replace('label instanceof Lang.String','typeof label==="string"')
.replace('EsroidPrograms.label(i).equals(label)','EsroidPrograms.label(i)===label').replaceAll('values.size()','values.length');
let memory={aim:220}, failWrite=false;
const init=()=>Function('EsroidPrograms','Storage','manualTarget',body+';initialize();return {advance,restart,selectPlan,adjust,target,nextValue,name,wechselValue,setWechselTarget}')(
programs,{getValue:k=>memory[k],setValue:(k,v)=>{if(failWrite)throw Error('storage');memory[k]=v}},()=>memory.aim);
let a=init();
assert.equal(a.name(),'Steps');
assert.deepEqual(programs.steps(programs.defaultIndex()),Array.from({length:31},(_,i)=>100+i*10));
for(let i=0;i<31;i++){
 assert.equal(a.target(),100+10*i);assert.equal(a.nextValue(),Math.min(400,110+10*i));a.advance();
}
assert.equal(a.target(),400);assert.equal(a.nextValue(),400);
a.restart();assert.equal(a.target(),100);a.adjust(155);a.advance();assert.equal(a.target(),110);
memory.program06='Wechsel'; memory.aim=360; a=init(); assert.equal(a.name(),'Wechsel'); assert.equal(a.target(),295); assert.equal(a.nextValue(),160); a.advance(); assert.equal(a.target(),160); a.selectPlan(-1); memory.aim=220; a=init();assert.equal(a.name(),'Manual');a.adjust(225);a.advance();assert.equal(a.target(),225);
for(let i=0;i<programs.count();i++){
 a.selectPlan(i);a=init();assert.equal(a.name(),programs.label(i));
 const v=programs.steps(i),at=j=>v[programs.cycles(i)?j%v.length:Math.min(j,v.length-1)];
 for(let j=0;j<v.length*2+2;j++){
  assert.equal(a.target(),at(j));assert.equal(a.nextValue(),at(j+1));a.adjust(333);assert.equal(a.target(),333);a.advance()
 }
 a.restart();assert.equal(a.target(),v[0])
}
a.selectPlan(-1);assert.equal(a.target(),225);assert.equal(a.nextValue(),null);
// Persistent and independent phases; never change program or lap on edit.
a.selectPlan(1); assert.equal(a.target(),295); assert.equal(a.nextValue(),160);
assert(a.setWechselTarget(0,287)); assert(a.setWechselTarget(1,151));
assert.equal(a.target(),287); assert.equal(a.nextValue(),151);
a.advance(); assert.equal(a.target(),151); assert.equal(a.nextValue(),287);
a.adjust(177); assert(a.setWechselTarget(0,295)); assert.equal(a.target(),177); assert.equal(a.nextValue(),295);
assert(a.setWechselTarget(1,160)); assert.equal(a.target(),160);
a.advance(); assert.equal(a.target(),295); a.advance(); assert.equal(a.target(),160);
assert(a.setWechselTarget(0,293)); assert(a.setWechselTarget(1,157)); a=init();
assert.equal(a.name(),'Wechsel'); assert.equal(a.target(),293); assert.equal(a.nextValue(),157);
a.advance(); a.restart(); assert.equal(a.target(),293);
a.selectPlan(0); assert.equal(a.target(),200); assert(a.setWechselTarget(1,170)); assert.equal(a.target(),200); assert.equal(a.nextValue(),300);
a.selectPlan(1); assert.equal(a.target(),293); assert.equal(a.nextValue(),170);
failWrite=true; assert.equal(a.setWechselTarget(0,300),false); failWrite=false;
assert.equal(a.target(),293); assert.equal(memory.wechselHigh085,293);
for(const invalid of [-1,49,1001,NaN,295.5,'295',null]) assert.equal(a.setWechselTarget(0,invalid),false);
assert.equal(a.setWechselTarget(2,295),false);
a.setWechselTarget(0,50); a.setWechselTarget(1,1000); a=init(); assert.equal(a.target(),50); assert.equal(a.nextValue(),1000);
memory.wechselHigh085='invalid'; memory.wechselLow085=1001; a=init(); assert.equal(a.target(),295); assert.equal(a.nextValue(),160);
console.log(programs.count(),'programs; Wechsel persistence, live/next target, no phase reset, independent programs, failure and bounds passed')
