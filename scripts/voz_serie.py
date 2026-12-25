"""Monta la voz de un episodio de la serie: python3 scripts/voz_serie.py <nombre> "<inicio cap00>" "<inicio cap01>" [objetivo_s]
Lee assets/<n>/cap0X.wav, saca las transcripciones del registro de la sesion, comprime pausas y ajusta la velocidad."""
import json,subprocess,sys,re,glob,os,tempfile
n,keys,TARGET=sys.argv[1],sys.argv[2:4],float(sys.argv[4]) if len(sys.argv)>4 else 61.0
A=f'assets/{n}'
J=max(glob.glob('/root/.claude/projects/-home-user-Rleken/*.jsonl'),key=os.path.getmtime)
L=open(J).read().splitlines()[::-1]
def find(key):
    for l in L:
        s=l.replace('\\"','"'); i=s.find('"text":"'+key)
        while i>=0:
            j=s.find(']}',i)
            try:
                d=json.loads('{'+s[i:j+2])
                if 'words' in d: return d
            except Exception: pass
            i=s.find('"text":"'+key,i+1)
    sys.exit('no encontrada: '+key)
runs=[]
for x,k in enumerate(keys):
    c=f'cap0{x}'; d=find(k); json.dump(d,open(f'{A}/{c}.json','w'),ensure_ascii=False); cur=None
    for w in d['words']:
        s,e=w['start_ms']/1000,w['end_ms']/1000
        if cur and s-cur[2]<=0.12: cur[2]=e; cur[3].append(w)
        else: cur=[c,s,e,[w]]; runs.append(cur)
D=tempfile.mkdtemp(); t=0; words=[]; segs=[]
ff=lambda *a: subprocess.run(['ffmpeg','-y','-loglevel','error',*a],check=True)
ff('-f','lavfi','-i','anullsrc=r=24000:cl=mono','-t','0.16',f'{D}/sil.wav')
for i,(c,s,e,ws) in enumerate(runs):
    a,b=max(0,s-0.04),e+0.06
    ff('-i',f'{A}/{c}.wav','-af',f'atrim={a}:{b},asetpts=N/SR/TB,aresample=24000','-ac','1',f'{D}/{i}.wav')
    words+=[[w['text'],t+w['start_ms']/1000-a,t+w['end_ms']/1000-a] for w in ws]
    segs+=[f'{D}/{i}.wav',f'{D}/sil.wav']; t+=b-a+0.16
open(f'{D}/l.txt','w').write(''.join(f"file '{s}'\n" for s in segs))
k=t/TARGET
ff('-f','concat','-safe','0','-i',f'{D}/l.txt','-af',f'atempo={k:.4f}',f'{A}/voz_raw.wav')
out=[{'text':x,'start_ms':round(s/k*1000),'end_ms':round(e/k*1000)} for x,s,e in words]
json.dump(out,open(f'src/videos/{n}/words.json','w'),ensure_ascii=False)
print('bruto',round(t,1),'x',round(k,3)); c={}
for w in out:
    x=re.sub(r'[^a-záéíóúüñ0-9]','',w['text'].lower()); c[x]=c.get(x,0)+1
    print(f"{x}#{c[x]}@{w['start_ms']/1000:.1f}",end=' ')
