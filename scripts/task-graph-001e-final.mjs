/**
 * TASK-GRAPH-001E FINAL — dört Faz B artefaktının birleştirilmesi ve bütünlük kontrolü.
 *
 * Görev (mimar, 2026-12-13):
 *  - 3.628 kenarın dört sınıfa kesin dağılımı
 *  - P0/P1/P2 sonuçlarının birleştirilmesi
 *  - Mükerrer veya sınıfsız kayıt kontrolü (kaynak kümeyle çapraz doğrulama)
 *  - SEMANTIC_CONFIRMED kanıt listesi (001F girdisi)
 *
 * Salt-okunur: veri dosyalarına yazılmaz.
 * Çıktı: storage/graph_001e_final_siniflandirma.json + stdout özet + rapor için
 * SEMANTIC kanıt listesi (via bazlı gruplu).
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const yukle = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

// ---- Kaynak kenar kümesi (001D artefaktı — SSOT) ----
const kaynakKenarlar = yukle('storage/graph_001d_kenarlar.json');
const anahtar = (k) => `${k.lexemeId}|${k.kaynak}|${k.hedef}|${k.via}`;

// ---- Dört artefaktı yükle ve tek listeye düzleştir ----
const kayitlar = [];
const ekle = (rec, via) => kayitlar.push({
  via, lexemeId: rec.lexemeId, form: rec.form, kaynak: rec.kaynak, hedef: rec.hedef,
  sinif: rec.sinif, kanit: rec.kanit || {}, antonim: rec.antonim || false,
});

const emotion = yukle('storage/graph_001e_emotion_siniflandirma.json');
for (const r of emotion.kenarlar) ekle(r, 'EMOTION');

const p0 = yukle('storage/graph_001e_p0_siniflandirma.json');
for (const via of Object.keys(p0.vias)) for (const r of p0.vias[via].kenarlar) ekle(r, via);

const p1 = yukle('storage/graph_001e_p1_siniflandirma.json');
for (const via of Object.keys(p1.vias)) for (const r of p1.vias[via].kenarlar) ekle(r, via);

const p2 = yukle('storage/graph_001e_p2_siniflandirma.json');
for (const r of p2.kenarlar) ekle(r, r.via);

// ---- Bütünlük kontrolleri ----
console.log('== BUTUNLUK KONTROLLERI ==');
console.log('kaynak (001D) kenar:', kaynakKenarlar.length);
console.log('birlesen kayit:', kayitlar.length);

const SINIFLAR = new Set(['SEMANTIC_CONFIRMED', 'THEMATIC_ONLY', 'REVIEW_REQUIRED', 'INVALID_SEMANTIC']);
const sinifsiz = kayitlar.filter((r) => !SINIFLAR.has(r.sinif));
console.log('gecersiz sinifli kayit:', sinifsiz.length);

const kayitAnahtarlari = kayitlar.map(anahtar);
const mukerrerKayit = kayitlar.length - new Set(kayitAnahtarlari).size;
console.log('mukerrer kayit (birlesen kume icinde):', mukerrerKayit);

const kaynakAnahtarlari = new Set(kaynakKenarlar.map(anahtar));
const mukerrerKaynak = kaynakKenarlar.length - kaynakAnahtarlari.size;
console.log('mukerrer kenar (kaynak kume icinde):', mukerrerKaynak);

const eksik = [...kaynakAnahtarlari].filter((a) => !kayitAnahtarlari.includes(a));
console.log('siniflandirilmamis kaynak kenar:', eksik.length, eksik.slice(0, 5));
const fazla = kayitAnahtarlari.filter((a) => !kaynakAnahtarlari.has(a));
console.log('kaynakta olmayan kayit:', fazla.length, fazla.slice(0, 5));

// ---- Kesin dağılım ----
const dagilim = { SEMANTIC_CONFIRMED: 0, THEMATIC_ONLY: 0, REVIEW_REQUIRED: 0, INVALID_SEMANTIC: 0 };
for (const r of kayitlar) dagilim[r.sinif]++;
console.log('\n== KESIN DAGILIM ==');
for (const [s, c] of Object.entries(dagilim)) console.log(`  ${s}: ${c}`);
console.log('  TOPLAM:', kayitlar.length);

// Katman bazlı çapraz kontrol (rapor tablolarıyla)
const katman = {
  'P0-EMOTION': ['EMOTION'], 'P0-P3_AUTO': ['P3_AUTO'], 'P0-UNCLASSIFIED': ['UNCLASSIFIED'],
  'P1-ACTION': ['ACTION'], 'P1-MOVEMENT': ['MOVEMENT'], 'P1-HEAD_OVER': ['HEAD_OVER'], 'P1-EYE': ['EYE'],
};
const katmanOzet = {};
for (const [ad, vialar] of Object.entries(katman)) {
  const ks = kayitlar.filter((r) => vialar.includes(r.via));
  katmanOzet[ad] = { kenar: ks.length, ...Object.fromEntries(Object.keys(dagilim).map((s) => [s, ks.filter((r) => r.sinif === s).length])) };
}
const p2ks = kayitlar.filter((r) => !Object.values(katman).flat().includes(r.via));
katmanOzet['P2-kalan'] = { kenar: p2ks.length, ...Object.fromEntries(Object.keys(dagilim).map((s) => [s, p2ks.filter((r) => r.sinif === s).length])) };
console.log('\n== KATMAN BAZLI DOGRULAMA ==');
for (const [ad, o] of Object.entries(katmanOzet)) console.log(`  ${ad}: ${o.kenar} kenar | S:${o.SEMANTIC_CONFIRMED} T:${o.THEMATIC_ONLY} R:${o.REVIEW_REQUIRED} I:${o.INVALID_SEMANTIC}`);

// Kanıt tipi alt dağılımı (THEMATIC içinde morfolojik/anatomik/tema)
const morfolojik = kayitlar.filter((r) => r.sinif === 'THEMATIC_ONLY' && r.kanit.morfolojik).length;
const anatomik = kayitlar.filter((r) => r.sinif === 'THEMATIC_ONLY' && r.kanit.anatomik).length;
const tema = kayitlar.filter((r) => r.sinif === 'THEMATIC_ONLY' && !r.kanit.morfolojik && !r.kanit.anatomik).length;
console.log(`\nTHEMATIC_ONLY ic dagilim: morfolojik ${morfolojik} / anatomik ${anatomik} / tema ${tema}`);

// ---- SEMANTIC_CONFIRMED kanıt listesi (via bazlı gruplu) ----
const sem = kayitlar.filter((r) => r.sinif === 'SEMANTIC_CONFIRMED');
const semVia = {};
for (const r of sem) (semVia[r.via] = semVia[r.via] || []).push(r);
console.log(`\n== SEMANTIC_CONFIRMED (${sem.length}) — via bazli ==`);
for (const [via, rs] of Object.entries(semVia).sort((a, b) => b[1].length - a[1].length)) {
  console.log(`  ${via} (${rs.length}):`);
  for (const r of rs.slice(0, 3)) {
    const eslesen = (r.kanit.hedefEslesen || r.kanit.eslesenKelime || []).join(',');
    console.log(`    ${r.form} ${r.kaynak}→${r.hedef} [${eslesen}]`);
  }
  if (rs.length > 3) console.log(`    ... +${rs.length - 3} kenar`);
}

// ---- Artefakt ----
const artefakt = {
  gorev: 'TASK-GRAPH-001E FINAL — 3.628 kenarin kanonik siniflandirma tablosu',
  tarih: '2026-12-13',
  kaynakArtefaktlar: [
    'storage/graph_001e_emotion_siniflandirma.json',
    'storage/graph_001e_p0_siniflandirma.json',
    'storage/graph_001e_p1_siniflandirma.json',
    'storage/graph_001e_p2_siniflandirma.json',
  ],
  butunlukKontrolleri: {
    kaynakKenarSayisi: kaynakKenarlar.length,
    birlesenKayitSayisi: kayitlar.length,
    gecersizSinif: sinifsiz.length,
    mukerrerKayit: mukerrerKayit,
    mukerrerKaynakKenar: mukerrerKaynak,
    siniflandirilmamisKaynakKenar: eksik.length,
    kaynaktaOlmayanKayit: fazla.length,
  },
  kesinDagilim: dagilim,
  katmanOzet,
  thematicIcDagilim: { morfolojik, anatomik, tema },
  kenarlar: kayitlar,
};
const out = path.join(ROOT, 'storage/graph_001e_final_siniflandirma.json');
fs.writeFileSync(out, JSON.stringify(artefakt, null, 2));
console.log(`\nArtefakt yazildi: ${out}`);
