const fs=require('node:fs'),assert=require('node:assert/strict');
const src=n=>fs.readFileSync(__dirname+'/../source/'+n+'.mc','utf8');
const def=Function(src('Spider').split('function defaults() as Toybox.Lang.Array {')[1].split('}')[0]);
assert.deepEqual(def(),[1000,0,0,0]);
const body=src('Engine').split('class Watts {')[1].trim().slice(0,-1).replaceAll(' as Toybox.Lang.Array','').replaceAll('0.0d','0.0').replaceAll('30.0d','30.0').replace('new [30]','new Array(30)');
const fresh=Function(body+'initialize();return {gap,resetLap,add,correct,avgLap,avgRide,getNP:()=>np};');
const e=fresh();assert.equal(e.correct(250,def()),250);const enabled=def();enabled[3]=1;assert(Math.abs(e.correct(250,enabled)-250)<1e-8);assert.equal(e.correct(0,enabled),0);assert.equal(e.correct(null,enabled),null);assert.equal(e.correct(null,def()),null);assert.equal(e.correct(0,def()),0);assert(Math.abs(e.correct(200,[1100,100,0,1])-221)<1e-8);
assert.equal(e.avgRide(),null);assert.equal(e.getNP(),null);
// First lap: high power.
for(let i=0;i<29;i++)e.add(295);assert.equal(e.getNP(),null);e.add(295);assert.equal(e.getNP(),295);assert.equal(e.avgLap(),295);
e.resetLap();assert.equal(e.avgRide(),295);assert.equal(e.avgLap(),null);assert.equal(e.getNP(),null);
// Second lap: low power. No carried high-watt samples in the rolling windows.
for(let i=0;i<29;i++)e.add(160);assert.equal(e.avgLap(),160);assert.equal(e.getNP(),null);
e.add(160);assert.equal(e.getNP(),160);assert.equal(e.avgRide(),227.5);assert.equal(e.avgLap(),160);
// Variable-power lap: NP against independent rolling-30 implementation.
e.resetLap();let samples=[];
for(let i=0;i<40;i++){const p=i%2?300:0;e.add(p);samples.push(p);}
assert.equal(e.avgLap(),150);assert.equal(e.avgRide(),(30*295+30*160+6000)/100);
const fourth=[];for(let i=29;i<samples.length;i++){const m=samples.slice(i-29,i+1).reduce((a,b)=>a+b)/30;fourth.push(m**4)}
const np=(fourth.reduce((a,b)=>a+b)/fourth.length)**.25;assert(Math.abs(e.getNP()-np)<1e-8);
// Gap clears rolling window, but not already completed lap windows.
const before=e.getNP();e.gap();for(let i=0;i<29;i++)e.add(400);assert.equal(e.getNP(),before);e.add(400);assert(Math.abs(e.getNP()-((fourth.reduce((a,b)=>a+b)+400**4)/(fourth.length+1))**.25)<1e-8);
e.resetLap();assert.equal(e.avgLap(),null);assert.equal(e.getNP(),null);
for(let i=0;i<50;i++)e.add(0);assert.equal(e.getNP(),0);assert.equal(e.avgLap(),0);
assert.equal(fresh().avgRide(),null);
console.log('Neutral power, optional correction, independent lap average and NP, 30-s windows, laps, gaps, and zero passed');
