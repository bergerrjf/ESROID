const assert=require('node:assert/strict'),src=require('fs').readFileSync(__dirname+'/../source/Spider.mc','utf8');
const filter=Function('old','v',src.split('function damped(old,v) {')[1].split('\n    }')[0]);
assert.equal(filter(null,100),100);assert.equal(filter(100,null),null);
let w=0;for(let i=0;i<3;i++)w=filter(w,300);
assert(Math.abs(w-300*(1-Math.exp(-1)))<1e-4);
const Graphics={COLOR_BLACK:0,COLOR_WHITE:0xffffff,COLOR_TRANSPARENT:-1};
const colors=[0x6600CC,0x3333FF,0x0099FF,0x00CCCC,0x00CC66,0x00CC00,0x66CC00,0xFFFF00,0xFF9900,0xFF6600,0xFF0000];
const body=src.split('function gauge(dc,w,h,fg,lapClock,aim,smooth,hr,avg,title,np,nextW) {')[1].split('\n    }')[0].replace(').toNumber()',')');
const draw=Function('dc','w','h','fg','lapClock','aim','smooth','hr','avg','title','np','nextW','Graphics','headings','numbers','drawFit','num','pair',body);
function test(value,target=220,next=300,avg=218,np=227,width=246,height=322){
 let rects=[],frames=[],labels=[],polys=[],color; const dc={setColor(c){color=c},fillRectangle(...r){rects.push({color,r})},fillPolygon(p){polys.push(p)},drawRectangle(...r){frames.push({color,r})},drawLine(){}};
 draw(dc,width,height,0,'8:24',target,value,128,avg,'POWER W',np,next,Graphics,[],[],(_dc,_fonts,kind,x,y,w,h,s)=>labels.push({kind,x,y,w,h,s}),x=>x==null?'--':String(x),(_dc,y,h,...p)=>{labels.push({x:width/2,y,w:width,h,s:p.join('|')})});
 const bands=rects.filter(x=>colors.includes(x.color)); assert.equal(bands.length,11);assert.deepEqual(bands.map(x=>x.color),colors);if(width===246&&height===322)assert(bands.every(x=>x.r[3]===67));
 const count=value==null?14:16;assert.equal(rects.length,count);
 if(value!=null){assert.deepEqual(rects.slice(-2).map(x=>x.r[2]),[13,9]);assert.equal(frames.length,0);} else {assert.equal(frames.length,3); assert.deepEqual(frames[0].r,[width/2-6,height*98/322,13,height*(177-98)/322]);assert.deepEqual(frames.map(f=>f.color),[0xffffff,0xffffff,0]);assert.deepEqual(frames.map(f=>f.r[2]),[13,11,9]);}
 assert.equal(polys.length,1);assert.equal(polys[0][0][0],width/2);
 assert(labels.some(x=>x.s===String(target)));assert(labels.some(x=>x.s==="8:24"));assert(labels.some(x=>x.s==="128"));assert(labels.some(x=>x.s===(avg==null?'--':String(avg))));assert(labels.some(x=>x.s===(np==null?'--':String(np))));
 assert.equal(labels.some(x=>String(x.s).startsWith('NEXT ')),next!=null);
 if(next!=null)assert(labels.some(x=>x.s===`NEXT ${next} W`));
 if(width===246&&height===322){assert(labels.some(x=>x.s===String(target)&&x.h===51));assert(labels.some(x=>x.s==="8:24"&&x.h===57));assert(labels.some(x=>x.s===(value==null?"--":String(value))&&x.h===53));}
 for(const a of labels){assert(a.x-a.w/2>=-1);assert(a.x+a.w/2<=width+1);assert(a.y>=0&&a.y+a.h<=height);}
 return value==null?null:rects.at(-1).r[0]+4;
}
assert.equal(test(220),123);assert.equal(test(null,220,null,null,null),null);assert.equal(test(206),97);assert.equal(test(0),11);assert.equal(test(900),235);assert.equal(test(350,350),123);assert.equal(test(1000,1000,1000,1000,1000),123);test(250,220,350,240,240,190,210);
console.log('Damping, exact palette, fixed arrow, next preview, clipping, missing power, and layout bounds passed');
