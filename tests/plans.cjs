// Run the plan methods and generated program functions through a small syntax adapter.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=n=>fs.readFileSync(__dirname+'/../source/'+n+'.mc','utf8');
const lib=src('Programs').split('module EsroidPrograms {')[1].trim().slice(0,-1).replace(' as Toybox.Lang.Array','');
const programs=Function(lib+'; return {count,label,steps,cycles,defaultIndex}')();
const body=src('Plan').split('class LapPlan {')[1].split('class ChoosePlan')[0].trim().slice(0,-1)
.replace(' as Lang.Array','').replace('label instanceof Lang.String','typeof label==="string"')
.replace('EsroidPrograms.label(i).equals(label)','EsroidPrograms.label(i)===label').replaceAll('values.size()','values.length');
let memory={aim:220};
const init=()=>Function('EsroidPrograms','Storage','manualTarget',body+';initialize();return {advance,restart,selectPlan,adjust,target,nextValue,name}')(
programs,{getValue:k=>memory[k],setValue:(k,v)=>memory[k]=v},()=>memory.aim);
let a=init();
assert.equal(a.name(),'Steps');
assert.deepEqual(programs.steps(programs.defaultIndex()),Array.from({length:31},(_,i)=>100+i*10));
for(let i=0;i<31;i++){
 assert.equal(a.target(),100+10*i);assert.equal(a.nextValue(),Math.min(400,110+10*i));a.advance();
}
assert.equal(a.target(),400);assert.equal(a.nextValue(),400);
a.restart();assert.equal(a.target(),100);a.adjust(155);a.advance();assert.equal(a.target(),110);
a.selectPlan(-1);a=init();assert.equal(a.name(),'Manual');a.adjust(225);a.advance();assert.equal(a.target(),225);
a.selectPlan(0);a=init();assert.equal(a.name(),'Schwelle');assert.equal(a.target(),200);
for(let i=0;i<programs.count();i++){
 a.selectPlan(i);a=init();assert.equal(a.name(),programs.label(i));
 const v=programs.steps(i),at=j=>v[programs.cycles(i)?j%v.length:Math.min(j,v.length-1)];
 for(let j=0;j<v.length*2+2;j++){
  assert.equal(a.target(),at(j));assert.equal(a.nextValue(),at(j+1));a.adjust(333);assert.equal(a.target(),333);a.advance()
 }
 a.restart();assert.equal(a.target(),v[0])
}
a.selectPlan(-1);assert.equal(a.target(),225);assert.equal(a.nextValue(),null);
console.log(programs.count(),'programs passed; default Steps: 31 targets, 100–400 W, preserved choices and restart verified')
