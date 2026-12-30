#!/usr/bin/env python3
"""Build native 224px source atlas from 12 independently authored 8-cell sheets
and two independently authored corrected strikes. No generated duplicates."""
import argparse,importlib.util,json,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('norm',ROOT/'scripts/normalize-necropolis-hd.py');norm=importlib.util.module_from_spec(spec);spec.loader.exec_module(norm)
def shafile(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def main():
 ap=argparse.ArgumentParser();ap.add_argument('input');ap.add_argument('output');ap.add_argument('master');ap.add_argument('proof');a=ap.parse_args()
 src=Path(a.input);out=Path(a.output);out.mkdir(parents=True,exist_ok=True);proof=Path(a.proof);proof.mkdir(parents=True,exist_ok=True)
 legacy=Image.open(ROOT/'art/source-raster/necropolis-guardian-atlas.png').convert('RGBA')
 master=Image.new('RGBA',(1792,2688));manifest=[];hashes=set()
 selected={(3,1):'p3d1-retry.png',(3,3):'p3d3-retry.png'}
 corrections={(1,2,7):'p1d2-slot7.png',(3,2,7):'p3d2-slot7.png'}
 for p in range(1,4):
  phase=Image.new('RGBA',(1792,896))
  for d in range(4):
   file=src/selected.get((p,d),f'p{p}d{d}.png')
   im=Image.open(file).convert('RGBA');pieces,rows=norm.components_sheet(im)
   board=Image.new('RGBA',(8*224,2*224+36),(24,27,30,255));pen=ImageDraw.Draw(board)
   for i,(piece,row) in enumerate(zip(pieces,rows)):
    correction=corrections.get((p,d,i));sourcefile=src/correction if correction else file
    if correction:piece=Image.open(sourcefile).convert('RGBA');row={'slot':i,'correctedStrike':True}
    y=((p-1)*4+d)*112;old=legacy.crop((i*112,y,(i+1)*112,y+112))
    cv,met=norm.normalize(piece,old);row|=met
    if met['hash'] in hashes:raise ValueError(f'duplicate {p}/{d}/{i}')
    hashes.add(met['hash'])
    if met['solidRatio']<.90 or met['visible']<8900 or not .76<=met['widthRatio']<=1.35 or not .87<=met['heightRatio']<=1.13 or abs(met['foot']-met['oldFoot'])>4:
     raise ValueError(f'Bad source geometry {p}/{d}/{i} {met}')
    phase.alpha_composite(cv,(i*224,d*224));master.alpha_composite(cv,(i*224,((p-1)*4+d)*224))
    board.alpha_composite(old.resize((224,224),Image.Resampling.NEAREST),(i*224,18));board.alpha_composite(cv,(i*224,260))
    pen.text((i*224+8,3),f'OLD {i}',fill='white');pen.text((i*224+8,243),f'HD {i}',fill='white')
    row|={'phase':p,'direction':d,'slot':i,'source':sourcefile.name,'sourceSHA256':shafile(sourcefile)}
    manifest.append(row)
   board.convert('RGB').save(proof/f'phase-{p}-dir-{d}.png')
  phase.save(out/f'phase-{p}.png',compress_level=8)
 master.save(a.master,compress_level=8)
 (out.parent/'necropolis-guardian-native224-manifest.json').write_text(json.dumps({'schema':1,'kind':'96 independently produced authored native 224px Necropolis cells','atlasSize':[1792,2688],'phaseParts':[{'file':f'phase-{p}.png','sha256':shafile(out/f'phase-{p}.png')} for p in range(1,4)],'frames':manifest},indent=2))
 print('96 distinct:',len(hashes),'native 224px poses; all per-cell anchors, silhouette and opacity gates PASS')
if __name__=='__main__':main()
