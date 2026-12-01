import soundfile as sf, numpy as np, re, json, unicodedata
sr=24000
starts=[0.4, 4.99, 12.36, 22.47, 30.07, 33.35, 39.99, 47.01, 54.35]
lines=[l.strip() for l in open('lines.txt') if l.strip()]
def vowels(w):
    w=unicodedata.normalize('NFD',w.lower())
    w=''.join(c for c in w if unicodedata.category(c)!='Mn')
    n=len(re.findall(r'[aeiou]+',w)); return max(1,n)+0.3*len(w)/4
out=[]
for li,(line,t0) in enumerate(zip(lines,starts)):
    a,_=sf.read(f'pm_alex_{li}.wav')
    hop=int(0.01*sr); e=np.array([np.sqrt(np.mean(a[i:i+hop]**2)) for i in range(0,len(a)-hop,hop)])
    thr=max(e)*0.04; voiced=e>thr
    # find silence runs >=12 frames
    sil=[];i=0
    while i<len(voiced):
        if not voiced[i]:
            j=i
            while j<len(voiced) and not voiced[j]: j+=1
            sil.append((i,j)); i=j
        else: i+=1
    first=next(i for i,v in enumerate(voiced) if v); last=len(voiced)-next(i for i,v in enumerate(voiced[::-1]) if v)
    inner=[((s_+e_)/2,s_,e_) for s_,e_ in sil if s_>first and e_<last and e_-s_>=4]
    phrases=[p.strip() for p in re.split(r'(?<=[,.:?!])\s+|\.\.\.\s*',line) if p.strip()]
    pw=[sum(vowels(w) for w in p.split()) for p in phrases]; tot=sum(pw)
    cuts=[]; pos=first
    for i in range(len(pw)-1):
        rem=sum(pw[i:]); pred=pos+(last-pos)*pw[i]/rem
        cand=[c for c in inner if abs(c[0]-pred)<=35 and c[1]>pos+8]
        if cand:
            c=min(cand,key=lambda c:abs(c[0]-pred))
        else: c=(pred,pred,pred)
        cuts.append(c); pos=c[2]
    snapped=sum(1 for c in cuts if c[1]!=c[2]); print(li,'snapped',snapped,'/',len(cuts))
    bounds=[first]+[x for c in cuts for x in (c[1],c[2])]+[last]
    spans=[(bounds[2*i],bounds[2*i+1]) for i in range(len(phrases))]
    for ph,(ps,pe) in zip(phrases,spans):
        ws=ph.split(); wt=[vowels(w) for w in ws]; tot=sum(wt); c=ps
        for w,x in zip(ws,wt):
            d=(pe-ps)*x/tot
            out.append({"w":w,"s":round(t0+c/100,3),"e":round(t0+(c+d)/100,3),"line":li}); c+=d
json.dump(out,open('words.json','w'),ensure_ascii=False,indent=0)
print(len(out)); print(out[:8])
