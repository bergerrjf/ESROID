const assert=require('node:assert/strict'),fs=require('node:fs');
const s=fs.readFileSync(__dirname+'/../source/Spider.mc','utf8');
const colors=[0x6600CC,0x3333FF,0x0099FF,0x00CCCC,0x00CC66,0x00CC00,0x66CC00,0xFFFF00,0xFF9900,0xFF6600,0xFF0000];
const Graphics={COLOR_BLACK:0,COLOR_WHITE:0xffffff,COLOR_TRANSPARENT:-1};
const body=s.split('function classicGauge(dc,w,h,fg,lapClock,aim,smooth,hr,lap,title) {')[1].split('\n    }')[0].replaceAll('.toNumber()','');
// Convert original Monkey C integer layout divisions in this standalone geometry test.
const integerBody=body.replace('h*33/100','Math.trunc(h*33/100)').replace('h*56/100','Math.trunc(h*56/100)').replace('h*78/100','Math.trunc(h*78/100)').replace('width*i/11','Math.trunc(width*i/11)').replace('width*(i+1)/11','Math.trunc(width*(i+1)/11)');
const draw=Function('dc','w','h','fg','lapClock','aim','smooth','hr','lap','title','Graphics','classicBox','classicPair','num',integerBody);
function check(value,title='POWER W'){
 const rect=[],frames=[],labels=[];let color;
 const dc={setColor(c){color=c},fillRectangle(...r){rect.push({c:color,r})},drawRectangle(...r){frames.push({c:color,r})}};
 draw(dc,246,322,0,'8:24',220,value,128,218,title,Graphics,(_dc,...a)=>labels.push(a),(_dc,...a)=>labels.push(a),v=>v==null?'--':String(v));
 assert.deepEqual(labels[0],[0,0,246,106,title,value==null?'--':String(value)]);
 assert.deepEqual(labels[1],[180,71,'TARGET W','220','HR','128']);
 assert.deepEqual(labels[2],[251,71,'LAP W','218','LAP TIME','8:24']);
 const bands=rect.slice(0,11);assert.deepEqual(bands.map(p=>p.c),colors);assert(bands.every(p=>p.r[1]===115&&p.r[3]===56));
 if(value==null){assert.equal(frames.length,3);assert.deepEqual(frames[0].r,[117,109,13,68]);assert.deepEqual(frames[2].r,[119,111,9,64]);assert.equal(rect.length,13);}
 else {assert.equal(frames.length,0);assert.equal(rect.length,15);const x=123+Math.round(Math.max(-1,Math.min(1,(value-220)/60))*112);assert.deepEqual(rect[13].r,[x-6,109,13,68]);assert.deepEqual(rect[14].r,[x-4,109,9,68]);}
}
check(206);check(null);check(0);check(900,'CORR W');
assert(s.includes('face.classicGauge(dc,w,h,fg,face.clock(timer-lapStart),gaugeTarget(),smooth,hr,e.avgLap()'));
assert(s.includes('face.gauge(dc,w,h,fg,face.clock(timer-lapStart),gaugeTarget(),smooth,hr,e.avgLap()'));
assert(s.includes('smooth,hr,e.avgLap(),cfg[3]==1?"CORR W":"POWER W",e.np,currentPlan().nextValue()'));
assert(s.includes('"LAP AVP"')&&s.includes('"LAP NP"'));
console.log('Original Courier full-screen geometry, lap power, hollow needle and Modern routing passed');
