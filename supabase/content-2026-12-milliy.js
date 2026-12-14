// 2026-12-14: NQAAE dashboard eksporti (dashboard-2026.pdf, 14.12.2026) asosida milliy reyting tafsilotlari.
// Guruhlar to'g'rilandi (yig'indilar NQAAE guruh ballariga mos kelishi uchun), har kriteriyaga xom raqamlar qo'shildi, "Asosiy raqamlar" kiritildi.
// Brauzerda sayt ochiq turganda Store orqali ishga tushiriladi.
const a = await Store.all();
const K = a.national_criteria.filter(k => k.year === 2026);
const by = n => { const k = K.find(x => x.name === n); if (!k) throw new Error('Topilmadi: ' + n); return k; };
const U = [
 ['Ilmiy salohiyat', {}, "Jami 613 professor-o'qituvchi, ilmiy salohiyat 44%. Akademik 0, PhD/dotsent 210, DSc/professor 60, ilmiy darajasiz 343. Vazn 9%. Manba: OAK, FA, my.mehnat.uz (23.09.2026 holatiga)."],
 ['Xorijda olingan ilmiy daraja ulushi', {}, "TOP-100 OTMlarda: 1, TOP-300 magistratura: 3, TOP-300: 0, TOP-500: 2, TOP-1000: 0. Vazn 3%."],
 ["PhD/DSc o'qituvchilar o'rtacha yoshi", {}, "O'rtacha yosh 47,4; PhD/DSc egalari 263 nafar. Yosh bo'yicha: 30 gacha 1,5%, 31–40 38,8%, 41–50 28,1%, 51–60 11,8%, 60 dan yuqori 19,8%. Vazn 2%."],
 ["Xorijiy o'qituvchilar ulushi", {}, "Ulush 2,3%: rivojlangan davlatlar fuqarolari 6, boshqa davlatlar fuqarolari 8. Vazn 1%. Manba: Hemis."],
 ['Professor/talaba nisbati', {}, "Nisbat 1 : 23,5. Talabalar 14 401 (bakalavr 14 076, magistr 325, doktorantura 0). Vazn 6%."],
 ['Doktorantura samaradorligi', { group_name: 'Ilmiy faoliyat' }, "2025-yilda PhD va DSc himoya qilganlar: 37. Vazn 2–3%. Manba: OAK, my.mehnat.uz."],
 ['Scopus maqolalari', {}, "450 ta (2025): Top 1% 3, Top 10% 27, Q1 53, Q2 52, Q3 34, Q4 166. Vazn 2–5%."],
 ['Iqtiboslar', {}, "Scopus iqtiboslari: 1 080 ta. Vazn 1–4%."],
 ['Patentlar ulushi', {}, "Patentlar 3, litsenziya shartnomalari 0. Vazn 1–2%. Manba: im.adliya.uz."],
 ['Xirsh indeksi', {}, "O'rtacha h-indeks 1,36; eng katta h = 31. Vazn 1–3%."],
 ['Scopus patentlar', {}, "Scopusda qayd etilgan patentlar: 1 (6,7%). Vazn 2%."],
 ["Jalb etilgan mablag'lar", {}, "Jami 149 442,0 mln so'm: xorijiy 138 228,3; davlat loyihalari 6 787,7; xo'jalik shartnomalari 4 426,0. Vazn 4–6%."],
 ['Xorijiy talabalar ulushi', {}, "Jami 101: Markaziy Osiyo 57 (56,4%), rivojlangan davlatlar 24 (23,8%), boshqa davlatlar 20 (19,8%). Vazn 2–3%."],
 ["Qo'shma dasturlar talabalari", {}, "Jami 102 talaba, hammasi TOP-1000 dan tashqari hamkorlar bilan (TOP-100/300/500/1000: 0). Vazn 1–2%."],
 ['Talabalar mobilligi', {}, "Jami 9: TOP-500 almashinuv 1, boshqa 8, TOP-100 va TOP-300: 0. Vazn 2–3%."],
 ["O'qituvchilar mobilligi", {}, "Jami 90: chiquvchi 86 (95,6%), kiruvchi 4 (4,4%). Vazn 2%."],
 ['Xalqaro reputatsiya', {}, "Jami 93 ovoz, 25 davlatdan (15.10.2026 holatiga). Vazn 3–5%."],
 ["Talabalar uchun sharoit (so'rovnoma)", { group_name: 'Akademik faoliyat' }, "Talabalar ishtiroki 98: 5% chegarasi ta'minlanmadi, toifadagi eng kichik ball berildi. Vazn 3%."],
 ["Talabalar qoniqishi (so'rovnoma)", { group_name: 'Akademik faoliyat' }, "Talabalar ishtiroki yetarli emas (98), shuning uchun eng kichik ball. Vazn 3%."],
 ["O'qituvchilar sharoiti (so'rovnoma)", { group_name: 'Akademik faoliyat' }, "Ijobiy javoblar 89,6%. Ishtirok 293, 5% chegarasi ta'minlandi. Vazn 3%."],
 ['Ish beruvchilar fikri', { group_name: 'Bitiruvchilar sifati' }, "Ijobiy javoblar 78,8% (22 ish beruvchi). Asosiy muammo: moslashuvchanlik 18,2%; asosiy taklif: ko'proq amaliy ko'nikma 47,6%. Vazn 5%."],
 ['Raqamlashtirish', { group_name: 'Bitiruvchilar sifati' }, "Ta'lim va boshqaruvni raqamlashtirish: ijobiy javoblar 86,7%. Vazn 5%."],
 ['Bitiruvchi sifat indeksi', { name: 'Bitiruvchi sifat indeksi (BSI)', score: 17.07, max: 20 }, "Guruh jami 25,77 / 30 dan ish beruvchilar (4,2) va raqamlashtirish (4,5) ajratildi; qolgani 17,07 / 20 (hisoblangan). Bitiruvchilar 1 835; bandlik 83,3% (respublika 83,0%); o'rtacha ish haqi 9,4 mln (resp. 4,9 mln); ishga joylashish 4 oy 0 kun (resp. 2 oy 27 kun); barqarorlik 52,0% (resp. 42,9%). Sohalar indeksi: biznes 72,1; AKT 64,5; muhandislik 53,9; jurnalistika 50,1."],
];
for (const [n, ch, detail] of U) { const k = by(n); await Store.update('national_criteria', k.id, { ...k, ...ch, detail }); }
const F = [
 ['Talabalar', '14 401', 'bakalavr 14 076, magistr 325'],
 ["Professor-o'qituvchilar", '613', 'ilmiy salohiyat 44%'],
 ['Professor/talaba nisbati', '1 : 23,5', "29-o'rin / 38"],
 ['Scopus maqolalari', '450', 'Q1 53, Top 10% 27'],
 ['Scopus iqtiboslari', '1 080', "3-o'rin / 38"],
 ["Jalb etilgan mablag'", "149 442 mln so'm", "xorijiy 138 228 mln"],
 ['Xorijiy talabalar', '101', 'Markaziy Osiyodan 57'],
 ['Akademik mobillik', '9 / 90', "talaba / o'qituvchi"],
 ['Reputatsiya ovozlari', '93', '25 davlatdan'],
 ['Bitiruvchilar', '1 835', '01.07.2025 – 30.06.2026'],
 ['Bitiruvchilar bandligi', '83,3%', 'respublika 83,0%'],
 ["O'rtacha ish haqi", "9,4 mln so'm", 'respublika 4,9 mln'],
];
if (!(a.national_facts || []).some(f => f.year === 2026)) { let i = 0; for (const [label, value, note] of F) await Store.insert('national_facts', { year: 2026, label, value, note, sort: i++ }); }
const b = await Store.all(); return { criteria: b.national_criteria.length, facts: b.national_facts.length };
