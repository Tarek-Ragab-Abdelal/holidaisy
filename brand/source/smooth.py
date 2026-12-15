import json,re,numpy as np
P=json.load(open('paths.json'))
def sample(sub):
    t=re.findall(r'[MCLZ]|-?[\d.]+',sub);pts=[];i=0;cur=None
    while i<len(t):
        c=t[i];i+=1
        if c=='M': cur=np.array([float(t[i]),float(t[i+1])]);i+=2;pts.append(cur)
        elif c=='L':
            e=np.array([float(t[i]),float(t[i+1])]);i+=2
            for u in np.linspace(0,1,20)[1:]: pts.append(cur+(e-cur)*u)
            cur=e
        elif c=='C':
            a,b,e=[np.array([float(t[i+2*k]),float(t[i+2*k+1])]) for k in range(3)];i+=6
            for u in np.linspace(0,1,24)[1:]: pts.append((1-u)**3*cur+3*u*(1-u)**2*a+3*u*u*(1-u)*b+u**3*e)
            cur=e
    p=np.array(pts);d=np.r_[0,np.cumsum(np.hypot(*np.diff(np.vstack([p,p[:1]]),axis=0).T))]
    q=np.vstack([p,p[:1]]);n=int(d[-1]);s=np.arange(n)*d[-1]/n
    return np.c_[np.interp(s,d,q[:,0]),np.interp(s,d,q[:,1])]
def gauss(p,sig):
    n=len(p);f=np.fft.fftfreq(n);g=np.exp(-2*(np.pi*f*sig)**2)[:,None]
    return np.real(np.fft.ifft(np.fft.fft(p,axis=0)*g,axis=0))
def fit(q,ta,tb,tol):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];u=d/d[-1];L=d[-1]
    for it in range(8):
        b0,b1,b2,b3=(1-u)**3,3*u*(1-u)**2,3*u*u*(1-u),u**3
        A1=b1[:,None]*ta;A2=b2[:,None]*tb;R=q-(b0+b1)[:,None]*q[0]-(b2+b3)[:,None]*q[-1]
        M=np.array([[(A1*A1).sum(),(A1*A2).sum()],[(A1*A2).sum(),(A2*A2).sum()]]);v=[(A1*R).sum(),(A2*R).sum()]
        try: a,b=np.linalg.solve(M,v)
        except Exception: a=b=L/3
        if not(L*.05<a<L*1.2 and L*.05<b<L*1.2): a=b=L/3
        c1=q[0]+ta*a;c2=q[-1]+tb*b
        X=b0[:,None]*q[0]+b1[:,None]*c1+b2[:,None]*c2+b3[:,None]*q[-1]
        d1=3*((1-u)**2)[:,None]*(c1-q[0])+6*(u*(1-u))[:,None]*(c2-c1)+3*(u*u)[:,None]*(q[-1]-c2)
        e=X-q;u=np.clip(u-(e*d1).sum(1)/((d1*d1).sum(1)+1e-9),0,1)
    err=np.hypot(*e.T);k=int(err.argmax())
    if err[k]<tol or len(q)<12: return [(c1,c2,q[-1])]
    k=min(max(k,5),len(q)-6);t=q[k+4]-q[k-4];t/=np.hypot(*t)
    return fit(q[:k+1],ta,-t,tol)+fit(q[k:],t,tb,tol)
def clean(d,sig,tol):
    out=''
    for sub in re.findall(r'M[^M]+',d):
        p=gauss(sample(sub),sig);n=len(p)
        T=np.roll(p,-3,0)-np.roll(p,3,0);ang=np.unwrap(np.arctan2(T[:,1],T[:,0]))
        # start at axis extrema so curves join smoothly
        cuts=sorted({int(p[:,0].argmin()),int(p[:,0].argmax()),int(p[:,1].argmin()),int(p[:,1].argmax())})
        q=lambda v:f"{v[0]:.1f} {v[1]:.1f}"
        out+='M'+q(p[cuts[0]])
        for a,b in zip(cuts,cuts[1:]+[cuts[0]+n]):
            idx=np.arange(a,b+1)%n;s=p[idx];t=lambda i:T[i%n]/np.hypot(*T[i%n])
            for c1,c2,e in fit(s,t(a),-t(b),tol): out+=f"C{q(c1)} {q(c2)} {q(e)}"
        out+='Z'
    return out
for s in P['navy']: s['d']=clean(s['d'],4.5,1.1)
def cap(x1,y1,r1,x2,y2,r2):
    L=np.hypot(x2-x1,y2-y1);t=np.arctan2(y2-y1,x2-x1);b=np.arccos((r1-r2)/L)
    p=lambda x,y,r,s:f"{x+r*np.cos(t+s*b):.1f} {y+r*np.sin(t+s*b):.1f}"
    return f"M{p(x1,y1,r1,1)}A{r1} {r1} 0 1 1 {p(x1,y1,r1,-1)}L{p(x2,y2,r2,-1)}A{r2} {r2} 0 0 1 {p(x2,y2,r2,1)}Z"
circ=lambda x,y,r:f"M{x-r} {y}A{r} {r} 0 1 1 {x+r} {y}A{r} {r} 0 1 1 {x-r} {y}Z"
N=P['navy']
N[2]['d']=cap(499.5,159,29.5,471.5,352,28.5);N[3]['d']=cap(569.5,237,29,551.5,352,28.5);N[7]['d']=cap(1015,237,29.5,997,363,29.5)
N[4]['d']=circ(578.5,166,30);N[8]['d']=circ(1012.5,163,30.5)
for s,c in zip(P['sun'],[(1049,91,23,1072,136,16),(1152,64,26.5,1133,128,17),(1235,129,25.5,1187,163,15)]): s['d']=cap(*c)
P['coral'][0]['d']="M155 503C290 428 420 407 530 407C640 407 730 430 827 450Q833 452 831 458L812 500Q809 505 803 504C690 477 600 452 490 452C380 452 275 478 170 525.500A13.500 13.500 0 0 1 155 503Z"
def tile(pts,r=13):
    p=np.array(pts,float);o='';n=len(p)
    for i in range(n):
        a,b,c=p[i-1],p[i],p[(i+1)%n];A=b+(a-b)/np.hypot(*(a-b))*r;B=b+(c-b)/np.hypot(*(c-b))*r
        o+=('L' if i else 'M')+f"{A[0]:.1f} {A[1]:.1f}Q{b[0]:.1f} {b[1]:.1f} {B[0]:.1f} {B[1]:.1f}"
    return o+'Z'
P['lime'][0]['d']=tile([(850,435),(957,440),(926,521),(824,509)]);P['peach'][0]['d']=tile([(966,441),(1073,438),(1045,523),(938,522)]);P['mint'][0]['d']=tile([(1084,438),(1191,425),(1165,510),(1057,522)])
json.dump(P,open('final.json','w'));print([s['d'].count('C') for s in N])
def shift(d,dx,dy):
    t=re.findall(r'[MCLZ]|-?[\d.]+',d);o='';k=0
    for x in t:
        if x.isalpha(): o+=x;k=0
        else: o+=f"{float(x)+(dy if k%2 else dx):.1f} ";k+=1
    return o
N[0]['d']=cap(100.5,188,35.5,62,385,35.5)+cap(244,181.5,35.5,207,370.5,35.5)+"M85 255L240 238.500L226 303L72 323Z"
N[0]['d']=cap(100.5,188,35.5,62,385,35.5)+cap(244,181.5,35.5,207,370.5,35.5)+"M85 255L240 238.5L226 303L72 323Z"
N[5]['d']=shift(N[1]['d'],333,-5)+cap(769,160,29.5,742,353.5,29)
N[6]['d']=N[6]['d']+cap(935,275,26,922,363,26)
N[10]['d']="M1220.500 249A34 34 0 0 1 1288 238C1290 264 1294 290 1301 311Q1304 320 1310 311L1364 226A32.500 32.500 0 0 1 1419 261L1316 426C1288 470 1245 494 1205 498Q1185 499 1189 483L1202 433Q1205 420 1218 419C1240 416 1257 400 1266 385Q1269 378 1262 373C1250 365 1245 354 1242 342Z"
for s in N: s['d']=s['d'].replace('.500','.5')
json.dump(P,open('final.json','w'))
