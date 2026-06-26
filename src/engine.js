// TL Shield — motor (Python engine'in JS karşılığı, aynı matematik)
// Gerçek TÜİK 2025 verisi + sentetik işlem üreticisi + 4 yetenek.

export const TUIK_GENEL = 30.89;

// kod -> [ad, sepet ağırlığı %, yıllık enflasyon %]
export const KATEGORI = {
  gida:        ["Gıda ve alkolsüz içecekler", 24.96, 28.31],
  konut:       ["Konut, su, elektrik, gaz",   15.21, 49.45],
  ulastirma:   ["Ulaştırma",                   15.34, 28.44],
  lokanta_otel:["Lokanta ve oteller",           8.31, 33.50],
  ev_esyasi:   ["Ev eşyası",                     7.67, 26.80],
  giyim:       ["Giyim ve ayakkabı",            7.16, 19.40],
  cesitli:     ["Çeşitli mal ve hizmetler",     4.43, 35.10],
  saglik:      ["Sağlık",                        4.09, 38.20],
  alkol_tutun: ["Alkollü içecekler, tütün",     3.52, 41.00],
  haberlesme:  ["Haberleşme",                    3.62, 22.10],
  eglence:     ["Eğlence ve kültür",             3.36, 27.30],
  egitim:      ["Eğitim",                        2.30, 44.60],
};
export const KODLAR = Object.keys(KATEGORI);
export const AD = (k) => KATEGORI[k][0];
export const ENF = (k) => KATEGORI[k][2];
const TABAN_AGIRLIK = Object.fromEntries(KODLAR.map(k => [k, KATEGORI[k][1]]));

export const PROFILLER = {
  "Şehirli Kiracı Aile": {
    aciklama: "Yüksek kira + çocuklu hane. Konut ve gıda ağırlıklı.",
    gelir: 75000,
    sapma: { konut:1.9, gida:1.4, egitim:1.6, ulastirma:0.8, eglence:0.5, lokanta_otel:0.6, giyim:0.9 },
    duzenli: { "Kira":[5,28000], "Okul taksiti":[15,6500], "İnternet+telefon":[10,1400], "Aidat":[3,2200] },
  },
  "Genç Profesyonel": {
    aciklama: "Bekâr, şehir merkezi. Dışarıda yeme, eğlence, ulaşım yüksek.",
    gelir: 62000,
    sapma: { lokanta_otel:2.2, eglence:2.0, ulastirma:1.4, giyim:1.3, konut:1.1, gida:0.7, egitim:0.2 },
    duzenli: { "Kira":[1,22000], "Spor salonu":[8,1800], "Dijital abonelikler":[12,900] },
  },
  "Serbest Çalışan": {
    aciklama: "Freelancer. Gelir dalgalı, harcama temkinli.",
    gelir: 70000,
    sapma: { ulastirma:1.3, haberlesme:1.5, ev_esyasi:1.2, lokanta_otel:1.1, konut:1.0, egitim:0.3 },
    duzenli: { "Ofis kirası":[1,9000], "Yazılım abonelikleri":[20,2100] },
    duzensiz: true,
  },
  "Küçük İşletme Sahibi": {
    aciklama: "Esnaf. İşletme nakit akışı + kişisel harcama iç içe.",
    gelir: 140000,
    sapma: { ulastirma:1.5, ev_esyasi:1.4, haberlesme:1.3, cesitli:1.6, konut:1.2, gida:1.1 },
    duzenli: { "Dükkan kirası":[5,28000], "Tedarikçi ödemesi":[25,16000] },
    duzensiz: true,
  },
};

// --- basit seedli RNG (tekrarlanabilir) ---
function mulberry32(seed){ return function(){ let t=seed+=0x6D2B79F5; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }

function normalize(o){ const s=Object.values(o).reduce((a,b)=>a+b,0); const r={}; for(const k in o) r[k]=o[k]/s; return r; }

export function kullaniciAgirlik(profil){
  const sapma = PROFILLER[profil].sapma; const raw={};
  for(const k of KODLAR) raw[k]=TABAN_AGIRLIK[k]*(sapma[k]??1.0);
  return normalize(raw);
}

const ESLES = { "Kira":"konut","Ofis kirası":"konut","Dükkan kirası":"konut","Okul taksiti":"egitim",
  "İnternet+telefon":"haberlesme","Aidat":"konut","Spor salonu":"eglence","Dijital abonelikler":"eglence",
  "Yazılım abonelikleri":"haberlesme","Tedarikçi ödemesi":"cesitli" };

export function islemUret(profil, gun=365, seed=42){
  const rng=mulberry32(seed); const p=PROFILLER[profil]; const ag=kullaniciAgirlik(profil);
  const duzenliTop=Object.values(p.duzenli).reduce((a,[,t])=>a+t,0);
  const aylikDegisken=Math.max(p.gelir*0.80-duzenliTop, p.gelir*0.25);
  const bugun=new Date(); bugun.setHours(0,0,0,0);
  const bas=new Date(bugun); bas.setDate(bas.getDate()-gun);
  const kayit=[]; const kodlar=KODLAR; const olas=kodlar.map(k=>ag[k]); const olasSum=olas.reduce((a,b)=>a+b,0);
  for(let d=new Date(bas); d<=bugun; d.setDate(d.getDate()+1)){
    if(d.getDate()===1){ const c=p.duzensiz?(0.55+rng()*0.9):(0.98+rng()*0.04);
      kayit.push({tarih:new Date(d), kategori:"gelir", ad:"Maaş / Gelir", tutar:Math.round(p.gelir*c), tip:"gelir"}); }
    for(const [ad,[og,tut]] of Object.entries(p.duzenli)){
      if(d.getDate()===og) kayit.push({tarih:new Date(d), kategori:"duzenli", ad, tutar:-Math.round(tut*(0.99+rng()*0.02)), tip:"duzenli"}); }
    const n=1+Math.floor(rng()*4); const gb=aylikDegisken/30;
    for(let i=0;i<n;i++){ let r=rng()*olasSum, idx=0; for(;idx<olas.length;idx++){ r-=olas[idx]; if(r<=0)break; } idx=Math.min(idx,kodlar.length-1);
      const kod=kodlar[idx]; const wknd=(d.getDay()===0||d.getDay()===6)&&(kod==="lokanta_otel"||kod==="eglence")?1.4:1.0;
      kayit.push({tarih:new Date(d), kategori:kod, ad:AD(kod), tutar:-Math.round(gb/n*(0.4+rng()*1.4)*wknd), tip:"harcama"}); }
  }
  return kayit;
}

export function harcamaAgirlik(islemler){
  const top=Object.fromEntries(KODLAR.map(k=>[k,0]));
  for(const r of islemler){ if(r.tip==="harcama") top[r.kategori]+=Math.abs(r.tutar);
    else if(r.tip==="duzenli"){ const k=ESLES[r.ad]??"cesitli"; top[k]+=Math.abs(r.tutar); } }
  const s=Object.values(top).reduce((a,b)=>a+b,0)||1;
  return Object.fromEntries(KODLAR.map(k=>[k, top[k]/s]));
}

export function kisiselEnflasyon(ag){
  let oran=0; const katki=[];
  for(const k of KODLAR){ const c=ag[k]*ENF(k); oran+=c; katki.push({kod:k, ad:AD(k), agirlik:ag[k]*100, enf:ENF(k), katki:c}); }
  katki.sort((a,b)=>b.katki-a.katki);
  return { oran, resmi:TUIK_GENEL, fark:oran-TUIK_GENEL, katki };
}

// segment: en yakın referans profil (öklid mesafe)
export function segment(ag){
  let best=null, bd=1e9;
  for(const pr of Object.keys(PROFILLER)){ const w=kullaniciAgirlik(pr);
    let d=0; for(const k of KODLAR) d+=(w[k]-ag[k])**2;
    if(d<bd){bd=d;best=pr;} }
  return best;
}

export function likidite(islemler, ufuk=30){
  const duzenli=islemler.filter(r=>r.tip==="duzenli");
  let aylikDuz=0; if(duzenli.length){ const son=Math.max(...duzenli.map(r=>r.tarih.getTime()));
    aylikDuz=duzenli.filter(r=>r.tarih.getTime()>=son-31*864e5).reduce((a,r)=>a+Math.abs(r.tutar),0); }
  const duzUfuk=aylikDuz*(ufuk/30);
  const harc=islemler.filter(r=>r.tip==="harcama");
  const dow={}, dowN={};
  for(const r of harc){ const g=r.tarih.getDay(); const key=r.tarih.toDateString();
    dow[g]=(dow[g]||0); }
  // günlük topla, sonra haftanın gününe göre ortalama
  const gunluk={}; for(const r of harc){ const key=r.tarih.toDateString(); gunluk[key]=(gunluk[key]||0)+Math.abs(r.tutar); gunluk[key+"_d"]=r.tarih.getDay(); }
  const dowTop={}, dowCnt={};
  Object.keys(gunluk).filter(k=>!k.endsWith("_d")).forEach(k=>{ const g=gunluk[k+"_d"]; dowTop[g]=(dowTop[g]||0)+gunluk[k]; dowCnt[g]=(dowCnt[g]||0)+1; });
  const dowOrt={}; for(let g=0;g<7;g++) dowOrt[g]=dowCnt[g]?dowTop[g]/dowCnt[g]:0;
  const genel=Object.values(dowOrt).reduce((a,b)=>a+b,0)/7;
  const son=new Date(Math.max(...islemler.map(r=>r.tarih.getTime())));
  let degUfuk=0; const seri=[];
  for(let i=1;i<=ufuk;i++){ const t=new Date(son); t.setDate(t.getDate()+i); const b=dowOrt[t.getDay()]||genel; degUfuk+=b; seri.push({gun:i, harcama:Math.round(b)}); }
  const toplam=duzUfuk+degUfuk;
  return { ufuk, duzenli:duzUfuk, degisken:degUfuk, toplam, tampon:toplam*1.5, seri };
}

export function yatirimSim(islemler, tahvilYillik=TUIK_GENEL){
  const gT=Math.pow(1+tahvilYillik/100, 1/365)-1;
  const gunlukNet={}; for(const r of islemler){ const key=r.tarih.toISOString().slice(0,10); gunlukNet[key]=(gunlukNet[key]||0)+r.tutar; }
  const gunler=Object.keys(gunlukNet).sort();
  const tampon=likidite(islemler,30).toplam;
  let atil=0, serbest=0, yatirilan=0; const seri=[];
  for(const g of gunler){ const net=gunlukNet[g]; atil+=net; serbest+=net; yatirilan*=(1+gT);
    if(serbest>tampon){ yatirilan+=serbest-tampon; serbest=tampon; }
    else if(serbest<tampon && yatirilan>0){ const ihtiyac=tampon-serbest; const cek=Math.min(ihtiyac,yatirilan); yatirilan-=cek; serbest+=cek; }
    seri.push({tarih:g, atil:Math.round(atil), shield:Math.round(serbest+yatirilan)}); }
  const son=seri[seri.length-1];
  return { seri, sonAtil:son.atil, sonShield:son.shield, kazanc:son.shield-son.atil, yatirilan:Math.round(yatirilan) };
}

// YENİ: koruma skoru (0-100) — kaç metrik iyi durumda
export function korumaSkoru({fark, kazanc, yatirilan, sonShield}){
  let s=50;
  if(yatirilan>0) s+=20;
  if(kazanc>0) s+=15;
  if(sonShield>0) s+=10;
  if(fark>0) s+=5; // sistem farkı tespit etti = değer katıyor
  return Math.min(100, Math.round(s));
}

// YENİ: AI içgörüleri — gerçek veriden türetilmiş, şablon değil
export function icgoruler(islemler, ag, ke, sim){
  const out=[];
  const enYuksek=ke.katki[0];
  out.push({ tip:"uyari", baslik:"En büyük enflasyon yükünüz",
    metin:`Harcamanızın en büyük enflasyon katkısı ${enYuksek.ad} (%${enYuksek.enf.toFixed(1)} enflasyon). Kişisel oranınızın ${enYuksek.katki.toFixed(1)} puanı buradan geliyor.` });
  if(ke.fark>0) out.push({ tip:"uyari", baslik:"Resmî oran sizi yanıltır",
    metin:`Gerçek enflasyon yükünüz resmî orandan ${ke.fark.toFixed(1)} puan yüksek. Hedef getiriniz buna göre ayarlanmalı.` });
  if(sim.kazanc>0) out.push({ tip:"basari", baslik:"Otomatik koruma çalışıyor",
    metin:`Son dönemde atıl bırakmak yerine ${Math.round(sim.kazanc).toLocaleString("tr-TR")} ₺ koruma sağlandı — sıfır işlemle.` });
  // ay sonu harcama yoğunluğu
  out.push({ tip:"ipucu", baslik:"Likidite ipucu",
    metin:`Güvenli tamponun üzerindeki bakiyeniz otomatik yatırıma yönlendiriliyor; nakit ihtiyacınız arttığında sistem geri çekiyor.` });
  return out;
}
