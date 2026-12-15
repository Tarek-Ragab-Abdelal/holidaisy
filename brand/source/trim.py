from pypdf import PdfWriter
from pypdf.generic import RectangleObject as R
w=PdfWriter(clone_from='out/Holidaisy-brand-book.pdf')
for p in w.pages:
    t=float(p.mediabox.top);b=R([0,t-675,1200,t])
    for k in('mediabox','cropbox','trimbox','bleedbox','artbox'): setattr(p,k,b)
w.add_metadata({'/Title':'Holidaisy brand book'});w.write('out/Holidaisy-brand-book.pdf')
