// Host rendering of the actual Monkey C drawing methods. No Garmin runtime claim.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),src=fs.readFileSync(path.join(root,'source','Spider.mc'),'utf8');
const colors=[0x6600CC,0x3333FF,0x0099FF,0x00CCCC,0x00CC66,0x00CC00,0x66CC00,0xFFFF00,0xFF9900,0xFF6600,0xFF0000];
const parse=s=>Object.fromEntries([...s.matchAll(/(\w+)=(-?\d+)/g)].map(m=>[m[1],+m[2]]));
function fonts(device){
 const folder=path.join(root,device===1050?'resources-edge1050':'resources');
 return Object.fromEntries(fs.readdirSync(folder).filter(n=>n.endsWith('.fnt')).map(file=>{
  const t=fs.readFileSync(path.join(folder,file),'utf8'),name=file.split('.')[0];
  const common=parse(t.split('\n').find(l=>l.startsWith('common ')));
  const glyphs=Object.fromEntries(t.split('\n').filter(l=>l.startsWith('char ')).map(l=>{const g=parse(l);assert(g.x+g.width<=common.scaleW&&g.y+g.height<=common.scaleH);return [String.fromCharCode(g.id),g]}));
  return [name,{h:common.lineHeight,glyphs}];
 }));
}
const lo=fonts(540),hi=fonts(1050);
for(const [name,old] of Object.entries(lo)){
 const next=hi[name];assert.equal(next.h,old.h*2);
 for(const [ch,g] of Object.entries(old.glyphs))for(const k of ['x','y','width','height','xoffset','yoffset','xadvance'])assert.equal(next.glyphs[ch][k],g[k]*2);
}
const face=src.split('class GaugeFace {')[1].trim().slice(0,-1).replaceAll(' as Toybox.Lang.Array','').replaceAll('.size()','.length').replaceAll('.length()','.length').replaceAll('.toNumber()','').replaceAll(/h\*(\d+)\/(322|100)/g,'Math.trunc(h*$1/$2)').replaceAll(/width\*i\/11/g,'Math.trunc(width*i/11)').replaceAll(/width\*\(i\+1\)\/11/g,'Math.trunc(width*(i+1)/11)');
const Graphics={COLOR_BLACK:0,COLOR_WHITE:0xffffff,COLOR_TRANSPARENT:-1,TEXT_JUSTIFY_CENTER:1,TEXT_JUSTIFY_VCENTER:2};
const nativeNames=['XTINY','TINY','SMALL','MEDIUM','LARGE','NUMBER_MILD','NUMBER_MEDIUM','NUMBER_HOT','NUMBER_THAI_HOT'];
for(const name of nativeNames)Graphics['FONT_'+name]=name;
const native=[11,14,17,19,31,35,42,55,67];
const create=Function('Graphics','Rez','WatchUi','scale','classic',face+';courierScale=scale;useCourier=classic;return {gauge,classicGauge,box,classicFont};');
function run(dev,w,h,classic,power,theme,lap='8:24'){
 const ff=dev===1050?hi:lo,k=dev===1050?2:1,rects=[],frames=[],text=[],polygons=[];let color=theme?0xffffff:0;
 const nativeH=f=>native[nativeNames.indexOf(f)]*k;
 const height=f=>ff[f]?.h??nativeH(f);
 const width=(s,f)=>ff[f]?[...s].reduce((n,c)=>{assert(ff[f].glyphs[c],`missing ${c} in ${f}`);return n+ff[f].glyphs[c].xadvance},0):Math.ceil([...s].reduce((v,c)=>v+(c===':'?.30:c===' '?.30:.58)*nativeH(f),0));
 const dc={getWidth:()=>w,getHeight:()=>h,setColor(c){color=c},getFontHeight:height,getTextWidthInPixels:width,
  fillRectangle(...r){rects.push({color,r})},drawRectangle(...r){frames.push({color,r})},fillPolygon(p){polygons.push(p)},drawLine(){},
  drawText(x,y,f,s){text.push({x,y,f,s})}
 };
 const renderer=create(Graphics,{Fonts:Object.fromEntries(Object.keys(ff).map(f=>[f,f]))},{loadResource:r=>r},k,classic);
 if(w>=190*k&&h>=210*k){
  if(classic)renderer.classicGauge(dc,w,h,theme?0xffffff:0,lap,220,power,128,218,'POWER W');
  else renderer.gauge(dc,w,h,theme?0xffffff:0,lap,220,power,128,218,'POWER W',227,300);
  const bands=rects.filter(a=>colors.includes(a.color));assert.equal(bands.length,11);assert.deepEqual(bands.map(a=>a.color),colors);
  assert.equal(bands[0].r[0],8*k);assert.equal(bands.at(-1).r[0]+bands.at(-1).r[2],w-8*k);
  if(power===null){assert.equal(frames.length,3);assert.equal(frames[0].r[0],w/2-6*k);assert.equal(frames[0].r[2],13*k);assert(text.some(t=>t.s==='--'));}
  else {assert.equal(frames.length,0);assert.equal(rects.at(-2).r[2],13*k);assert.equal(rects.at(-1).r[2],9*k);}
  if(classic&&!theme){assert(text.some(t=>t.s==='TARGET W' && ff[t.f]));assert(text.some(t=>t.s==='LAP TIME' && ff[t.f]));}
  if(!classic){assert.equal(polygons.length,1);assert.equal(polygons[0][0][0],w/2);assert(text.some(t=>t.s==='NEXT 300 W'));assert(text.some(t=>t.s==='LAP AVP'));assert(text.some(t=>t.s==='LAP NP'));}
 }else renderer.box(dc,0,0,w,h,'POWER W',power===null?'--':String(power));
 for(const {r} of [...rects,...frames]){assert(r[2]>0&&r[3]>0);assert(r[0]>=0&&r[1]>=0&&r[0]+r[2]<=w&&r[1]+r[3]<=h);}
 for(const a of text){
  assert(Number.isFinite(height(a.f)));
  // 1 px tolerance for rounding in the JS adapter.
  assert(a.x-width(a.s,a.f)/2>=-1&&a.x+width(a.s,a.f)/2<=w+1,`horizontal clipping ${dev} ${w}x${h} ${a.s}`);
  assert(a.y-height(a.f)/2>=-1&&a.y+height(a.f)/2<=h+1,`vertical clipping ${dev} ${w}x${h} ${a.s}`);
 }
}
const slots={540:[[122,62],[122,63],[122,64],[122,66],[246,62],[246,63],[246,64],[246,66],[246,79],[246,106],[246,126],[246,129],[246,160],[246,322]],1050:[[239,158],[239,159],[239,160],[239,162],[480,158],[480,159],[480,160],[480,162],[480,198],[480,200],[480,265],[480,266],[480,316],[480,318],[480,319],[480,399],[480,800]]};
let count=0;
for(const dev of [540,1050])for(const [w,h] of slots[dev])for(const classic of [false,true])for(const dark of [false,true])for(const value of [null,0,206,220,1000]) {run(dev,w,h,classic,value,dark);count++;}
for(const dev of [540,1050])for(const classic of [false,true])run(dev,dev===540?246:480,dev===540?322:800,classic,206,false,'10:59:59');
assert(src.includes('w>=190*face.courierScale && h>=210*face.courierScale'));
const adjust=fs.readFileSync(path.join(root,'source','Adjust.mc'),'utf8');assert(adjust.includes('function onTap(clickEvent as WatchUi.ClickEvent) as Lang.Boolean { return onMenu(); }'));
console.log(count+4,'host geometry/font cases across all documented slot sizes, both styles, themes, zero/null and extreme watts passed');
