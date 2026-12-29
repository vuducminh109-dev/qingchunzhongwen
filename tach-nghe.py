#!/usr/bin/env python3
"""Tách file nghe, phông chữ và ảnh nhúng trong bài giảng ra thư mục tep/ để trang mở nhanh trên điện thoại.
Chạy lại sau khi thay một bài mới: python3 tach-nghe.py baigiang/hsk1-thanh-xuan/bai-3.html
Bài đã tách rồi chạy lại vẫn an toàn."""
import base64,hashlib,json,pathlib,re,sys
DUOI={'audio/mpeg':'mp3','font/woff2':'woff2','image/png':'png'}
def tach(p):
    p=pathlib.Path(p);tep=p.parent/'tep';tep.mkdir(exist_ok=True);s=p.read_text(encoding='utf8')
    def luu(b64,duoi):
        d=base64.b64decode(b64,validate=True);t=hashlib.sha1(d).hexdigest()[:12]+'.'+duoi;f=tep/t
        if not f.exists():f.write_bytes(d)
        assert f.read_bytes()==d;return 'tep/'+t
    dl=json.JSONDecoder();i=s.index('const VO=')+len('const VO=');vo,n=dl.raw_decode(s[i:])
    vo={k:(v if v.startswith('tep/') else luu(v,'mp3')) for k,v in vo.items()}
    s=s[:i]+json.dumps(vo,ensure_ascii=False,separators=(',',':'))+s[i+n:]
    s=re.sub(r'data:(audio/mpeg|font/woff2|image/png);base64,([A-Za-z0-9+/]{40,}={0,2})',lambda m:luu(m[2],DUOI[m[1]]),s)
    for a,b in (('VOA.src="data:audio/mpeg;base64,"+VO[L[i++]]','VOA.src=VO[L[i++]]'),
        ('const s=atob(u.slice(u.indexOf(",")+1)),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);const c=acOn();','const c=acOn();'),
        ('return new Promise((ok,no)=>c.decodeAudioData(a.buffer,ok,no)).then(','return fetch(u).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>c.decodeAudioData(a,ok,no))).then('),
        ('Khung xem này chặn âm thanh. Tải file HTML về rồi mở bằng Chrome hoặc Safari để nghe.','Chưa mở được file nghe. Bạn kiểm tra mạng rồi bấm lại nhé.')):
        assert a in s or b in s,(p,a);s=s.replace(a,b)
    p.write_text(s,encoding='utf8');print(p.name,len(s.encode())//1024,'KB',len(vo),'câu, từ')
for p in sys.argv[1:]:tach(p)
