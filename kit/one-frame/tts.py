from kokoro_onnx import Kokoro
import soundfile as sf,numpy as np,json
k=Kokoro('kokoro.onnx','voices.bin')
L=["Your living room can be gone in under a minute.","It starts with a thirsty tree.","Day by day, the needles turn dry.","Then a space heater sits too close.","One spark, and fire races up the branches.","Water it daily. Keep heat three feet away."]
d=[]
for i,t in enumerate(L):
    a,sr=k.create(t,voice='af_heart',speed=1.08,lang='en-us')
    nz=np.where(np.abs(a)>.01)[0];a=a[max(nz[0]-600,0):nz[-1]+1800];sf.write('v%d.wav'%i,a,sr);d.append(len(a)/sr)
json.dump({'lines':L,'dur':d,'sr':sr},open('vo.json','w'));print(d,sum(d))
