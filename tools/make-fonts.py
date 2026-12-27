#!/usr/bin/env python3
"""Regenerate ESROID mono bitmap glyphs using an installed OFL-licensed Liberation Mono Bold TTF.
Usage: python tools/make-fonts.py /path/to/LiberationMono-Bold.ttf (requires Pillow).
The output preserves the existing atlas metrics and is distributed under OFL 1.1.
"""
import re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
root = Path(__file__).resolve().parents[1]
font_path = sys.argv[1]
def parse(line):
    return {k:int(v) for k,v in re.findall(r'(\w+)=(-?\d+)',line)}
for directory in [root/'resources',root/'resources-edge1050']:
    for path in sorted(directory.glob('*.fnt')):
        lines=path.read_text().splitlines()
        common=parse(next(l for l in lines if l.startswith('common ')))
        chars=[parse(l) for l in lines if l.startswith('char ')]
        width,height=min(c['width'] for c in chars),min(c['height'] for c in chars)
        for size in range(int(height*1.35),1,-1):
            font=ImageFont.truetype(font_path,size)
            bboxes=[font.getbbox(chr(c['id']),anchor='ls') for c in chars]
            left=min(b[0] for b in bboxes); right=max(b[2] for b in bboxes)
            top=min(b[1] for b in bboxes); bottom=max(b[3] for b in bboxes)
            if right-left<=width and bottom-top<=height-1:break
        baseline=(height-(bottom-top))//2-top
        atlas=Image.new('RGBA',(common['scaleW'],common['scaleH']),(255,255,255,0))
        for c in chars:
            ch=chr(c['id']); bbox=font.getbbox(ch,anchor='ls')
            mask=Image.new('L',(c['width'],c['height']))
            draw=ImageDraw.Draw(mask)
            draw.text(((c['width']-(bbox[2]-bbox[0]))//2-bbox[0],baseline),ch,font=font,fill=255,anchor='ls')
            glyph=Image.new('RGBA',mask.size,(255,255,255,0))
            glyph.putalpha(mask.point(lambda p:255 if p>=128 else 0))
            atlas.paste(glyph,(c['x'],c['y']))
        atlas.save(path.with_suffix('.png'))
        path.write_text(re.sub(r'face="[^"]+"','face="ESROID Mono Bitmap"', '\n'.join(lines))+'\n')
