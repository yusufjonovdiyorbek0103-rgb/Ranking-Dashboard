// Boshlang'ich ma'lumotlar (lokal rejim va Supabase seed uchun).
// Xalqaro reytinglardagi o'rinlar, deadlinelar va sertifikatlar NAMUNAVIY: o'zingiznikiga almashtiring.
// Milliy reyting raqamlari rating.nqaae.uz/intro/org/3?docYear=2026 sahifasidan olingan.
window.RP_SEED = () => {
const R = [
  { name: 'QS World University Rankings', short: 'QS', org: 'Quacquarelli Symonds', type: 'xalqaro', color: '#111111', period: 'Har yili, natija iyunda', owner: 'D. Yusufjonov', url: 'https://www.topuniversities.com',
    results: [[2023, '1201-1400'], [2024, '1001-1200'], [2025, '951-1000'], [2026, '901-950']],
    m: [['Akademik reputatsiya', 30, 'Dunyo olimlari so\'rovnomasida universitetimizni nechta olim "kuchli" deb belgilagani.', 'QS global so\'rovnomasi', 'Hamkor xorijiy olimlar ro\'yxatini (Academic contacts) har yili yangilab topshirish.'],
      ['Ish beruvchilar reputatsiyasi', 15, 'Ish beruvchilar bitiruvchilarimizni qanchalik yaxshi deb bilishi.', 'QS ish beruvchilar so\'rovnomasi', 'Hamkor kompaniyalar kontaktlarini (Employer contacts) to\'liq topshirish.'],
      ['Professor/talaba nisbati', 10, 'Bitta o\'qituvchiga nechta talaba to\'g\'ri kelishi. Kam bo\'lsa yaxshi.', 'Bizning ma\'lumot (data submission)', 'Faqat to\'liq stavkadagi (FTE) o\'qituvchilarni to\'g\'ri hisoblash.'],
      ['Har bir o\'qituvchiga iqtiboslar', 20, 'Oxirgi 5 yildagi maqolalarga iqtiboslar soni o\'qituvchilar soniga bo\'lingan.', 'Scopus', 'Affiliatsiyani Scopusda bitta profilga birlashtirish.'],
      ['Xorijiy o\'qituvchilar ulushi', 5, 'Xorijlik o\'qituvchilar foizi.', 'Bizning ma\'lumot', 'Shtatdagi xorijiy xodimlarni ko\'rsatish.'],
      ['Xorijiy talabalar ulushi', 5, 'Xorijlik talabalar foizi.', 'Bizning ma\'lumot', 'Qo\'shma dasturlar talabalarini to\'g\'ri toifalash.'],
      ['Xalqaro ilmiy tarmoq', 5, 'Nechta xorijiy institutlar bilan doimiy hammualliflik qilamiz.', 'Scopus', 'Hammualliflikdagi maqolalarni ko\'paytirish.'],
      ['Bitiruvchilar bandligi', 5, 'Bitiruvchilarning ishga joylashishi va mashhur bitiruvchilar.', 'Bizning ma\'lumot + QS', 'Bandlik statistikasini tasdiqlovchi hujjat bilan topshirish.'],
      ['Barqarorlik', 5, 'Ekologik va ijtimoiy mas\'uliyat bo\'yicha faoliyat.', 'QS + ochiq manbalar', 'Barqarorlik hisobotini saytda e\'lon qilish.']] },
  { name: 'QS Asia University Rankings', short: 'QSA', org: 'Quacquarelli Symonds', type: 'xalqaro', color: '#0f8a5c', period: 'Har yili, natija noyabrda', owner: 'D. Yusufjonov', url: 'https://www.topuniversities.com',
    results: [[2023, '401-450'], [2024, '351-400'], [2025, '301-350'], [2026, '285']],
    m: [['Akademik reputatsiya', 30, 'Osiyo bo\'yicha olimlar so\'rovnomasi.', 'QS so\'rovnomasi', 'Hamkor olimlar ro\'yxatini kengaytirish.'], ['Ish beruvchilar reputatsiyasi', 20, 'Ish beruvchilar fikri.', 'QS so\'rovnomasi', 'Ish beruvchilar kontaktlarini topshirish.'], ['Professor/talaba nisbati', 10, 'Bitta o\'qituvchiga talabalar soni.', 'Bizning ma\'lumot', 'FTE hisobini to\'g\'ri yuritish.'], ['Xalqaro ilmiy tarmoq', 10, 'Xorijiy hammualliflik.', 'Scopus', 'Qo\'shma maqolalar.'], ['Maqolaga iqtiboslar', 10, 'Bitta maqolaga o\'rtacha iqtibos.', 'Scopus', 'Sifatli jurnallarda chop etish.'], ['O\'qituvchiga maqolalar', 5, 'Bitta o\'qituvchiga maqolalar soni.', 'Scopus', 'Scopus affiliatsiyasini tozalash.'], ['PhD darajali xodimlar', 5, 'Ilmiy darajali o\'qituvchilar ulushi.', 'Bizning ma\'lumot', 'Hujjatlar bilan tasdiqlash.'], ['Xorijiy o\'qituvchilar', 2.5, 'Xorijlik o\'qituvchilar foizi.', 'Bizning ma\'lumot', 'Shtatdagi xorijiy xodimlar.'], ['Xorijiy talabalar', 2.5, 'Xorijlik talabalar foizi.', 'Bizning ma\'lumot', 'To\'g\'ri toifalash.'], ['Kiruvchi almashinuv', 2.5, 'Bizga kelgan almashinuv talabalari.', 'Bizning ma\'lumot', 'Hujjatlarni yig\'ib borish.'], ['Chiquvchi almashinuv', 2.5, 'Chet elga ketgan talabalarimiz.', 'Bizning ma\'lumot', 'Hujjatlarni yig\'ib borish.']] },
  { name: 'THE World University Rankings', short: 'THE', org: 'Times Higher Education', type: 'xalqaro', color: '#e0385a', period: 'Har yili, natija oktabrda', owner: 'M. Karimova', url: 'https://www.timeshighereducation.com',
    results: [[2025, '1501+'], [2026, '1201-1500']],
    m: [['O\'qitish', 29.5, 'Reputatsiya, o\'qituvchi/talaba nisbati, doktorantlar va daromad.', 'So\'rovnoma + bizning ma\'lumot', 'Doktorantura ma\'lumotlarini to\'liq topshirish.'], ['Ilmiy muhit', 29, 'Ilmiy reputatsiya, ilmiy daromad va unumdorlik.', 'So\'rovnoma + bizning ma\'lumot', 'Ilmiy grantlar summasini to\'g\'ri ko\'rsatish.'], ['Ilmiy sifat', 30, 'Iqtiboslar ta\'siri, kuchli va ta\'sirchan maqolalar.', 'Scopus', 'Top jurnallardagi maqolalarni ko\'paytirish.'], ['Sanoat', 4, 'Sanoatdan daromad va patentlar.', 'Bizning ma\'lumot', 'Xo\'jalik shartnomalarini kiritish.'], ['Xalqaro ko\'rinish', 7.5, 'Xorijiy talaba, xodim va hammualliflik.', 'Bizning ma\'lumot + Scopus', 'Xalqaro hammualliflik.']] },
  { name: 'UI GreenMetric', short: 'GM', org: 'Universitas Indonesia', type: 'xalqaro', color: '#2ee59d', period: 'Har yili, natija dekabrda', owner: 'S. Aliyev', url: 'https://greenmetric.ui.ac.id',
    results: [[2023, '612'], [2024, '540'], [2025, '478'], [2026, '431']],
    m: [['Hudud va infratuzilma', 15, 'Yashil hudud ulushi, binolar maydoni.', 'Bizning ma\'lumot', 'Yashil maydon xaritasini yangilash.'], ['Energiya va iqlim', 21, 'Energiya tejash, quyosh panellari.', 'Bizning ma\'lumot', 'Energiya hisobini rasmiylashtirish.'], ['Chiqindilar', 18, 'Qayta ishlash dasturlari.', 'Bizning ma\'lumot', 'Dalil fotosuratlarini yig\'ish.'], ['Suv', 10, 'Suvni tejash va qayta ishlatish.', 'Bizning ma\'lumot', 'Hisoblagich ma\'lumotlari.'], ['Transport', 18, 'Ekologik transport, piyodalar yo\'laklari.', 'Bizning ma\'lumot', 'Transport siyosatini hujjatlash.'], ['Ta\'lim va tadqiqot', 18, 'Barqarorlik fanlari va tadqiqotlari.', 'Bizning ma\'lumot', 'Kurslar ro\'yxatini to\'liq berish.']] },
  { name: 'Webometrics', short: 'WEB', org: 'CSIC (Ispaniya)', type: 'xalqaro', color: '#c27c00', period: 'Yiliga 2 marta (yanvar, iyul)', status: 'Avtomatik', owner: 'S. Aliyev', url: 'https://www.webometrics.info',
    results: [[2023, '4120'], [2024, '3890'], [2025, '3512'], [2026, '3301']],
    m: [['Ko\'rinish (Visibility)', 50, 'Saytimizga tashqi havolalar soni.', 'Ahrefs/Majestic', 'Hamkorlar saytlaridan havolalar olish.'], ['Ochiqlik (Transparency)', 10, 'Google Scholarda eng ko\'p iqtibos olgan olimlar.', 'Google Scholar', 'Olimlarning Scholar profillarini ochish.'], ['A\'lochilik (Excellence)', 40, 'Eng ko\'p iqtibos olgan 10% maqolalar.', 'SCImago', 'Sifatli maqolalarni ko\'paytirish.']] },
  { name: 'Milliy reyting (NQAAE)', short: 'UZ', org: 'Ta\'lim sifatini ta\'minlash milliy agentligi', type: 'milliy', color: '#111111', period: 'Har yili', owner: 'D. Yusufjonov', url: 'https://rating.nqaae.uz/intro/org/3?docYear=2026',
    results: [[2026, '53,7 ball', 53.7, '1-daraja, Amaliy toifa']],
    m: [['Akademik faoliyat', 30, 'Ilmiy salohiyat, professor/talaba nisbati, xorijiy darajalar.', 'OAK, my.mehnat.uz, BMBA', 'Professor/talaba nisbatini yaxshilash.'], ['Ilmiy faoliyat', 25, 'Scopus maqolalari, iqtiboslar, h-indeks, patentlar, mablag\'lar.', 'Scopus, im.adliya.uz', 'Scopus maqolalari eng katta zaxira.'], ['Xalqaro faoliyat', 15, 'Xorijiy talabalar, mobillik, reputatsiya, so\'rovnomalar.', 'my.mehnat.uz, so\'rovnoma', 'Talabalar so\'rovnomasida 5% ishtirokni ta\'minlash.'], ['Bitiruvchilar sifati', 30, 'Bitiruvchi sifat indeksi: bandlik, ish haqi, barqarorlik.', 'BSI platformasi', 'Bandlik ma\'lumotlarini o\'z vaqtida yangilash.']] },
];

const E = [
  ['GM', '2026-12-18', 'GreenMetric 2026 natijalari e\'loni', 'Natija', 'Kutilmoqda'],
  ['UZ', '2026-12-22', 'Milliy reyting: 4-chorak ma\'lumotlarini kiritish', 'Data submission', 'Jarayonda'],
  ['QS', '2027-01-09', 'QS: Academic va Employer kontaktlarini topshirish', 'Data submission', 'Jarayonda'],
  ['THE', '2027-01-20', 'THE: data portal ochiladi', 'Event', 'Boshlanmagan'],
  ['QS', '2027-02-06', 'QS Hub: institutsional ma\'lumotlar deadline', 'Data submission', 'Boshlanmagan'],
  ['WEB', '2027-02-14', 'Webometrics yanvar nashri', 'Natija', 'Kutilmoqda'],
  ['THE', '2027-03-13', 'THE: data submission yakuni', 'Data submission', 'Boshlanmagan'],
  ['QSA', '2027-04-10', 'QS Asia: ma\'lumotlarni tasdiqlash', 'Data submission', 'Boshlanmagan'],
  ['QS', '2027-06-17', 'QS World 2028 natijalari', 'Natija', 'Kutilmoqda'],
];

const C = [['QSA', 2026, 'QS Asia 2026: 285-o\'rin'], ['QS', 2026, 'QS World 2026: 901-950'], ['GM', 2025, 'GreenMetric 2025: 478-o\'rin'], ['THE', 2026, 'THE WUR 2026: 1201-1500'], ['UZ', 2026, 'Milliy reyting 2026: 1-daraja']];

const NG = [['Akademik faoliyat', 16.86, 30, 29], ['Ilmiy faoliyat', 5.68, 25, 4], ['Xalqaro faoliyat', 5.37, 15, 3], ['Bitiruvchilar sifati', 25.77, 30, 6]];
const NC = [
  ['Akademik faoliyat', 'Ilmiy salohiyat', 5.05, 9, 19], ['Akademik faoliyat', 'Xorijda olingan ilmiy daraja ulushi', 0.03, 3, 7], ['Akademik faoliyat', 'PhD/DSc o\'qituvchilar o\'rtacha yoshi', 1.52, 2, 20], ['Akademik faoliyat', 'Xorijiy o\'qituvchilar ulushi', 0.08, 1, 8], ['Akademik faoliyat', 'Professor/talaba nisbati', 2.46, 6, 29], ['Akademik faoliyat', 'Doktorantura samaradorligi', 1.66, 3, 15],
  ['Ilmiy faoliyat', 'Scopus maqolalari', 0.2, 5, 4], ['Ilmiy faoliyat', 'Iqtiboslar', 0.15, 4, 3], ['Ilmiy faoliyat', 'Patentlar ulushi', 0.17, 2, 21], ['Ilmiy faoliyat', 'Xirsh indeksi', 0.78, 3, 4], ['Ilmiy faoliyat', 'Scopus patentlar', 1.33, 2, 2], ['Ilmiy faoliyat', 'Jalb etilgan mablag\'lar', 1.39, 6, 4],
  ['Xalqaro faoliyat', 'Xorijiy talabalar ulushi', 0.5, 3, 7], ['Xalqaro faoliyat', 'Qo\'shma dasturlar talabalari', 0.03, 2, 13], ['Xalqaro faoliyat', 'Talabalar mobilligi', 0.04, 3, 17], ['Xalqaro faoliyat', 'O\'qituvchilar mobilligi', 1.32, 2, 9], ['Xalqaro faoliyat', 'Xalqaro reputatsiya', 3.48, 5, 2],
  ['Xalqaro faoliyat', 'Talabalar uchun sharoit (so\'rovnoma)', 2.45, 3, 35], ['Xalqaro faoliyat', 'Talabalar qoniqishi (so\'rovnoma)', 2.49, 3, 34], ['Xalqaro faoliyat', 'O\'qituvchilar sharoiti (so\'rovnoma)', 2.77, 3, 26], ['Xalqaro faoliyat', 'Ish beruvchilar fikri', 4.2, 5, 30], ['Xalqaro faoliyat', 'Raqamlashtirish', 4.5, 5, 28],
  ['Bitiruvchilar sifati', 'Bitiruvchi sifat indeksi', 25.77, 30, 6],
];


  const T = { rankings: [], results: [], indicators: [], events: [], certificates: [], national_groups: [], national_criteria: [], national_facts: [] };
  const seq = {}; const add = (t, row) => { seq[t] = (seq[t] || 0) + 1; const x = { id: seq[t], ...row }; T[t].push(x); return x; };
  const ids = {};
  for (const r of R) {
    const x = add('rankings', { name: r.name, short: r.short, org: r.org, type: r.type, color: r.color, period: r.period, status: r.status || 'Qatnashamiz', owner: r.owner, url: r.url, notes: null });
    ids[r.short] = x.id;
    for (const [y, t, s, n] of r.results) add('results', { ranking_id: x.id, year: y, rank_text: t, score: s ?? null, note: n ?? null });
    r.m.forEach((m, i) => add('indicators', { ranking_id: x.id, name: m[0], weight: m[1], explain: m[2], source: m[3], tip: m[4], sort: i }));
  }
  for (const [s, d, t, k, st] of E) add('events', { ranking_id: ids[s], date: d, title: t, kind: k, status: st, note: null });
  for (const [s, y, t] of C) add('certificates', { ranking_id: ids[s], year: y, title: t, filename: null, stored: null, size: null, mime: null });
  NG.forEach(([n, s, m, p], i) => add('national_groups', { year: 2026, name: n, score: s, max: m, place: p, total: 38, sort: i }));
  NC.forEach(([g, n, s, m, p], i) => add('national_criteria', { year: 2026, group_name: g, name: n, score: s, max: m, place: p, total: 38, sort: i }));
  return { tables: T, seq };
};
