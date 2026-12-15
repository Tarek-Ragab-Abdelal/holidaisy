import json,numpy as np,potrace
from PIL import Image,ImageFilter
K=6
im=Image.open('src.png').convert('RGB').crop((960,100,1690,380))
im=im.resize((730*K,280*K),Image.LANCZOS).filter(ImageFilter.GaussianBlur(3.2))
a=np.asarray(im).astype(int)
cols={'navy':(17,33,69),'coral':(253,96,108),'lime':(225,221,134),'peach':(252,205,155),'mint':(142,218,200),'sun':(252,192,14),'bg':(254,245,237)}
n=list(cols);D=np.stack([((a-np.array(cols[k]))**2).sum(2) for k in n]);lab=D.argmin(0)
out={}
X={'lime':(820,960),'peach':(935,1075),'mint':(1055,1195),'sun':(1020,1270),'coral':(140,840),'navy':(0,1460)}
Y={'lime':430,'peach':430,'mint':420,'sun':0,'coral':400,'navy':0}
box_ok=lambda k,s:s[0]>=X[k][0] and s[2]<=X[k][1] and s[1]>=Y[k]
for k in n[:-1]:
    i=n.index(k);m=(D[i]<D[n.index('bg')])&(lab==i)&(D[i]<1100)
    if k=='navy': m=(a.sum(2)<(sum(cols['navy'])+sum(cols['bg']))/2)&(a[:,:,0]<135)&(a[:,:,1]<140)
    pl=potrace.Bitmap(~m).trace(turdsize=1500,alphamax=1.25,opttolerance=1.2)
    f=lambda p:f"{p.x/K*2:.1f} {p.y/K*2:.1f}"
    shapes=[];
    for c in pl:
        d='M'+f(c.start_point)
        pts=[c.start_point]
        for s in c.segments:
            if s.is_corner: d+=f"L{f(s.c)}L{f(s.end_point)}"
            else: d+=f"C{f(s.c1)} {f(s.c2)} {f(s.end_point)}"
            pts.append(s.end_point)
        xs=[p.x/K*2 for p in pts];ys=[p.y/K*2 for p in pts]
        shapes.append((min(xs),min(ys),max(xs),max(ys),d+'Z'))
    shapes.sort(key=lambda s:-(s[2]-s[0])*(s[3]-s[1]))
    g=[]
    for s in shapes:
        for h in g:
            if s[0]>=h[0]-1 and s[2]<=h[2]+1 and s[1]>=h[1]-1 and s[3]<=h[3]+1: h[4]+=s[4];break
        else: g.append(list(s))
    g=[s for s in g if box_ok(k,s)]
    g.sort(key=lambda s:s[0]);out[k]=[dict(box=[round(v) for v in s[:4]],d=s[4]) for s in g if (s[2]-s[0])*(s[3]-s[1])>600]
    print(k,[x['box'] for x in out[k]])
# Arabic wordmark outlines
import uharfbuzz as hb,glob
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
F=TTFont(glob.glob('node_modules/@fontsource-variable/baloo-bhaijaan-2/files/*arabic-wght-normal.woff2')[0]);F.flavor=None
F=instantiateVariableFont(F,{'wght':800});F.save('ar.ttf')
font=hb.Font(hb.Face(hb.Blob.from_file_path('ar.ttf')));b=hb.Buffer();b.add_str('هوليديزي');b.guess_segment_properties();hb.shape(font,b)
gs=F.getGlyphSet();x=0;gl=[]
for i,p in zip(b.glyph_infos,b.glyph_positions):
    pen=SVGPathPen(gs,lambda v:f"{v:.0f}")
    gs[F.getGlyphName(i.codepoint)].draw(TransformPen(pen,(1,0,0,-1,x+p.x_offset,-p.y_offset)));gl.append(dict(n=F.getGlyphName(i.codepoint),x=x,w=p.x_advance,d=pen.getCommands()));x+=p.x_advance
out['ar']=dict(g=gl,w=x);print('ar',x,[F.getGlyphName(i.codepoint) for i in b.glyph_infos])
json.dump(out,open('paths.json','w'))
