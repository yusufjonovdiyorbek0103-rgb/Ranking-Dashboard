# Reyting markazi

Reytinglar bo'limi uchun ichki platforma: xalqaro va milliy reytinglar, soddalashtirilgan metodologiyalar, o'rinlar tarixi, deadline kalendari va sertifikatlar kutubxonasi bitta joyda.

## Imkoniyatlar

- **Bosh sahifa:** eng yaqin deadline, yaqin deadlinelar ro'yxati, eng yuqori natijalar. Xalqaro va milliy reytinglar alohida bloklarda.
- **Xalqaro reytinglar:** har bir reyting uchun natijalar tarixi, metodologiya (vazn, oddiy tildagi izoh, manba, "qanday oshirish"), deadlinelar va sertifikatlar.
- **Milliy reyting:** yo'nalishlar va kriteriyalar bo'yicha ballar, 38 ta OTT ichidagi o'rin, "eng ko'p yo'qotilgan ball" bo'yicha saralash, yillar kesimi.
- **Kalendar:** oy ko'rinishi, ro'yxat, holatni bir bosishda o'zgartirish.
- **Sertifikatlar:** PDF yoki rasm yuklash (drag and drop), ko'rish va yuklab olish.
- **Qidiruv:** reyting, deadline, sertifikat, indikator va kriteriyalar bo'yicha.
- **Telegram eslatmalari:** deadlinedan 30, 14, 7, 3 va 1 kun oldin (ixtiyoriy).
- **Kirish:** hamma bir xil huquqqa ega. `APP_PASSWORD` o'rnatilsa, umumiy parol bilan kiriladi.

## Ishga tushirish

Node.js 20 yoki undan yangi kerak.

```bash
npm install
npm start
```

Brauzerda `http://localhost:3000` oching. Birinchi ishga tushishda baza boshlang'ich ma'lumotlar bilan to'ldiriladi.

Sozlamalar uchun `.env.example` ga qarang. Masalan:

```bash
APP_PASSWORD=maxfiy-parol PORT=8080 npm start
```

### Docker

```bash
docker build -t reyting-markazi .
docker run -d -p 3000:3000 -v reyting-data:/data -e APP_PASSWORD=maxfiy-parol reyting-markazi
```

## Ma'lumotlar

- Hammasi `DATA_DIR` papkasida saqlanadi (standart: `./data`): SQLite baza `platforma.db` va `uploads/` (sertifikat fayllari). Zaxira nusxa uchun shu papkani nusxalash kifoya.
- Boshlang'ich ma'lumotlar `seed.js` da. **Xalqaro reytinglardagi o'rinlar, deadlinelar va sertifikatlar namunaviy**, ularni platformaning o'zida tahrirlang yoki o'chiring. Milliy reyting raqamlari [rating.nqaae.uz](https://rating.nqaae.uz/intro/org/3?docYear=2026) dagi 2026 yil sahifasidan olingan.
- Bazani qaytadan boshlash: serverni to'xtating, `data/platforma.db*` fayllarini o'chiring va qayta ishga tushiring.

## Telegram eslatmalari

1. @BotFather orqali bot yarating va tokenni oling.
2. Botni bo'lim guruhiga qo'shing, guruh `chat_id` sini oling.
3. `TELEGRAM_BOT_TOKEN` va `TELEGRAM_CHAT_ID` ni o'rnating. Server har soatda tekshiradi, holati "Yuborildi" bo'lmagan deadlinelar uchun eslatma yuboradi.

## Tuzilishi

```
server.js      Express API, kirish, fayl yuklash
db.js          SQLite sxemasi
seed.js        Boshlang'ich ma'lumotlar
reminders.js   Telegram eslatmalari
public/        Frontend (index.html, app.css, app.js), build kerak emas
```
