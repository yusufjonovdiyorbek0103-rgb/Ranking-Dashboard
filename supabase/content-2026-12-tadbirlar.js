// 2026-12-14: 2027-yilgi tadbirlar (konferensiya va summitlar), kind = 'Tadbir'.
// Manbalar: timeshighereducation.com/events/upcoming va timeshighered-events.com sahifalari, gsdcongress.com/2027, qs.com/conference sahifalari, WURI maktubi (10.10.2025).
const a = await Store.all();
const id = s => a.rankings.find(r => r.short === s)?.id ?? null;
const T = [
 ['THEA', '2027-04-20', 'THE Asia Universities Summit 2027 (20–22 aprel)', "Bengaluru, Hindiston · Manipal Academy of Higher Education (MAHE)\nhttps://www.timeshighered-events.com/asia-universities-summit-2027"],
 ['THE', '2027-05-11', 'THE Europe Universities Summit 2027 (11–13 may)', "Madrid, Ispaniya\nhttps://www.timeshighered-events.com/europe-universities-summit-2027"],
 ['IMP', '2027-06-21', 'THE Global Sustainable Development Congress 2027 (21–23 iyun)', "Makao · The Venetian Macao. 24-iyun: faqat taklif bilan hamkorlar tashrifi (Greater Bay Area). THE Impact / Sustainability Impact Ratings bo'yicha asosiy tadbir.\nhttps://www.gsdcongress.com/2027"],
 ['THEC', '2027-09-15', 'THE Eurasia Universities Summit 2027 (sentabr, aniq sana e\'lon qilinmagan)', "Almati, Qozog'iston. Markaziy Osiyo va Kavkaz OTMlari uchun eng yaqin THE tadbiri.\nhttps://www.timeshighered-events.com/eurasia-universities-summit-2027"],
 ['THE', '2027-10-05', 'THE World Academic Summit 2027 (5–7 oktabr)', "Stokgolm, Shvetsiya · KTH Royal Institute of Technology. Odatda shu yerda THE WUR natijalari e'lon qilinadi.\nhttps://www.timeshighered-events.com/world-academic-summit-2027"],
 ['THE', '2027-10-26', 'THE Arab Universities Summit 2027 (26–28 oktabr)', "Abu-Dabi, BAA\nhttps://www.timeshighered-events.com/arab-universities-summit-2027"],
 ['THE', '2027-11-16', 'THE Innovation & Impact Summit 2027 (16–18 noyabr)', "Ningbo, Xitoy · Eastern Institute of Technology\nhttps://www.timeshighered-events.com/innovation-impact-summit-2027"],
 ['THE', '2027-12-02', 'THE Global AI Summit 2027 (2–3 dekabr)', "Gonkong. IT universitet uchun mavzusi mos.\nhttps://www.timeshighered-events.com/global-ai-summit-2027"],
 ['QS', '2027-06-08', 'QS World EduData Summit 2027 (8–10 iyun)', "Singapur. Reyting ma'lumotlari bilan ishlovchilar uchun.\nhttps://www.qs.com/conference/edudata"],
 ['QS', '2027-06-22', 'QS Higher Ed Summit: Europe 2027 (22–23 iyun)', "Bryussel, Belgiya · The EGG\nhttps://www.qs.com/conferences/europe"],
 ['QS', '2027-09-26', 'QS Higher Ed Summit: Americas 2027 (26–29 sentabr)', "Toronto, Kanada · Delta Hotels Toronto. Ma'ruza takliflari 9-aprelgacha.\nhttps://www.qs.com/conference/qs-higher-ed-summit-americas-2027"],
 ['QS', '2027-11-02', 'QS Higher Ed Summit: Asia Pacific 2027 (2–4 noyabr)', "Bangkok, Tailand\nhttps://www.qs.com/conference/asia-pacific"],
 ['WURI', '2027-09-22', 'WURI Global Conference 2027 (22–24 sentabr)', "San-Fransisko, AQSH · Minerva University"],
 ['WURI', '2027-11-17', 'WURI International Research Conference 2027 (17–19 noyabr)', "Bengaluru, Hindiston · Christ University"],
];
let n = 0;
for (const [s, date, title, note] of T) { if (a.events.some(e => e.title === title)) continue; await Store.insert('events', { ranking_id: id(s), date, title, kind: 'Tadbir', status: 'Kutilmoqda', note }); n++; }
const h = a.events.find(e => e.title.startsWith('WURI 2027 natijalari'));
if (h) await Store.update('events', h.id, { ...h, kind: 'Tadbir', title: 'HLU konferensiyasi: WURI 2027 natijalari (5–7 may)', note: "Qohira, Misr · Badr University in Cairo" });
return { added: n, total: (await Store.all()).events.length };
