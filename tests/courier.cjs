const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(__dirname+'/../source/Spider.mc','utf8');
const parse=s=>Object.fromEntries([...s.matchAll(/(\w+)=(-?\d+)/g)].map(m=>[m[1],+m[2]]));
const res=path.join(__dirname,'../resources');
const fonts=Object.fromEntries(fs.readdirSync(res).filter(f=>f.endsWith('.fnt')).map(file=>{
 const t=fs.readFileSync(path.join(res,file),'utf8'),name=file.split('.')[0];
 const height=parse(t.split('\n').find(l=>l.startsWith('common '))).lineHeight;
 const glyphs=Object.fromEntries(t.split('\n').filter(l=>l.startsWith('char ')).map(l=>{const g=parse(l);return [String.fromCharCode(g.id),g]}));
 return [name,{name,height,glyphs}];
}));
const load=Object.fromEntries(Object.keys(fonts).map(n=>[n,n]));
const dc={getFontHeight:f=>fonts[f].height,getTextWidthInPixels:(s,f)=>[...s].reduce((w,c)=>{assert(fonts[f].glyphs[c],`Missing character ${c} in ${f}`);return w+fonts[f].glyphs[c].xadvance},0)};
const body=src.slice(src.indexOf('    var courierScale='),src.indexOf('    function selectFont(')).replaceAll(' as Toybox.Lang.Array','').replaceAll('.size()','.length').replaceAll('.length()','.length');
const fit=Function('Rez','WatchUi',body+'return classicFont')({Fonts:load},{loadResource:r=>r});
function check(kind,w,h,s){const f=fit(dc,kind,w,h,s);assert(f,`Native fallback at Edge540: ${kind} ${w} ${h} ${s}`);assert(dc.getFontHeight(f)<=h&&dc.getTextWidthInPixels(s,f)<=w);return f;}
for(const v of ['50','220','1000','--','9999'])check(1,78,51,v);
for(const v of ['50','220','1000'])assert.equal(check(2,78,15,'NEXT '+v+' W'),'N12');
for(const title of ['TARGET W','LAP AVP','LAP NP'])check(0,78,15,title);
for(const title of ['POWER W','CORR W'])check(0,238,16,title);
for(const title of ['HR','LAP TIME'])check(0,117,15,title);
for(const v of ['--','0','128','220','9999','8:24','10:59:59'])check(1,117,57,v);
for(const v of ['--','0','206','9999'])check(1,238,53,v);
assert.equal(check(1,78,51,'220'),'C26');
console.log('Courier bitmap assets, mixed NEXT characters, all Edge 540 slot widths, long timer and missing data passed');
