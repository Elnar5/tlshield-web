# TL Shield — Web (React)

Profesyonel landing + dashboard. Gerçek TÜİK 2025 verisi, tarayıcıda çalışan motor.

## Yerelde çalıştır
```bash
npm install
npm run dev
```
Tarayıcıda açılır (http://localhost:5173).

## Derle (deploy için)
```bash
npm run build      # dist/ klasörü üretir
npm run preview    # derlenmiş hali test et
```

## Deploy (önerilen: Vercel — React için Streamlit'ten iyi)
1. github.com/Elnar5 altında yeni repo: `tlshield-web`
2. Kodu push et (aşağıdaki komutlar)
3. vercel.com → GitHub ile giriş → repo'yu import et → otomatik algılar (Vite) → Deploy
   - Build command: `npm run build`
   - Output directory: `dist`

Alternatif: Netlify (netlify.com) aynı şekilde, veya `dist/` klasörünü sürükle-bırak.

## Push komutları
```bash
git init && git add . && git commit -m "TL Shield web"
git branch -M main
git remote add origin https://github.com/Elnar5/tlshield-web.git
git push -u origin main
```

## Özellikler
- Landing/hero: canlı kişisel enflasyon kartı
- Onboarding: 4 profil seçimi
- Dashboard: Özet (koruma skoru), Kişisel enflasyon, Harcama DNA'sı (radar),
  Likidite tahmini, Otomatik yatırım simülasyonu, AI içgörüleri
- Mobil uyumlu

## Veri şeffaflığı
Enflasyon verisi GERÇEK (TÜİK 2025). Kişisel işlemler sentetik (gerçek TÜİK
ağırlıklarıyla üretilir). Gerçek üründe açık-bankacılık API'si kullanılır.
