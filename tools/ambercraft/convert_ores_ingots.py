#!/usr/bin/env python3
"""Create preview-stage 16x16 assets from Raw Ores & Ingots.jpg."""
from __future__ import annotations
import argparse, hashlib, json, zipfile
from pathlib import Path
from PIL import Image, ImageDraw

ASSETS = {
    "raw_copper": {"label": "銅の原石", "zone": (0.045, 0.055, 0.335, 0.495)},
    "raw_iron": {"label": "鉄の原石", "zone": (0.355, 0.055, 0.645, 0.495)},
    "raw_gold": {"label": "金の原石", "zone": (0.665, 0.055, 0.955, 0.495)},
    "copper_ingot": {"label": "銅インゴット", "zone": (0.045, 0.535, 0.335, 0.965)},
    "iron_ingot": {"label": "鉄インゴット", "zone": (0.355, 0.535, 0.645, 0.965)},
    "gold_ingot": {"label": "金インゴット", "zone": (0.665, 0.535, 0.955, 0.965)},
}
SYMBOLS = "0123456789abcdefghijklmn"

def sha256_file(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def zone_box(size, zone):
    w, h = size
    l, t, r, b = zone
    return (round(l*w), round(t*h), round(r*w), round(b*h))

def trim_background(crop):
    rgba = crop.convert("RGBA")
    p = rgba.load()
    xs, ys = [], []
    for y in range(rgba.height):
        for x in range(rgba.width):
            r, g, b, a = p[x, y]
            page_white = r >= 249 and g >= 249 and b >= 249 and max(r,g,b)-min(r,g,b) <= 3
            if not page_white:
                xs.append(x)
                ys.append(y)
    if not xs:
        raise ValueError("No artwork found in crop zone.")
    x0, x1, y0, y1 = min(xs), max(xs)+1, min(ys), max(ys)+1
    margin = max(2, round(min(x1-x0, y1-y0)*0.012))
    x0, y0 = max(0,x0-margin), max(0,y0-margin)
    x1, y1 = min(rgba.width,x1+margin), min(rgba.height,y1+margin)
    result = rgba.crop((x0,y0,x1,y1))
    q = result.load()
    for y in range(result.height):
        for x in range(result.width):
            r,g,b,a = q[x,y]
            if r >= 249 and g >= 249 and b >= 249 and max(r,g,b)-min(r,g,b) <= 3:
                q[x,y] = (r,g,b,0)
    return result, (x0,y0,x1,y1)

def to_sprite(trimmed, color_count):
    alpha = trimmed.getchannel("A")
    bbox = alpha.getbbox()
    if bbox is None:
        raise ValueError("Crop is empty after background removal.")
    art = trimmed.crop(bbox)
    ratio = min(14/art.width, 14/art.height)
    tw = max(1, round(art.width*ratio))
    th = max(1, round(art.height*ratio))
    resized = art.resize((tw,th), Image.Resampling.NEAREST)
    rgb = Image.new("RGB", resized.size, (0,0,0))
    rgb.paste(resized.convert("RGB"), mask=resized.getchannel("A"))
    quant = rgb.quantize(colors=color_count, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert("RGB")
    q, a = quant.load(), resized.getchannel("A").load()
    sprite = Image.new("RGBA",(16,16),(0,0,0,0))
    s = sprite.load()
    ox, oy = (16-tw)//2, (16-th)//2
    for y in range(th):
        for x in range(tw):
            if a[x,y]:
                r,g,b = q[x,y]
                s[x+ox,y+oy] = (r,g,b,255)
    return sprite

def to_data(sprite):
    p = sprite.load()
    counts = {}
    for y in range(16):
        for x in range(16):
            r,g,b,a = p[x,y]
            if a:
                counts[(r,g,b)] = counts.get((r,g,b),0)+1
    def lum(c):
        r,g,b = c
        return 0.2126*r + 0.7152*g + 0.0722*b
    colors = sorted(counts, key=lambda c:(lum(c),c))
    keymap = {c:SYMBOLS[i] for i,c in enumerate(colors)}
    palette = {keymap[c]:"#{:02X}{:02X}{:02X}".format(*c) for c in colors}
    rows = []
    for y in range(16):
        row = []
        for x in range(16):
            r,g,b,a = p[x,y]
            row.append(keymap[(r,g,b)] if a else ".")
        rows.append("".join(row))
    assert len(rows)==16 and all(len(r)==16 for r in rows)
    assert set("".join(rows))-{"."} <= set(palette)
    return {"width":16,"height":16,"palette":palette,"pixels":rows}

def make_contact(sprites, labels, path):
    scale, cellw, cellh, margin = 18, 330, 340, 24
    sheet = Image.new("RGB",(margin*4+cellw*3, margin*3+cellh*2),(245,245,245))
    d = ImageDraw.Draw(sheet)
    for i,(name,sprite) in enumerate(sprites.items()):
        col,row = i%3,i//3
        x,y = margin+col*cellw, margin+row*cellh
        cx,cy = x+25,y+12
        for py in range(16):
            for px in range(16):
                c = (235,235,235) if (px+py)%2==0 else (205,205,205)
                d.rectangle((cx+px*scale,cy+py*scale,cx+(px+1)*scale-1,cy+(py+1)*scale-1),fill=c)
        zoom = sprite.resize((16*scale,16*scale),Image.Resampling.NEAREST)
        sheet.paste(zoom,(cx,cy),zoom)
        d.text((cx,cy+16*scale+15),labels[name],fill=(30,30,30))
        d.text((cx,cy+16*scale+38),"16 x 16 pixels",fill=(70,70,70))
    sheet.save(path)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", default="Raw Ores & Ingots.jpg")
    ap.add_argument("--colors", type=int, default=10)
    ap.add_argument("--output", default="dist/ambercraft-stage2")
    args = ap.parse_args()
    source, output = Path(args.source), Path(args.output)
    if not source.is_file():
        raise FileNotFoundError(f"Source image not found: {source}")
    if not 6 <= args.colors <= 16:
        raise ValueError("colors must be between 6 and 16")
    output.mkdir(parents=True,exist_ok=True)
    original = Image.open(source).convert("RGB")
    original_size = original.size
    source_hash = sha256_file(source)
    sprites, data, audits = {}, {}, []
    for name,spec in ASSETS.items():
        box = zone_box(original_size,spec["zone"])
        crop = original.crop(box)
        trimmed, local_box = trim_background(crop)
        sprite = to_sprite(trimmed,args.colors)
        sprites[name] = sprite
        data[name] = to_data(sprite)
        sprite.save(output/f"{name}_16x16.png")
        trimmed.save(output/f"{name}_source_crop.png")
        audits.append({
            "id":name,"label":spec["label"],"size":"16x16",
            "palette_count":len(data[name]["palette"]),
            "opaque_pixels":sum(ch!="." for row in data[name]["pixels"] for ch in row),
            "source_zone":box,"foreground_bbox_in_zone":local_box
        })
    payload = {"width":16,"height":16,"assets":data}
    js = "/* Generated by AmberCraft Stage 2 GitHub Actions. Preview only. */\\n"
    js += "(function(root){'use strict';const data = "
    js += json.dumps(payload,ensure_ascii=False,indent=2)
    js += ";if(typeof module!=='undefined'&&module.exports)module.exports=data;"
    js += "root.AMBERCRAFT_BLOCK_PIXEL_ART_STAGE2=data;"
    js += "})(typeof globalThis!=='undefined'?globalThis:this);\\n"
    (output/"AmberCraft_block_pixel_art_stage2.js").write_text(js,encoding="utf-8")
    labels = {k:v["label"] for k,v in ASSETS.items()}
    embedded = json.dumps(payload,ensure_ascii=False)
    embedded_labels = json.dumps(labels,ensure_ascii=False)
    html = """<!doctype html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>AmberCraft Stage 2</title>
<style>
*{box-sizing:border-box}body{margin:0;padding:22px;background:#17191d;color:#f4eee4;font-family:system-ui,sans-serif}
h1{font-size:24px}p{color:#c4bdaf;line-height:1.6}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
.card{background:#252a31;border:1px solid #424a55;border-radius:12px;padding:16px;text-align:center}
canvas{width:192px;height:192px;max-width:100%;image-rendering:pixelated;background-color:#f7f7f7;
background-image:linear-gradient(45deg,#ddd 25%,transparent 25%),linear-gradient(-45deg,#ddd 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#ddd 75%),linear-gradient(-45deg,transparent 75%,#ddd 75%);background-size:16px 16px;background-position:0 0,0 8px,8px -8px,-8px 0}
h2{font-size:17px;margin:12px 0 4px}small{color:#aeb7c4}.section{margin:26px 0 12px;font-size:19px}button{margin-top:12px;padding:8px 12px;border:0;border-radius:8px;background:#d69a36;color:#21170e;font-weight:700}
pre{white-space:pre-wrap;background:#11151a;border-radius:10px;padding:12px}
</style></head><body><h1>AmberCraft — 第2段階：鉱石・インゴット</h1>
<p>GitHub Actionsで生成した16×16ドット。市松模様は透明部分。各PNGを個別保存できます。</p>
<div id="app"></div><h2>寸法・パレット検査</h2><pre id="checks"></pre>
<script>
const DATA = __DATA__;
const LABELS = __LABELS__;
const GROUPS=[{title:"原石",ids:["raw_copper","raw_iron","raw_gold"]},{title:"インゴット",ids:["copper_ingot","iron_ingot","gold_ingot"]}];
const app=document.getElementById("app"),checks=[];
for(const group of GROUPS){const h=document.createElement("h2");h.className="section";h.textContent=group.title;app.appendChild(h);
const grid=document.createElement("div");grid.className="grid";app.appendChild(grid);
for(const id of group.ids){const a=DATA.assets[id],card=document.createElement("div");card.className="card";
const canvas=document.createElement("canvas");canvas.width=256;canvas.height=256;const ctx=canvas.getContext("2d");ctx.imageSmoothingEnabled=false;
for(let y=0;y<16;y++)for(let x=0;x<16;x++){const ch=a.pixels[y][x];if(ch!=="."){ctx.fillStyle=a.palette[ch];ctx.fillRect(x*16,y*16,16,16);}}
const title=document.createElement("h2");title.textContent=LABELS[id];const meta=document.createElement("small");meta.textContent="16×16 / "+Object.keys(a.palette).length+"色";
const btn=document.createElement("button");btn.textContent="PNG保存";btn.onclick=()=>{const link=document.createElement("a");link.href=canvas.toDataURL("image/png");link.download=id+"_16x16.png";link.click();};
card.append(canvas,title,meta,btn);grid.appendChild(card);
const ok=a.pixels.length===16&&a.pixels.every(r=>r.length===16)&&a.pixels.every(r=>[...r].every(c=>c==="."||Object.hasOwn(a.palette,c)));
checks.push(id+": "+(ok?"PASS":"FAIL")+" 16×16");}}
document.getElementById("checks").textContent=checks.join("\\n");
</script></body></html>"""
    html = html.replace("__DATA__",embedded).replace("__LABELS__",embedded_labels)
    (output/"AmberCraft_Stage2_Ores_Ingots_Preview.html").write_text(html,encoding="utf-8")
    make_contact(sprites,labels,output/"AmberCraft_Stage2_Ores_Ingots_ContactSheet.png")
    report = {
        "source":source.name,"source_sha256":source_hash,"source_size":list(original_size),
        "conversion":"fixed six crop zones; neutral near-white background removal; aspect-preserving fit to 14x14 maximum; nearest-neighbor; no dithering; 16x16 canvas",
        "assets":audits,"scope":"Only six ores/ingots; no game integration."
    }
    (output/"AmberCraft_Stage2_Validation.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    readme = [
        "AmberCraft Stage 2 — Ores & Ingots",
        f"Source: {source.name}",
        f"Source SHA-256: {source_hash}",
        f"Source dimensions: {original_size[0]}x{original_size[1]}",
        "6 sprites, each 16x16. Preview only; no game source files were modified.",
        "Review the HTML and contact sheet before approving the art."
    ]
    (output/"README.txt").write_text("\\n".join(readme)+"\\n",encoding="utf-8")
    archive = output/"AmberCraft_Stage2_Ores_Ingots.zip"
    with zipfile.ZipFile(archive,"w",zipfile.ZIP_DEFLATED) as z:
        for p in sorted(output.iterdir()):
            if p.is_file() and p != archive:
                z.write(p,p.name)
    print("Source:",source,"size:",original_size,"sha256:",source_hash)
    for item in audits: print("PASS",item["id"],"16x16",item["palette_count"],"colors")
    print("Output:",output)

if __name__=="__main__":
    main()
