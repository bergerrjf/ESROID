const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..'),src=fs.readFileSync(path.join(root,'source','Spider.mc'),'utf8');
const parse=s=>Object.fromEntries([...s.matchAll(/(\w+)=(-?\d+)/g)].map(m=>[m[1],+m[2]]));
function resources(dev){
 const res=path.join(root,dev===1050?'resources-edge1050':'resources'),fonts={};
 for(const file of fs.readdirSync(res).filter(f=>f.endsWith('.fnt'))){
  const name=file.split('.')[0],t=fs.readFileSync(path.join(res,file),'utf8'),c=parse(t.split('\n').find(l=>l.startsWith('common ')));
  const data=execFileSync('magick',[path.join(res,name+'.png'),'-alpha','extract','-depth','8','gray:-']);
  const gs={};
  for(const l of t.split('\n').filter(l=>l.startsWith('char '))){
   const g=parse(l),runs=[];
   for(let y=0;y<g.height;y++)for(let x=0;x<g.width;){
    if(data[(g.y+y)*c.scaleW+g.x+x]<128){x++;continue}
    const start=x;while(x<g.width&&data[(g.y+y)*c.scaleW+g.x+x]>=128)x++;
    runs.push(`M${start} ${y}h${x-start}v1h-${x-start}z`);
   }
   gs[String.fromCharCode(g.id)]={...g,d:runs.join('')};
  }
  fonts[name]={height:c.lineHeight,glyphs:gs};
 }
 return fonts;
}
const fontNames=['XTINY','TINY','SMALL','MEDIUM','LARGE','NUMBER_MILD','NUMBER_MEDIUM','NUMBER_HOT','NUMBER_THAI_HOT'];
// Public device-reference font sizes; host substitutes for native Garmin glyphs.
const sizes={540:[11,14,17,19,31,35,42,55,67],1050:[21,28,33,38,61,71,82,109,136]};
const Graphics={COLOR_BLACK:0,COLOR_WHITE:0xffffff,COLOR_TRANSPARENT:-1,TEXT_JUSTIFY_CENTER:1,TEXT_JUSTIFY_VCENTER:2};
for(const name of fontNames)Graphics['FONT_'+name]=name;
const faceCode=src.split('class GaugeFace {')[1].trim().slice(0,-1).replaceAll(' as Toybox.Lang.Array','').replaceAll('.size()','.length').replaceAll('.length()','.length').replaceAll('.toNumber()','').replaceAll(/h\*(\d+)\/(322|100)/g,'Math.trunc(h*$1/$2)').replaceAll(/width\*i\/11/g,'Math.trunc(width*i/11)').replaceAll(/width\*\(i\+1\)\/11/g,'Math.trunc(width*(i+1)/11)');
const create=Function('Graphics','Rez','WatchUi','classic','scale',faceCode+';useCourier=classic;courierScale=scale;return classic?classicGauge:gauge;');
const hex=c=>'#'+c.toString(16).padStart(6,'0');
const xml=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function screen(dev,x,y,classic,missing,dark,scale){
 const fonts=resources(dev),w=dev===540?246:480,h=dev===540?322:800,body=[];
 const native=Object.fromEntries(fontNames.map((name,i)=>[name,{em:sizes[dev][i],family:name.startsWith('NUMBER')?'DejaVu Sans':'DejaVu Sans Condensed',narrow:name.startsWith('NUMBER')?.8:.9}]));
 let color=dark?0xffffff:0;
 const dc={
  getWidth:()=>w,getHeight:()=>h,setColor(c){color=c},
  getFontHeight(f){return fonts[f]?.height||Math.ceil(native[f].em*1.12)},
  getTextWidthInPixels(s,f){if(fonts[f])return [...s].reduce((w,c)=>w+(fonts[f].glyphs[c]?.xadvance??1000),0);let m=native[f];return Math.ceil([...s].reduce((a,c)=>a+(c===':'?.28:c===' '? .30:.62)*m.em*m.narrow,0))},
  drawLine(x,y,u,v){body.push(`<path d="M${x} ${y}L${u} ${v}" stroke="${hex(color)}" stroke-width="1"/>`)},
  fillRectangle(x,y,w,h){body.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${hex(color)}"/>`)},
  drawRectangle(x,y,w,h){body.push(`<rect x="${x+.5}" y="${y+.5}" width="${w-1}" height="${h-1}" fill="none" stroke="${hex(color)}" stroke-width="1"/>`)},
  fillPolygon(p){body.push(`<polygon points="${p.map(p=>p.join(',')).join(' ')}" fill="${hex(color)}"/>`)},
  drawText(cx,cy,f,s){if(fonts[f]){
   const a=fonts[f],gs=[...s].map(c=>a.glyphs[c]);if(gs.some(g=>!g))throw Error('Missing '+s+' '+f);
   let px=Math.trunc(cx-gs.reduce((n,g)=>n+g.xadvance,0)/2),py=Math.trunc(cy-a.height/2);
   for(const g of gs){if(g.d)body.push(`<path fill="${hex(color)}" transform="translate(${px+g.xoffset} ${py+g.yoffset})" shape-rendering="crispEdges" d="${g.d}"/>`);px+=g.xadvance}
  }else{let m=native[f];body.push(`<text x="0" y="0" transform="translate(${cx} ${cy+m.em*.34}) scale(${m.narrow} 1)" text-anchor="middle" font-family="${m.family}" font-weight="bold" font-size="${m.em}" fill="${hex(color)}">${xml(s)}</text>`)}}
 };
 const g=create(Graphics,{Fonts:Object.fromEntries(Object.keys(fonts).map(x=>[x,x]))},{loadResource:r=>r},classic,dev===540?1:2);
 if(classic)g(dc,w,h,dark?0xffffff:0,'8:24',220,missing?null:206,128,missing?null:218,'POWER W');
 else g(dc,w,h,dark?0xffffff:0,'8:24',220,missing?null:206,128,missing?null:218,'POWER W',missing?null:227,230);
 return `<g transform="translate(${x} ${y}) scale(${scale})"><rect x="-5" y="-5" width="${w+10}" height="${h+10}" rx="7" fill="#17191d"/><rect width="${w}" height="${h}" fill="${dark?'#000':'#fff'}"/>${body.join('')}</g>`;
}
const screens=[
 [540,44,106,false,false,true,1.30],[540,44,603,true,true,false,1.30],
 [1050,428,106,false,false,true,.67],[1050,812,106,true,false,true,.67],
 [1050,428,716,false,true,false,.67],[1050,812,716,true,true,false,.67],
];
const labels=[['Edge 540 · Modern',204,85],['Edge 540 · Classic · missing data',204,582],['Edge 1050 · Modern',589,85],['Edge 1050 · Classic Courier',973,85],['Edge 1050 · Modern · missing data',589,695],['Edge 1050 · Classic · missing data',973,695]];
const s=`<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="1300" viewBox="0 0 1180 1300"><rect width="1180" height="1300" fill="#e8e9eb"/><text x="590" y="34" text-anchor="middle" font-family="DejaVu Sans" font-size="24" font-weight="bold" fill="#202327">ESROID 0.8.4 OSS2 · Edge 540 + Edge 1050</text>${labels.map(([t,x,y])=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="DejaVu Sans" font-size="15" font-weight="bold" fill="#30343b">${t}</text>`).join('')}${screens.map(a=>screen(...a)).join('')}<text x="590" y="1281" text-anchor="middle" font-family="DejaVu Sans" font-size="14" fill="#30343b">Host rendering from app geometry and open monospace bitmaps · Native fonts approximated · Not Garmin simulator output</text></svg>`;
const out=path.join(root,'preview');fs.mkdirSync(out,{recursive:true});
const svg=path.join(out,'ESROID-Display-Preview.svg'),png=path.join(out,'ESROID-Display-Preview.png');
fs.writeFileSync(svg,s);execFileSync('inkscape',[svg,'--export-type=png','--export-filename='+png]);console.log(png);
