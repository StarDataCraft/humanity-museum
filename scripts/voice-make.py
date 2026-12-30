"""Makes one mp3 per sentence with Kokoro v1.1-zh (Apache-2.0). Needs zh.onnx and voices.bin from github.com/thewh1teagle/kokoro-onnx (model-files-v1.1), misaki[zh] on Python 3.12, onnxruntime and ffmpeg.
python3 scripts/voice-make.py list.txt folder   (each line of the list: name, tab, sentence)"""
import sys, os, json, re, time, subprocess, numpy as np, onnxruntime as ort
from misaki import zh
from concurrent.futures import ThreadPoolExecutor
D=os.environ.get('KOKORO','./')+'/'
o=ort.SessionOptions(); o.intra_op_num_threads=int(os.environ.get('T','2')); S=ort.InferenceSession(D+'zh.onnx',o)
V=json.loads(S.get_modelmeta().custom_metadata_map['kokoro_config'])['vocab']; VOICE=np.load(D+'voices.bin')[os.environ.get('VOICE','zf_001')]
G=zh.ZHG2P(version='1.1', en_callable=lambda x: x)
DIG='零一二三四五六七八九'
def tidy(t):
    t=t.replace('……','，').replace('“','').replace('”','').replace('《','').replace('》','').replace('·','，').replace('/','，').replace('（','，').replace('）','，').replace('：','，')
    t=re.sub(r'(\d{3,4})年', lambda m:''.join(DIG[int(c)] for c in m[1])+'年', t) if '公元前' not in t else t
    return re.sub('，+([。？！，])',r'\1',t).strip('，')
def tok(t):
    p=G(tidy(t)); p=p[0] if isinstance(p,tuple) else p
    return [V[c] for c in p if c in V], p
def make(t, speed=.9):
    ids,_=tok(t); ids=ids[:508]
    a=S.run(None,{'input_ids':np.array([[0,*ids,0]],dtype=np.int64),'style':VOICE[len(ids)].reshape(1,256).astype(np.float32),'speed':np.array([speed],dtype=np.float32)})[0].reshape(-1)
    k=np.where(abs(a)>.012)[0]
    return a[max(0,k[0]-1200):k[-1]+3600] if len(k) else a
def save(a,f):
    a=a/max(.01,abs(a).max())*.86
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','24000','-ac','1','-i','-','-c:a','libmp3lame','-b:a','24k','-ar','24000',f],input=a.astype(np.float32).tobytes(),check=True)
if __name__=='__main__':
    os.makedirs(sys.argv[2],exist_ok=True); L=[l.rstrip('\n').split('\t') for l in open(sys.argv[1]) if l.strip()]; t0=time.time(); dur=0; n=0
    with ThreadPoolExecutor(2) as ex:
        for name,text in L:
            f=f'{sys.argv[2]}/{name}.mp3'
            if os.path.exists(f): continue
            a=make(text); dur+=len(a)/24000; n+=1; ex.submit(save,a,f)
            if n%50==0: print(n,len(L),round(dur),round(time.time()-t0),flush=True)
    print('done',n,round(dur),round(time.time()-t0))
