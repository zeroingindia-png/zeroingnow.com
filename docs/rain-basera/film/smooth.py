import numpy as np,json; from scipy.ndimage import median_filter,gaussian_filter,zoom; from PIL import Image
W='/home/claude/basera/web/'; H=json.load(open(W+'model.json')); B=open(W+'model.bin','rb').read(); o,n=H['main']['u']; U=np.frombuffer(B,np.float32,n,o).reshape(-1,4,2)
ao=np.load('/tmp/ao.npy'); nt=np.load('/tmp/nt.npy').mean(2); S=4096; ro=np.zeros((S,S),np.float32); rn=np.zeros((S,S),np.float32)
for f in U:
    x0,y0=np.floor(f.min(0)*S+.01).astype(int); x1,y1=np.floor(f.max(0)*S+.01).astype(int)+1; w,h=x1-x0,y1-y0
    a=ao[y0:y1,x0:x1]; a=gaussian_filter(a,1.1,mode='nearest'); ro[max(0,y0-1):y1+1,max(0,x0-1):x1+1]=np.pad(a,1,'edge')[:S-y0+1,:S-x0+1]
    X0,Y0=x0//2,y0//2; X1,Y1=max(X0+1,(x1+1)//2),max(Y0+1,(y1+1)//2); g=nt[Y0:Y1,X0:X1]
    if min(g.shape)>2: g=median_filter(g,5,mode='nearest'); g=gaussian_filter(g,2.2,mode='nearest')
    else: g=np.full_like(g,np.median(g)) if g.size<12 else gaussian_filter(median_filter(g,(3,5) if g.shape[1]>g.shape[0] else (5,3),mode='nearest'),1.5,mode='nearest')
    z=np.asarray(Image.fromarray(g).resize((w,h),Image.BILINEAR)); rn[max(0,y0-1):y1+1,max(0,x0-1):x1+1]=np.pad(z,1,'edge')[:S-y0+1,:S-x0+1]
k=np.clip(np.sqrt(np.clip(rn,0,None)/6),0,1); im=np.zeros((S,S,3),np.uint8); im[...,0]=np.clip(ro,0,1)*255; im[...,1]=k*255; Image.fromarray(im).save(W+'light.png'); print('smooth')
