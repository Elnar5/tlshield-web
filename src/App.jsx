import React, { useState, useMemo } from "react";
import { AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, LineChart, Line, XAxis, YAxis,
  ResponsiveContainer, Tooltip, Cell } from "recharts";
import { Shield, TrendingUp, Wallet, Target, Sparkles, ArrowRight,
  Activity, AlertTriangle, CheckCircle2, Lightbulb, ChevronRight,
  Gauge, Layers, Zap } from "lucide-react";
import * as E from "./engine.js";
import "./App.css";

const fmt = (n) => "₺" + Math.round(n).toLocaleString("tr-TR");
const C = { ink:"#0E1F1A", slate:"#16332A", paper:"#FAF8F3", amber:"#E0A43B",
  teal:"#2FA98C", clay:"#D06A4C", line:"#E8E2D6", muted:"#7C8B82", green:"#2FA98C" };

export default function App() {
  const [view, setView] = useState("landing"); // landing | dashboard
  const [profil, setProfil] = useState(null);
  const [ay, setAy] = useState(12);

  return view === "landing"
    ? <Landing onStart={(p)=>{setProfil(p); setView("dashboard");}} ay={ay} setAy={setAy} />
    : <Dashboard profil={profil} ay={ay} onBack={()=>setView("landing")} />;
}

/* ============================ LANDING ============================ */
function Landing({ onStart, ay, setAy }) {
  const [sel, setSel] = useState("Şehirli Kiracı Aile");
  return (
    <div className="landing">
      <nav className="nav">
        <div className="brand"><Shield size={22} className="brand-ic"/><span>TL <b>Shield</b></span></div>
        <div className="nav-links"><a href="#nasil">Nasıl çalışır</a><a href="#fark">Fark</a>
          <button className="nav-cta" onClick={()=>onStart(sel)}>Demoyu aç</button></div>
      </nav>

      {/* HERO */}
      <header className="hero">
        <div className="hero-left">
          <div className="eyebrow">AKILLI TASARRUF KORUMASI</div>
          <h1>Resmî enflasyon herkes için aynı.<br/><em>Sizinki değil.</em></h1>
          <p className="lede">TL Shield harcama sepetinizi analiz ederek <b>size özel</b> enflasyonu
            hesaplar, gelecekteki nakit ihtiyacınızı tahmin eder ve atıl Liranızı otomatik olarak
            enflasyona endeksli tahvile yönlendirir — siz hiçbir şey yapmadan.</p>
          <div className="hero-cta">
            <button className="btn-primary" onClick={()=>onStart(sel)}>
              Kendi enflasyonunuzu görün <ArrowRight size={18}/></button>
            <span className="hero-note">Gerçek TÜİK 2025 verisiyle · 30 saniyede</span>
          </div>
          <div className="hero-stats">
            <div><b>%30,9</b><span>resmî enflasyon</span></div>
            <div><b>2,3 T₺</b><span>atıl mevduat</span></div>
            <div><b>0</b><span>manuel işlem</span></div>
          </div>
        </div>
        <div className="hero-right">
          <HeroCard sel={sel}/>
        </div>
      </header>

      {/* HOW */}
      <section id="nasil" className="how">
        <div className="eyebrow center">NASIL ÇALIŞIR</div>
        <h2 className="center">Üç adımda otomatik koruma</h2>
        <div className="how-grid">
          {[[<Gauge/>,"Kişisel enflasyonu ölç","Sepetinizi TÜİK kategori verisiyle birleştirir: π = Σ(wᵢ × πᵢ). Size özel gerçek oran."],
            [<Activity/>,"Likiditeyi öngör","Tekrarlayan ödemeler ve harcama desenlerinizle 30–90 günlük nakit ihtiyacınızı tahmin eder."],
            [<Shield/>,"Atıl parayı koru","Güvenli tamponun üstündeki her ₺ otomatik olarak enflasyona endeksli tahvile gider."]]
            .map((s,i)=>(
            <div className="how-card" key={i}>
              <div className="how-ic">{s[0]}</div>
              <h3>{s[1]}</h3><p>{s[2]}</p>
            </div>))}
        </div>
      </section>

      {/* PROFILE PICKER */}
      <section className="picker">
        <div className="picker-inner">
          <div className="eyebrow">DEMOYU DENEYİN</div>
          <h2>Bir profil seçin, kendi rakamlarınızı görün</h2>
          <div className="profil-grid">
            {Object.entries(E.PROFILLER).map(([k,v])=>(
              <button key={k} className={"profil-card"+(sel===k?" on":"")} onClick={()=>setSel(k)}>
                <div className="profil-name">{k}</div>
                <div className="profil-desc">{v.aciklama}</div>
                <div className="profil-income">Aylık gelir ≈ {fmt(v.gelir)}</div>
              </button>))}
          </div>
          <button className="btn-primary big" onClick={()=>onStart(sel)}>
            {sel} olarak başla <ArrowRight size={18}/></button>
        </div>
      </section>

      <footer className="foot">
        <div className="brand"><Shield size={18} className="brand-ic"/><span>TL <b>Shield</b></span></div>
        <span>Enflasyon verisi gerçek (TÜİK 2025) · kişisel işlemler sentetik · TEKNOFEST</span>
      </footer>
    </div>
  );
}

function HeroCard({ sel }) {
  const data = useMemo(()=>{ const it=E.islemUret(sel,365,42); const ag=E.harcamaAgirlik(it);
    return E.kisiselEnflasyon(ag); }, [sel]);
  return (
    <div className="hcard">
      <div className="hcard-top">
        <span className="hcard-label">SİZİN ENFLASYONUNUZ</span>
        <Sparkles size={16} color={C.amber}/>
      </div>
      <div className="hcard-num">%{data.oran.toFixed(1)}</div>
      <div className="hcard-vs">Resmî oran %{data.resmi} · <b style={{color:C.clay}}>+{data.fark.toFixed(1)} puan yüksek</b></div>
      <div className="hcard-bars">
        {data.katki.slice(0,4).map((k)=>(
          <div className="hcard-bar" key={k.kod}>
            <span>{k.ad}</span>
            <div className="hcard-track"><div className="hcard-fill" style={{width:(k.katki/data.katki[0].katki*100)+"%"}}/></div>
          </div>))}
      </div>
      <div className="hcard-foot">Gerçek TÜİK 2025 verisiyle hesaplandı</div>
    </div>
  );
}

/* ============================ DASHBOARD ============================ */
function Dashboard({ profil, ay, onBack }) {
  const [tab, setTab] = useState("ozet");
  const [ufuk, setUfuk] = useState(30);
  const [tahvil, setTahvil] = useState(Math.round(E.TUIK_GENEL));

  const d = useMemo(()=>{
    const it=E.islemUret(profil, ay*30, 42);
    const ag=E.harcamaAgirlik(it);
    const ke=E.kisiselEnflasyon(ag);
    const seg=E.segment(ag);
    const sim=E.yatirimSim(it, tahvil);
    const sk=E.korumaSkoru({fark:ke.fark, kazanc:sim.kazanc, yatirilan:sim.yatirilan, sonShield:sim.sonShield});
    const ins=E.icgoruler(it, ag, ke, sim);
    return { it, ag, ke, seg, sim, sk, ins };
  }, [profil, ay, tahvil]);

  const lik = useMemo(()=>E.likidite(d.it, ufuk), [d.it, ufuk]);

  const radar = E.KODLAR.map(k=>({ kat:E.AD(k).split(",")[0].split(" ")[0],
    siz:+(d.ag[k]*100).toFixed(1),
    tuik:+(E.KATEGORI[k][1]/Object.values(E.KATEGORI).reduce((a,v)=>a+v[1],0)*100).toFixed(1) }));

  return (
    <div className="dash">
      <aside className="side">
        <div className="brand side-brand" onClick={onBack}><Shield size={20} className="brand-ic"/><span>TL <b>Shield</b></span></div>
        <div className="side-profil">
          <div className="side-profil-name">{profil}</div>
          <div className="side-profil-meta">{d.it.length} işlem · {ay} ay</div>
        </div>
        <nav className="side-nav">
          {[["ozet","Özet",<Layers size={18}/>],["enf","Kişisel enflasyon",<Gauge size={18}/>],
            ["seg","Harcama DNA'sı",<Activity size={18}/>],["lik","Likidite",<Wallet size={18}/>],
            ["yat","Otomatik yatırım",<Shield size={18}/>],["ins","İçgörüler",<Sparkles size={18}/>]]
            .map(([id,lbl,ic])=>(
            <button key={id} className={"side-btn"+(tab===id?" on":"")} onClick={()=>setTab(id)}>
              {ic}<span>{lbl}</span></button>))}
        </nav>
        <button className="side-back" onClick={onBack}>← Profil değiştir</button>
      </aside>

      <main className="main">
        {tab==="ozet" && <Ozet d={d} setTab={setTab}/>}
        {tab==="enf" && <EnfTab ke={d.ke}/>}
        {tab==="seg" && <SegTab seg={d.seg} radar={radar}/>}
        {tab==="lik" && <LikTab lik={lik} ufuk={ufuk} setUfuk={setUfuk}/>}
        {tab==="yat" && <YatTab sim={d.sim} tahvil={tahvil} setTahvil={setTahvil}/>}
        {tab==="ins" && <InsTab ins={d.ins} sk={d.sk}/>}
      </main>
    </div>
  );
}

function Stat({label, value, sub, color}) {
  return <div className="stat"><div className="stat-label">{label}</div>
    <div className="stat-num" style={{color}}>{value}</div>
    {sub && <div className="stat-sub">{sub}</div>}</div>;
}

function Ring({ value }) {
  const r=52, c=2*Math.PI*r, off=c-(value/100)*c;
  const col = value>=80?C.teal:value>=60?C.amber:C.clay;
  return (
    <svg width="140" height="140" viewBox="0 0 140 140" className="ring">
      <circle cx="70" cy="70" r={r} fill="none" stroke={C.line} strokeWidth="12"/>
      <circle cx="70" cy="70" r={r} fill="none" stroke={col} strokeWidth="12"
        strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round"
        transform="rotate(-90 70 70)" style={{transition:"stroke-dashoffset 1s ease"}}/>
      <text x="70" y="66" textAnchor="middle" className="ring-num" fill={col}>{value}</text>
      <text x="70" y="88" textAnchor="middle" className="ring-lbl" fill={C.muted}>/ 100</text>
    </svg>
  );
}

function Ozet({ d, setTab }) {
  return (
    <div className="page">
      <div className="page-head"><span className="eyebrow">GENEL BAKIŞ</span>
        <h1>Koruma panelin</h1></div>
      <div className="ozet-grid">
        <div className="card score-card">
          <div className="stat-label">KORUMA SKORU</div>
          <Ring value={d.sk}/>
          <p className="score-note">Sistem, atıl bakiyenizi koruyor ve kişisel enflasyon
            yükünüzü tespit ediyor.</p>
        </div>
        <div className="ozet-stats">
          <div className="card clickable" onClick={()=>setTab("enf")}>
            <Stat label="SİZİN ENFLASYONUNUZ" value={"%"+d.ke.oran.toFixed(1)}
              sub={`Resmî %${d.ke.resmi} · +${d.ke.fark.toFixed(1)} puan`} color={C.clay}/>
            <ChevronRight className="card-arrow" size={18}/>
          </div>
          <div className="card clickable" onClick={()=>setTab("yat")}>
            <Stat label="OTOMATİK KORUNAN" value={fmt(d.sim.kazanc)}
              sub="Atıl bırakmaya kıyasla, sıfır işlemle" color={C.teal}/>
            <ChevronRight className="card-arrow" size={18}/>
          </div>
          <div className="card clickable" onClick={()=>setTab("seg")}>
            <Stat label="HARCAMA SEGMENTİ" value={d.seg} color={C.slate}/>
            <ChevronRight className="card-arrow" size={18}/>
          </div>
          <div className="card clickable" onClick={()=>setTab("yat")}>
            <Stat label="TAHVİLDE YÖNETİLEN" value={fmt(d.sim.yatirilan)}
              sub="Enflasyona endeksli" color={C.amber}/>
            <ChevronRight className="card-arrow" size={18}/>
          </div>
        </div>
      </div>
      <div className="card insight-strip">
        <Sparkles size={18} color={C.amber}/>
        <div><b>{d.ins[0].baslik}.</b> {d.ins[0].metin}</div>
      </div>
    </div>
  );
}

function EnfTab({ ke }) {
  const bars = ke.katki.slice(0,8).map(k=>({ ad:k.ad.split(",")[0], katki:+k.katki.toFixed(2) }));
  return (
    <div className="page">
      <div className="page-head"><span className="eyebrow">KİŞİSEL ENFLASYON</span>
        <h1>Sizin gerçek oranınız</h1></div>
      <div className="three">
        <div className="card"><Stat label="RESMÎ · TÜİK" value={"%"+ke.resmi} sub="Tek oran" color={C.muted}/></div>
        <div className="card"><Stat label="SİZİN ORANINIZ" value={"%"+ke.oran.toFixed(1)} sub="Sepetinize göre" color={C.clay}/></div>
        <div className="card"><Stat label="FARK" value={"+"+ke.fark.toFixed(1)} sub="puan yüksek" color={C.amber}/></div>
      </div>
      <div className="card callout">
        <AlertTriangle size={20} color={C.clay}/>
        <div><b>Resmî orana göre yatırım yapsaydınız, paranız yine erirdi.</b> Gerçek
          enflasyon yükünüz resmî orandan <b style={{color:C.clay}}>{ke.fark.toFixed(1)} puan</b> yüksek.</div>
      </div>
      <div className="card">
        <div className="card-title">Enflasyonunuz nereden geliyor <span className="mono">π = Σ(wᵢ × πᵢ)</span></div>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={bars} layout="vertical" margin={{left:20,right:30}}>
            <XAxis type="number" stroke={C.muted} fontSize={12}/>
            <YAxis type="category" dataKey="ad" width={120} stroke={C.muted} fontSize={12}/>
            <Tooltip/>
            <Bar dataKey="katki" radius={[0,6,6,0]}>
              {bars.map((b,i)=><Cell key={i} fill={i<2?C.clay:C.teal}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function SegTab({ seg, radar }) {
  return (
    <div className="page">
      <div className="page-head"><span className="eyebrow">HARCAMA DNA'SI</span>
        <h1>Davranış segmentiniz</h1></div>
      <div className="card seg-pill-card">
        <span>Kümeleme sizi şu gruba yerleştirdi:</span>
        <div className="seg-pill">{seg}</div>
      </div>
      <div className="card">
        <div className="card-title">Sepetiniz, TÜİK ortalamasına karşı</div>
        <ResponsiveContainer width="100%" height={420}>
          <RadarChart data={radar} outerRadius={150}>
            <PolarGrid stroke={C.line}/>
            <PolarAngleAxis dataKey="kat" tick={{fontSize:11, fill:C.muted}}/>
            <PolarRadiusAxis tick={{fontSize:10, fill:C.muted}}/>
            <Radar name="TÜİK ort." dataKey="tuik" stroke={C.muted} fill={C.muted} fillOpacity={0.2}/>
            <Radar name="Siz" dataKey="siz" stroke={C.slate} fill={C.slate} fillOpacity={0.35}/>
            <Tooltip/>
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function LikTab({ lik, ufuk, setUfuk }) {
  return (
    <div className="page">
      <div className="page-head"><span className="eyebrow">LİKİDİTE TAHMİNİ</span>
        <h1>Nakitsiz kalmazsınız</h1></div>
      <div className="seg-controls">
        {[30,60,90].map(u=>(
          <button key={u} className={"chip"+(ufuk===u?" on":"")} onClick={()=>setUfuk(u)}>{u} gün</button>))}
      </div>
      <div className="three">
        <div className="card"><Stat label={ufuk+" GÜN HARCAMA"} value={fmt(lik.toplam)} color={C.ink}/></div>
        <div className="card"><Stat label="TEKRARLAYAN" value={fmt(lik.duzenli)} sub="Kira, taksit" color={C.muted}/></div>
        <div className="card"><Stat label="GÜVENLİ TAMPON" value={fmt(lik.tampon)} sub="1,5× ihtiyaç" color={C.amber}/></div>
      </div>
      <div className="card">
        <div className="card-title">Günlük nakit ihtiyacı tahmini</div>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={lik.seri}>
            <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C.slate} stopOpacity={0.35}/>
              <stop offset="100%" stopColor={C.slate} stopOpacity={0.02}/></linearGradient></defs>
            <XAxis dataKey="gun" stroke={C.muted} fontSize={12}/>
            <YAxis stroke={C.muted} fontSize={12}/><Tooltip/>
            <Area type="monotone" dataKey="harcama" stroke={C.slate} strokeWidth={2} fill="url(#g1)"/>
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="card callout teal">
        <Zap size={20} color={C.teal}/>
        <div><b>Model seçimi — savunulabilir mühendislik.</b> Tekrarlayan ödeme tespiti +
          haftanın gününe göre hareketli ortalama: anında çalışır, açıklanabilir. LSTM, veri
          ölçeklendiğinde devreye girer.</div>
      </div>
    </div>
  );
}

function YatTab({ sim, tahvil, setTahvil }) {
  return (
    <div className="page">
      <div className="page-head"><span className="eyebrow">OTOMATİK YATIRIM</span>
        <h1>Atıl para değer kazansın</h1></div>
      <div className="slider-row">
        <span>Enflasyona endeksli tahvil getirisi</span>
        <input type="range" min="20" max="55" value={tahvil} onChange={e=>setTahvil(+e.target.value)}/>
        <b>%{tahvil}</b>
      </div>
      <div className="three">
        <div className="card"><Stat label="ATIL NAKİT" value={fmt(sim.sonAtil)} sub="Getiri yok" color={C.muted}/></div>
        <div className="card"><Stat label="TL SHIELD İLE" value={fmt(sim.sonShield)} sub={"+"+fmt(sim.kazanc)} color={C.teal}/></div>
        <div className="card"><Stat label="YATIRILAN" value={fmt(sim.yatirilan)} sub="Otomatik" color={C.amber}/></div>
      </div>
      {sim.kazanc>0 && <div className="card win">
        <div className="stat-label">BU DÖNEMDE KAZANDIRDI</div>
        <div className="win-num">{fmt(sim.kazanc)}</div>
        <div className="stat-sub">Hiçbir işlem yapmadan, otomatik.</div></div>}
      <div className="card">
        <div className="card-title">Atıl nakit · TL Shield bakiye seyri</div>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={sim.seri}>
            <XAxis dataKey="tarih" stroke={C.muted} fontSize={11} tickFormatter={t=>t.slice(5)} minTickGap={40}/>
            <YAxis stroke={C.muted} fontSize={12}/><Tooltip/>
            <Line type="monotone" dataKey="atil" name="Atıl nakit" stroke={C.clay} strokeWidth={2} dot={false}/>
            <Line type="monotone" dataKey="shield" name="TL Shield" stroke={C.teal} strokeWidth={2.5} dot={false}/>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function InsTab({ ins, sk }) {
  const ic = { uyari:<AlertTriangle size={20} color={C.clay}/>, basari:<CheckCircle2 size={20} color={C.teal}/>,
    ipucu:<Lightbulb size={20} color={C.amber}/> };
  return (
    <div className="page">
      <div className="page-head"><span className="eyebrow">İÇGÖRÜLER</span>
        <h1>Size özel öneriler</h1></div>
      <div className="ins-list">
        {ins.map((x,i)=>(
          <div className="card ins-card" key={i}>
            <div className="ins-ic">{ic[x.tip]}</div>
            <div><h3>{x.baslik}</h3><p>{x.metin}</p></div>
          </div>))}
      </div>
    </div>
  );
}
