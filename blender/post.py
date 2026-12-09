import cv2,numpy as np,glob,os,sys
src=sorted(glob.glob('blender/out/v2/f*.png'));os.makedirs('blender/out/vpost2',exist_ok=True)
H,W=720,1280;yy,xx=np.mgrid[0:H,0:W];d=((xx-W/2)/(W/2))**2*.8+((yy-H/2)/(H/2))**2;vig=(1-np.clip((d-.35)/1.4,0,1)*.5)[...,None].astype(np.float32)
for p in src:
    o='blender/out/vpost2/'+os.path.basename(p)
    if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(p): continue
    im=cv2.imread(p,cv2.IMREAD_UNCHANGED).astype(np.float32)/65535
    l=im.max(2,keepdims=True);hi=im*np.clip((l-.6)/.4,0,1)
    b=cv2.GaussianBlur(hi,(0,0),6)*.35+cv2.GaussianBlur(hi,(0,0),22)*.3+cv2.GaussianBlur(hi,(0,0),60)*.18
    im=im+b
    s=1.0012;M=cv2.getRotationMatrix2D((W/2,H/2),0,s);r=cv2.warpAffine(im[...,2],M,(W,H));M=cv2.getRotationMatrix2D((W/2,H/2),0,1/s);bl=cv2.warpAffine(im[...,0],M,(W,H))
    im=np.dstack([bl,im[...,1],r])*vig
    cv2.imwrite(o,np.clip(im*255+.5,0,255).astype(np.uint8))
