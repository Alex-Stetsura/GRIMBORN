"""Downsample original authored outdoor source to 2x native world material.
The original generation is preserved; only mild palette grade and quantization
are needed for the exact existing lossless runtime palette codec."""
from pathlib import Path
from PIL import Image,ImageOps
root=Path(__file__).resolve().parents[1]
for name,shift in [('village',(-7,1,6)),('swamp',(-2,4,8))]:
 src=root/'art/source-raster'/f'{name}-floor-material-original.png'
 im=Image.open(src).convert('RGB');assert min(im.size)>=768
 rgb=ImageOps.fit(im,(768,768),Image.Resampling.LANCZOS)
 channels=rgb.split();rgb=Image.merge('RGB',tuple(ch.point(lambda x,d=d:max(0,min(255,x+d))) for ch,d in zip(channels,shift)))
 rgb.quantize(colors=256,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB').save(root/'art/source-raster'/f'{name}-floor-material-native768.png')
