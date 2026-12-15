# Mide un glb de edificio para apilar los pisos de la torre de la Liga (data/edificios-meshy.ts). Uso:
# python3 herramientas/medir-glb.py <glb>...
# El cuerpo, sin porches ni escaleras: su eje es el centro de la planta del tercio central de su alto
# (`centro`: lo que se aparta del centro de la caja, en unidades del modelo). Cada 10 % del alto, su radio es el
# mayor entre la mediana de 16 sectores alrededor del eje (el cuerpo) y medio ancho de lado a lado (lo que se ve
# desde la cámara, salientes incluidos). `radio`, el mayor de todos; `cima`, el de arriba del todo.
import json, struct, sys
import numpy as np
def leer(p):
    b=open(p,'rb').read()
    n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin0=20+n+8
    pos=[]
    for m in j['meshes']:
        for pr in m['primitives']:
            a=j['accessors'][pr['attributes']['POSITION']]; v=j['bufferViews'][a['bufferView']]
            off=bin0+v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',12)
            arr=np.frombuffer(b[off:off+st*a['count']],dtype=np.uint8).reshape(a['count'],st)[:,:12].copy().view(np.float32).reshape(-1,3)
            pos.append(arr)
    nodes=j.get('nodes',[])
    return np.concatenate(pos), nodes
for p in sys.argv[1:]:
    P,nodes=leer(p)
    mn,mx=P.min(0),P.max(0); h=mx[1]-mn[1]
    mid=P[(P[:,1]>mn[1]+h*0.3)&(P[:,1]<mn[1]+h*0.7)]
    cx,cz=(mid[:,0].min()+mid[:,0].max())/2,(mid[:,2].min()+mid[:,2].max())/2
    rad=[]
    for f in np.arange(0,1.0001,0.1):
        y=mn[1]+h*f; sel=P[np.abs(P[:,1]-y)<=h*0.05]
        if not len(sel): rad.append(0); continue
        d=np.hypot(sel[:,0]-cx,sel[:,2]-cz); a=np.arctan2(sel[:,2]-cz,sel[:,0]-cx)
        sec=[d[m].max() for m in ((a>=-np.pi+i*np.pi/8)&(a<-np.pi+(i+1)*np.pi/8) for i in range(16)) if m.any()]
        rad.append(max(np.median(sec), np.percentile(np.abs(sel[:,0]-cx),99.5)))
    print(p.split('/')[-1], 'ancho %.2f fondo %.2f alto %.2f'%(mx[0]-mn[0],mx[2]-mn[2],h),
          'radio %.2f cima %.2f centro %.2f %.2f'%(max(rad),max(rad[-2:]),cx-(mn[0]+mx[0])/2,cz-(mn[2]+mx[2])/2),
          'perfil', ' '.join('%.2f'%r for r in rad))
