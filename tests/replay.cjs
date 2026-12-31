global.currentPlan=()=>({restart(){},advance(){}});
// Host-side simulation of accepted callbacks using synthetic samples only.
const fs=require('fs'), assert=require('node:assert/strict');
const src=name=>fs.readFileSync(__dirname+'/../source/'+name+'.mc','utf8');
let engine=src('Engine').replaceAll(' as Toybox.Lang.Array','').replace('class Watts','function Watts()').replaceAll('0.0d','0.0').replaceAll('30.0d','30.0').replace('new [30]','new Array(30)').replace('import Toybox.Math;','').replace(/}\s*$/,'initialize();return {gap,get np(){return np},resetLap,add,correct,avgLap,avgRide};}');
let panel=src('Spider').split('class Panel extends WatchUi.DataField {')[1].split('function onUpdate(')[0].replaceAll(' as Toybox.Lang.Array','');
function GaugeFace(){}
let settings=[1000,0,0,0];
const cfg=()=>settings.slice();
const app=Function('GaugeFace','defaults','storedConfig','DataField','Activity',engine+panel+'initialize();return {np:()=>e.np,compute,onTimerLap,onTimerReset,onTimerPause,read:()=>[smooth,e.avgLap()],ride:()=>e.avgRide(),config:()=>cfg.slice()};')(GaugeFace,cfg,cfg,{initialize(){}},{TIMER_STATE_ON:1});
let time=0;
function send(p,state=1){app.compute({timerTime:time++*1000,currentPower:p,timerState:state})}
send(300);assert.deepEqual(app.read(),[300,300]);send(0);assert.equal(app.read()[1],150);assert.equal(app.ride(),150);
app.onTimerLap();assert.equal(app.read()[1],null);assert.equal(app.ride(),150);send(null);assert.deepEqual(app.read(),[null,null]);
send(100);app.onTimerPause();send(200,0);assert.deepEqual(app.read(),[null,100]);assert.equal(app.ride(),400/3);app.onTimerReset();assert.equal(app.ride(),null);

app.onTimerReset();
settings=[1000,0,0,0];send(200);
settings=[950,0,0,1];send(200);assert.equal(app.ride(),200);assert.equal(app.config()[3],0);
app.onTimerLap();send(200);assert.equal(app.ride(),200);
app.onTimerReset();send(200);assert(Math.abs(app.ride()-190)<1e-8);assert.equal(app.config()[3],1);
send(null);assert.equal(app.read()[0],null);send(0);assert.equal(app.read()[0],0);
send(250);assert(app.read()[0]>0);app.compute({timerTime:(time-1)*1000,currentPower:null,timerState:1});assert.equal(app.read()[0],null);
console.log('Lap, missing power, coasting, pause and activity calibration snapshot checks passed');

// Real Panel callback sequence: changing from 295 W to 160 W at a LAP
// must not contaminate the low phase with the high phase's rolling windows.
settings=[1000,0,0,0];app.onTimerReset();
for(let i=0;i<30;i++)send(295);
assert.equal(app.read()[1],295);assert.equal(app.np(),295);
app.onTimerLap();assert.equal(app.read()[1],null);assert.equal(app.np(),null);
for(let i=0;i<29;i++)send(160);
assert.equal(app.read()[1],160);assert.equal(app.np(),null);
send(160);assert.equal(app.np(),160);assert.equal(app.read()[1],160);assert.equal(app.ride(),227.5);
app.onTimerLap();assert.equal(app.np(),null);assert.equal(app.read()[1],null);
console.log('295/160 W LAP callback sequence: average and NP reset independently of ride power');
