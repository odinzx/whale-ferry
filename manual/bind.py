"""A physical strip of tickets. Its JPEG byte-ranges are the digital
edition, too. There is only one copy of each frame in the bound book."""
from pathlib import Path
from hashlib import sha256
import json
from reportlab import rl_config
rl_config.useA85=0
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from pypdf import PdfReader
home=Path('manual/interim')
filename=Path('output/pdf/Whale-Flipbook.pdf')
filename.parent.mkdir(parents=True,exist_ok=True)
page=canvas.Canvas(str(filename),pagesize=A4,pageCompression=1,invariant=True)
page.setAuthor('夜航邮局')
page.setTitle('鲸渡 | 口袋手翻书')
page.setSubject('第七渡口 / A4 单面原尺寸打印 / 24 帧')
page.setCreator('No. 063 / Night Post')
def paint(name,left,top,width,height):
    page.drawImage(str(home/name),left*mm,(297-top-height)*mm,width*mm,height*mm)
paint('band.png',10.5,7.1,189,9)
paint('footer.png',10.5,281.4,189,9)
for k in range(24):
    paint(f'art{k:02}.jpg',10.5+63*(k%3),20.5+32*(k//3),63,32)
def line(x0,y0,x1,y1,weight=.22,color='#21514e'):
    page.setStrokeColor(HexColor(color));page.setLineWidth(weight)
    page.line(x0*mm,(297-y0)*mm,x1*mm,(297-y1)*mm)
for i in range(4):
    x=10.5+63*i
    line(x,17,x,20)
    line(x,277,x,280)
    line(x,20.5,x,276.5,.16,'#768679')
for j in range(9):
    y=20.5+32*j
    line(6.8,y,10.1,y)
    line(199.9,y,203.2,y)
    line(10.5,y,199.5,y,.16,'#768679')
page.showPage()
page.save()
r=PdfReader(filename)
assert len(r.pages)==1 and abs(float(r.pages[0].mediabox.width)/mm-210)<.001
xobjects=list(r.pages[0]['/Resources']['/XObject'].get_object().values())
assert len(xobjects)==26
assert sum(1 for obj in xobjects if obj.get_object()['/Width']==1260 and obj.get_object()['/Height']==640)==24
pdf=filename.read_bytes()
boxes=[]
for k in range(24):
    photo=(home/f'art{k:02}.jpg').read_bytes()
    p=pdf.index(photo)
    assert p>0
    boxes.append([p,len(photo)])
assert len({s[0] for s in boxes})==24
Path('manual/artwork').mkdir(exist_ok=True)
Path('manual/artwork/index.json').write_text(json.dumps(dict(size=len(pdf),sheets=boxes,hash=sha256(pdf).hexdigest())))
print(r.metadata.title,len(boxes),'frames',len(pdf),'bytes',sha256(pdf).hexdigest())
