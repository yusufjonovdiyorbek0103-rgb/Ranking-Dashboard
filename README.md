# Reyting markazi

Reytinglar bo'limi uchun ichki platforma: xalqaro va milliy reytinglar, soddalashtirilgan metodologiyalar, o'rinlar tarixi, deadline kalendari va sertifikatlar kutubxonasi bitta joyda.

**Havola:** https://yusufjonovdiyorbek0103-rgb.github.io/Ranking-Dashboard/

## Imkoniyatlar

- **Bosh sahifa:** eng yaqin deadline, yaqin deadlinelar, eng yuqori natijalar. Xalqaro va milliy reytinglar alohida bo'limlarda.
- **Xalqaro reytinglar:** natijalar tarixi, metodologiya (vazn, oddiy tildagi izoh, manba, "qanday oshirish"), deadlinelar, sertifikatlar.
- **Milliy reyting:** yo'nalish va kriteriyalar bo'yicha ballar, 38 ta OTT ichidagi o'rin, "eng ko'p yo'qotilgan ball" bo'yicha saralash, yillar kesimi.
- **Kalendar**, **sertifikatlar kutubxonasi** (yuklash, ko'rish, yuklab olish), **qidiruv**.
- Hamma foydalanuvchi bir xil huquqqa ega.

## Qanday ishlaydi

- Sayt GitHub Pages'da turadi (`docs/` papka), server kerak emas.
- Ma'lumotlar va sertifikat fayllari **Supabase**'da ("Ranking Dashboard" loyihasi, `docs/config.js`).
- Kirish yo'q: havolani bilgan har kim ko'radi va tahrirlaydi. Havolani faqat bo'lim va rahbarlar bilan ulashing.
- `config.js` bo'sh bo'lsa, platforma **lokal rejimda** ishlaydi: ma'lumot faqat shu brauzerda saqlanadi.

## Fayllar

```
docs/index.html, app.css, app.js   Interfeys
docs/store.js                      Ma'lumotlar qatlami (Supabase yoki lokal)
docs/seed.js                       Boshlang'ich ma'lumotlar
docs/config.js                     Supabase manzili va ochiq kalit
supabase/schema.sql                Jadvallar, RLS, storage
supabase/seed.sql                  Boshlang'ich ma'lumotlar (SQL)
```

Xalqaro o'rinlar, deadlinelar va sertifikatlar namunaviy, ularni platformada o'zgartiring. Milliy reyting raqamlari [rating.nqaae.uz](https://rating.nqaae.uz/intro/org/3?docYear=2026) dagi 2026 yil sahifasidan.
