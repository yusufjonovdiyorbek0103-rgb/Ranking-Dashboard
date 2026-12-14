// 2026-12-14: WURI va RUR qo'shildi. Manbalar: roundranking.com (bosh sahifa, metodologiya, TUIT profili), WURI rasmiy maktubi va HEC Montreal sahifasi (kategoriyalar).
// Brauzerda sayt ochiq turganda Store orqali ishga tushirilgan bir martalik skript. Mavjud ma'lumotlarga tegmaydi, faqat qo'shadi.
const cur = await Store.all();
if (cur.rankings.some(r => r.short === 'RUR' || r.short === 'WURI')) throw new Error('WURI/RUR allaqachon bor');
const rur = await Store.insert('rankings', { name: 'RUR World University Ranking', short: 'RUR', org: 'Round University Ranking', type: 'xalqaro', color: '#1e6fd9', period: "Har yili: ma'lumot 30-yanvargacha, natija may oxirida", status: 'Qatnashamiz', url: 'https://roundranking.com/universities/tashkent-university-of-information-technologies-named-after-muhammad-al-khwarizmi/',
  notes: "2026: dunyoda 736-o'rin (ball 48,909), O'zbekistonda 2-o'rin (35 ta OTM ichida). Teaching bo'yicha dunyoda 200-o'rin. Qatnashish bepul, ma'lumot RUR data portali orqali topshiriladi. 20 indikator, 4 yo'nalish: Teaching 40%, Research 40%, International Diversity 10%, Financial Sustainability 10%. Yo'nalish ichida indikatorlar teng vaznli." });
const wuri = await Store.insert('rankings', { name: 'WURI: World University Rankings for Innovation', short: 'WURI', org: 'Hanseatic League of Universities (HLU)', type: 'xalqaro', color: '#6a3fd1', period: 'Har yili: arizalar dekabrda, natija mayda (HLU konferensiyasi)', status: 'Qatnashamiz', url: 'https://www.wuri.world/how-to-participate',
  notes: "Innovatsion dasturlar (case) reytingi. OTM 3 o'q va 24 kategoriya bo'yicha o'z dasturlarini yuboradi: har bir case alohida .docx shablonda, hammasi bitta ZIP qilib Google Form orqali. Har kategoriyada eng yaxshi 10 tagacha dastur. Baholash: Innovativeness, Implementability, Impact; peer evaluation va expert judgment orqali Top 100 tuziladi." });

await Store.insert('results', { ranking_id: rur.id, year: 2026, rank_text: '736', score: 48.909, note: "O'zbekistonda 2-o'rin. Teaching 200, Research 1014, Intl. Diversity 1091, Fin. Sustainability 1008" });

// [name, weight, explain, our_score(2026), indicator rank]
const R = [
 ['Teaching: Academic staff per student', 8, "Professor-o'qituvchilar soni / talabalar soni.", 89.0, 145],
 ['Teaching: Academic staff per bachelor degree awarded', 8, "Professor-o'qituvchilar / berilgan bakalavr diplomlari.", 82.0, 237],
 ['Teaching: Doctoral degrees awarded per academic staff', 8, "Berilgan PhD/DSc darajalari / professor-o'qituvchilar.", 53.0, 618],
 ['Teaching: Doctoral degrees per bachelor degree awarded', 8, 'Doktorlik darajalari / bakalavr diplomlari.', 69.9, 396],
 ['Teaching: Online visibility', 8, "Google qidiruvidagi ko'rinish (2023 gacha: World teaching reputation).", 62.2, 496],
 ['Research: Citations per academic and research staff', 8, 'Iqtiboslar / ilmiy va pedagogik xodimlar.', 17.3, 1086],
 ['Research: Share of graduate degrees awarded', 8, 'Magistr va doktorlik darajalari ulushi.', 45.4, 718],
 ['Research: Normalized citation impact', 8, "Soha bo'yicha normallashtirilgan iqtibos ta'siri.", 30.8, 909],
 ['Research: Papers per academic and research staff', 8, 'Maqolalar / ilmiy va pedagogik xodimlar.', 15.9, 1104],
 ['Research: Social media visibility', 8, "Ijtimoiy tarmoqlardagi ko'rinish.", 42.9, 750],
 ['Intl. Diversity: Share of international academic staff', 2, "Xorijiy professor-o'qituvchilar ulushi.", 48.2, 680],
 ['Intl. Diversity: Share of international students', 2, 'Xorijiy talabalar ulushi.', 12.0, 1156],
 ['Intl. Diversity: Share of international co-authored papers', 2, 'Xorijiy hammualliflikdagi maqolalar ulushi.', 10.5, 1175],
 ['Intl. Diversity: New media impact', 2, "Yangi media (xalqaro) ta'siri.", 41.0, 775],
 ['Intl. Diversity: International level', 2, 'Xalqarolashuv darajasi (umumlashgan).', 27.9, 1091],
 ['Fin. Sustainability: Institutional income per academic staff', 2, "Umumiy daromad / professor-o'qituvchilar.", 22.8, 1015],
 ['Fin. Sustainability: Institutional income per student', 2, 'Umumiy daromad / talabalar.', 36.2, 838],
 ['Fin. Sustainability: Research income per academic and research staff', 2, 'Ilmiy daromad / ilmiy va pedagogik xodimlar.', 25.0, 985],
 ['Fin. Sustainability: Research income per institutional income', 2, 'Ilmiy daromadning umumiy daromaddagi ulushi.', 31.3, 902],
 ['Fin. Sustainability: Financial sustainability level', 2, 'Moliyaviy barqarorlik darajasi (umumlashgan).', 28.8, 1008],
];
let i = 0;
for (const [name, weight, explain, s, rk] of R) await Store.insert('indicators', { ranking_id: rur.id, name, weight, explain, source: 'RUR data portali + bibliometriya', tip: `2026: shu indikator bo'yicha dunyoda ${rk}-o'rin.`, sort: i++, our_score: s, our_max: 100 });

const W = [
 ['Baholash: Innovativeness', 0, "Dastur mazmuni yoki jarayonining yangiligi.", 'Case (.docx)', "Nima yangi ekanini aniq yozing, oldin-keyin taqqoslang."],
 ['Baholash: Implementability', 0, "Joriy etish xarajati va foydasi, boshqalar takrorlay oladimi.", 'Case (.docx)', 'Byudjet, resurs va bosqichlarni raqam bilan bering.'],
 ['Baholash: Impact', 0, "Ta'sir doirasi: talabalar, sanoat, jamiyat.", 'Case (.docx)', "Natijani raqamlar bilan ko'rsating (qamrov, daromad, startaplar)."],
 ["A o'qi: For Whom to Innovate? (8 kategoriya)", 0, "Student Support and Engagement; Student Mobility and Openness; Industrial Application; Entrepreneurial Spirit; Crisis Management; Ethics and Integrity; Technological Development and Application; SDG-Based Responses to Global Challenges.", 'Case (.docx)', null],
 ["B o'qi: How to Innovate? (8 kategoriya)", 0, "Visionary Leadership; Empowerment-Based Management; ESG Trends; Culture/Values; Funding for Sustainability; Infrastructure/Technology; Cost-Effectiveness Management; University Brand and Reputation.", 'Case (.docx)', null],
 ["C o'qi: What to Innovate? (8 kategoriya)", 0, "Representative Research Project; Interdisciplinary, Convergent and Integrated Research; Curricular Innovation for Future-Readiness; AI-based Teaching and Learning Transformation; Social Impact through Knowledge Transfer; Inclusive Social Innovation for the Undeserved; University-Based Entrepreneurial Projects; Financial Impact-Driven Tech Transfer.", 'Case (.docx)', "IT universitet uchun eng mos: AI-based Teaching, Tech Transfer, Entrepreneurial Projects."],
];
i = 0;
for (const [name, weight, explain, source, tip] of W) await Store.insert('indicators', { ranking_id: wuri.id, name, weight, explain, source, tip, sort: i++, our_score: null, our_max: null });

const EV = [
 [wuri.id, '2026-12-18', "WURI 2027: case'larni topshirish deadline", 'Data submission', 'Jarayonda', "Har bir case alohida .docx (shablon bo'yicha), hammasi bitta ZIP, Google Form orqali. Qayta yuklansa oxirgisi baholanadi."],
 [wuri.id, '2027-02-15', 'WURI 2027: 1-bosqich peer evaluation (taxminiy)', 'Event', 'Boshlanmagan', "2026 siklida 15-fevral edi"],
 [wuri.id, '2027-03-15', 'WURI 2027: 2-bosqich expert judgment (taxminiy)', 'Event', 'Boshlanmagan', "2026 siklida 15-mart edi"],
 [wuri.id, '2027-05-05', "WURI 2027 natijalari: HLU konferensiyasi, Qohira (5–7 may)", 'Natija', 'Kutilmoqda', 'Badr University in Cairo'],
 [rur.id, '2027-01-30', "RUR 2027: ma'lumot topshirish deadline", 'Data submission', 'Jarayonda', "RUR data portali orqali. Qatnashish bepul."],
 [rur.id, '2027-05-30', "RUR 2027 natijalari e'lon qilinadi", 'Natija', 'Kutilmoqda', 'roundranking.com'],
];
for (const [ranking_id, date, title, kind, status, note] of EV) await Store.insert('events', { ranking_id, date, title, kind, status, note });
const a = await Store.all(); return Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v.length]));
