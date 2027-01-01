import numpy as np,json,os; from scipy.ndimage import median_filter,gaussian_filter; from PIL import Image
H=json.load(open('model.json')); B=open('model.bin','rb').read(); o,n=H['main']['u']; U=np.frombuffer(B,np.float32,n,o).reshape(-1,4,2); S=4096; ims=[]
for nm in ('open','tin'):
    a=np.load(nm+'.npy' if os.path.exists(nm+'.npy') else 'open.npy'); R=np.zeros((S,S),np.float32)
    for f in U:
        x0,y0=np.floor(f.min(0)*S+.01).astype(int); x1,y1=np.floor(f.max(0)*S+.01).astype(int)+1; X0,Y0=x0//2,y0//2; X1,Y1=max(X0+1,(x1+1)//2),max(Y0+1,(y1+1)//2); g=a[Y0:Y1,X0:X1]
        if min(g.shape)>24: g=gaussian_filter(median_filter(g,7,mode='nearest'),5.5,mode='nearest')
        elif min(g.shape)>3: g=gaussian_filter(median_filter(g,5,mode='nearest'),2.4,mode='nearest')
        elif g.size<14: g=np.full_like(g,np.median(g))
        else: g=gaussian_filter(median_filter(g,(3,7) if g.shape[1]>g.shape[0] else (7,3),mode='nearest'),1.8,mode='nearest')
        z=np.asarray(Image.fromarray(g).resize((x1-x0,y1-y0),Image.BILINEAR)); R[max(0,y0-1):y1+1,max(0,x0-1):x1+1]=np.pad(z,1,'edge')[:S-y0+1,:S-x0+1]
    ims.append(np.clip(np.sqrt(np.clip(R,0,1)),0,1)*255)
im=np.zeros((S,S,3),np.uint8); im[...,0]=ims[0]; im[...,1]=ims[1]; Image.fromarray(im).save('light.png'); print('light')
