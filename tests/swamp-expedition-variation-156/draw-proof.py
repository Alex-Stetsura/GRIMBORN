from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json, math
P=Path('/tmp/grimborn-swamp-variation')
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F=lambda n:ImageFont.truetype(font,n); B=lambda n:ImageFont.truetype(bold,n)
for v in [390,844]:
 old=json.loads((P/f'{v}-old-trail.json').read_text()); new=json.loads((P/f'{v}-new-trail.json').read_text()); W,H=1240,798
 im=Image.new('RGB',(W,H),'#13191a');g=ImageDraw.Draw(im)
 g.text((16,12),'GRIMBORN · Огни на насыпи — другой путь после успешного возвращения',font=B(21),fill='#e8dfc7')
 g.text((16,43),f'{"390×844 · 22 Гц" if v==390 else "844×390 · 60 Гц"} · реальные кадры и записанная траектория Варвара (контролируемый тест без движения ИИ)',font=F(13),fill='#b4c3b0')
 oldc='#dfaf73'; newc='#70c9b0';
 for col,(kind,c,title) in enumerate([('old',oldc,'Восточный путь · исходный'),('new',newc,'Западный путь · после успеха')]):
  x=12+398*col;g.text((x,69),title,font=B(16),fill=c)
  for row,name in enumerate(['crossing','risk-final']):
   src=Image.open(P/f'{v}-{kind}-{name}.png').convert('RGB'); sw,sh=src.size; cropw=min(sw,390); croph=min(sh,270); cx=sw//2;cy=sh//2
   crop=src.crop((cx-cropw//2,cy-croph//2,cx+cropw//2,cy+croph//2)); g.text((x,92+row*301),'Переправа · огонь в руке' if row==0 else 'Третий маяк · завершённый розжиг',font=F(13),fill='#bbc5b8');im.paste(crop,(x+(390-crop.width)//2,112+row*301))
 # route diagram actual world coordinates and sampled player trajectories
 x0,y0,x1,y1=820,101,1228,676;g.rectangle((x0,y0,x1,y1),fill='#172524',outline='#344d46',width=1)
 X0,X1,Y0,Y1=-1450,1450,-1120,1650
 scale=min((x1-x0-12)/(X1-X0),(y1-y0-12)/(Y1-Y0)); ox=(x0+x1)/2;oy=(y0+y1)/2
 def xy(x,y):return (ox+(x-(X0+X1)/2)*scale,oy+(y-(Y0+Y1)/2)*scale)
 for o in old['objects']:
  x,y=xy(o['x'],o['y']);x2,y2=xy(o['x']+o['w'],o['y']+o['h']);
  if o['kind']=='bogPool':c='#2d5056'
  elif o['kind']=='bogCrossing':c='#846d4c'
  elif o['solid']:c='#4f5447'
  else:continue
  g.rectangle((x,y,x2,y2),fill=c)
 for data,c in [(old,oldc),(new,newc)]:
  pts=[xy(x,y) for x,y,*_ in data['trail']];g.line(pts,fill=c,width=3,joint='curve');
  for i,s in enumerate(data['lamps']):
   p=xy(s['x'],s['y']);g.ellipse((p[0]-7,p[1]-7,p[0]+7,p[1]+7),fill='#14221e',outline=c,width=2);g.text((p[0]-4,p[1]-7),str(i),font=B(11),fill=c)
  # actual travel direction arrows at midpoints on first carrying leg
  carry=[xy(x,y) for x,y,phase,index in data['trail'] if phase=='carrying' and index==1];
  if len(carry)>6:
   i=len(carry)//2;a,b=carry[i-2],carry[i+2];dx,dy=b[0]-a[0],b[1]-a[1];mag=math.hypot(dx,dy) or 1;ux,uy=dx/mag,dy/mag; tip=carry[i];g.polygon([tip,(tip[0]-ux*13-uy*6,tip[1]-uy*13+ux*6),(tip[0]-ux*13+uy*6,tip[1]-uy*13-ux*6)],fill=c)
 p=xy(old['camp']['x'],old['camp']['y']);g.ellipse((p[0]-6,p[1]-6,p[0]+6,p[1]+6),fill='#f3dfb2',outline='#473b2c',width=2);g.text((p[0]+8,p[1]-5),'костёр',font=F(12),fill='#f3dfb2')
 g.text((826,70),'Запись фактических шагов в мире',font=B(14),fill='#d5d9c8');g.text((826,686),'0 — источник · 1/2 — маяки · 3 — риск',font=F(12),fill='#c9d1c5');g.text((826,708),'Тёмно-синие — вода, коричневые — мосты.',font=F(11),fill='#a8bbb0')
 g.line((827,733,850,733),fill=oldc,width=3);g.text((858,724),'Старый маршрут',font=F(12),fill=oldc);g.line((1005,733,1028,733),fill=newc,width=3);g.text((1036,724),'Новый маршрут',font=F(12),fill=newc)
 g.text((12,720),'Один и тот же огонь, правила и награда; первый забег не изменён.',font=B(14),fill='#e8dfc7');g.text((12,744),'Северный обход через реальный мост. 15/15/18 с, 2,4 с розжиг, те же волны.',font=F(14),fill='#b5c6b8');g.text((12,768),'Смерть, выход и тайм-аут не меняют выбранного пути.',font=F(14),fill='#b5c6b8')
 im.save(P/f'{v}-route-comparison.png')
