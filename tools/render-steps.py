#!/usr/bin/env python3
"""Render the actual Steps sequence as a blackbody-inspired (not temperature-calibrated) chart."""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
device_data = json.loads((root / "devices.json").read_text())
watts = next(p["watts"] for p in device_data["programs"] if p["name"] == "Steps")
assert len(watts) == 31 and watts == list(range(100, 401, 10))
# Warm sequential palette, distinct from ESROID's rainbow target-error gauge.
anchors = [(0.00, "#9d271c"), (0.25, "#c63b19"), (0.50, "#ef721d"),
           (0.75, "#ffc14d"), (1.00, "#fff1bd")]
def color(t):
    for (lo, a), (hi, b) in zip(anchors, anchors[1:]):
        if t <= hi:
            f = (t-lo)/(hi-lo)
            rgb = [round(int(a[i:i+2],16)*(1-f)+int(b[i:i+2],16)*f) for i in (1,3,5)]
            return "#" + "".join(f"{c:02x}" for c in rgb)
    return anchors[-1][1]
W,H = 840,348
left,right,top,bottom = 68,816,40,278
def y(w):
    return bottom-(bottom-top)*w/400
step = (right-left)/len(watts)
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title description">',
       '<title id="title">Steps: 100 to 400 W, 10 W per lap</title>',
       '<desc id="description">31 increasing power targets colored from deep red through gold to warm white. At lap 31 the power reaches 400 W.</desc>',
       '<rect width="840" height="348" rx="14" fill="#121921"/>',
       '<g font-family="DejaVu Sans, sans-serif" fill="#dbe2e8" font-size="14">',
       '<text x="68" y="24" font-size="14" font-weight="600">Target power (W)</text>']
for w in (0,100,200,300,400):
    yy = y(w)
    svg.extend([f'<line x1="{left}" x2="{right}" y1="{yy:.1f}" y2="{yy:.1f}" stroke="#aab5c3" opacity=".23"/>',
                f'<text x="{left-11}" y="{yy+5:.1f}" text-anchor="end">{w}</text>'])
for i,w in enumerate(watts):
    x = left+i*step+3
    yy = y(w)
    svg.append(f'<rect x="{x:.2f}" y="{yy:.2f}" width="{step-5:.2f}" height="{bottom-yy:.2f}" rx="2" fill="{color(i/(len(watts)-1))}"/>')
for i in (0,10,20,30):
    x = left+(i+.5)*step
    svg.append(f'<text x="{x:.1f}" y="{bottom+24}" text-anchor="middle">{i+1}</text>')
svg += ['<text x="442" y="330" text-anchor="middle" font-size="15">Lap number</text>', '</g>', '</svg>']
(root / "preview" / "ESROID-Steps-Blackbody.svg").write_text("\n".join(svg)+"\n")
