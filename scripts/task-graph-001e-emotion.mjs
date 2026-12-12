/**
 * TASK-GRAPH-001E Faz B — EMOTION (via=EMOTION, 959 kenar) salt-okunur sınıflandırma
 *
 * Baş Mimar kararı (2026-12-12): toplu tip dönüşümü YOK; önce üçlü sınıflandırma:
 *   SEMANTIC_CONFIRMED — lexeme anlamı hedef kavramla kelime düzeyinde örtüşüyor (sözlük kanıtı)
 *   THEMATIC_ONLY      — lexeme duygu alanında ama hedefle doğrudan anlam örtüşmesi yok
 *   REVIEW_REQUIRED    — kanıt yetersiz (boş/anlamsız tr alanı, belirsiz kavram)
 *   INVALID_SEMANTIC   — lexeme anlamı duygu alanı dışında; bağlantı açıkça yanlış
 *
 * Kanıt: lexemes.json tr alanı (Türkçe anlam) + conceptId + concept-tr.json etiketleri.
 * Kelime-sınırı (word-boundary) eşleşmesi; Türkçe duygu sözlüğü kürasyonlu liste.
 * Yazım: YOK. Çıktı: storage/graph_001e_emotion_siniflandirma.json + stdout özet.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const kenarlar = JSON.parse(fs.readFileSync(path.join(ROOT, 'storage/graph_001d_kenarlar.json'), 'utf8'));
const lexRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/linguistic/lexemes.json'), 'utf8'));
const lexArr = Array.isArray(lexRaw) ? lexRaw : lexRaw.lexemes;
const lexById = new Map(lexArr.map((l) => [l.id, l]));
const ctr = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/linguistic/concept-tr.json'), 'utf8'));
const trOf = (id) => (ctr[id] || '').toLowerCase();

// ---- Kürasyonlu sözlükler (Türkçe; kelime-kökü bazında, word-boundary ile) ----
// Hedef hub kavramlarının anlam eş anlamlıları.
// Tek kelimeler kök-öneki ile eşleşir (Türkçe ek uyumu: 'kaygı' → 'kaygılı');
// çok kelimeli öbekler alt dizgi olarak eşleşir.
// SOUL_DEPTH bilinçli olarak SIKI: yalnız öbek — 'gönül'/'ruh' tek başına
// "gönül bağı", "gönül kırıklığı" gibi bileşiklerde yanlış doğrulama üretir.
const TARGET_SYNONYMS = {
  JOY: ['sevinç', 'mutluluk', 'mutlu', 'neşe', 'memnuniyet', 'memnun', 'mesut', 'bahtiyar'],
  CALM: ['sakin', 'huzur', 'sükun', 'sükûnet', 'dingin', 'itminan'],
  DREAM: ['rüya', 'hayal', 'düş görme'],
  SOUL_DEPTH: ['ruh derinliği', 'iç dünya', 'ruhsal derinlik'],
  GRIEF: ['keder', 'üzgün', 'üzüntü', 'hüzün', 'yas', 'matem', 'gam', 'yürek acısı', 'gussa', 'tasa'],
  HOPE: ['umut', 'ümit'],
};
// Duygu alanı sözlüğü (THEMATIC_ONLY testi) — hedef eş anlamlılarını da kapsar
const EMOTION_LEXICON = [
  'duygu', 'hisset', 'sevinç', 'mutluluk', 'mutlu', 'neşe', 'memnun', 'memnuniyet',
  'keder', 'üzgün', 'üzüntü', 'hüzün', 'yas', 'matem', 'gam', 'tasa', 'acıma', 'merhamet', 'acımasız',
  'korku', 'korkmak', 'dehşet', 'panik', 'ürkme', 'ürkmek', 'korkut',
  'öfke', 'hışım', 'sinirlen', 'hırçın', 'gazap', 'nefret', 'kin', 'kıskanç', 'haset',
  'umut', 'ümit', 'kötümser', 'iyimser', 'pesimizm', 'optimizm',
  'endişe', 'kaygı', 'kuruntu', 'telaş', 'sıkıntı', 'sıkıl', 'bıkkınlık', 'usanç',
  'aşk', 'sevda', 'sevgi', 'sevmek', 'aşık', 'tutku', 'heves', 'arzu', 'şevk',
  'şaşkınlık', 'hayret', 'haysiyet', 'utang', 'utanç', 'mahcubiyet', 'iffet',
  'huzur', 'sakin', 'dingin', 'sükun', 'rahatlama', 'ferahlama', 'teselli', 'hoşnut', 'hoşuna',
  'ruh', 'gönül', 'gönlünden', 'yürekten', 'vicdan', 'yürek acısı',
  'heyecan', 'coşku', 'zevk', 'keyif', 'neşelen',
  'gurur', 'övünç', 'kibir', 'onurlu',
  'kayıtsızlık', 'ilgisizlik', 'umursamaz',
  'hasret', 'özlem', 'gurbet', 'firak', 'vuslat', 'hayıflan',
  'üzmek', 'üzül', 'sızla', 'tiksin', 'iğren', 'gücenme',
];
// Gri bölge: duygu-ailedeş ama EMOTION tema üyeliği belirsiz (karakter özelliği,
// bilişsel durum, talihsizlik) → REVIEW_REQUIRED
const AFFECT_ADJACENT = [
  'samimi', 'içten', 'sıcakkanlı', 'sevecen', 'saygı', 'kibar', 'nazik',
  'duyarlı', 'hassas', 'mütevazı', 'alçakgönüllü', 'cömert', 'düşkün',
  'şüphe', 'kuşkucu', 'tereddüt', 'bela', 'felaket', 'musibet',
  'acımasızlık', 'zalim', 'gaddar', 'iyilik', 'kötülük', 'zarafet',
  'akıl', 'zihin', 'düşünce', 'kanaat',
];
// Bilinen karşıt-anlam çiftleri (rapor notu; THEMATIC_ONLY içinde işaretlenir)
const ANTONYM_PAIRS = new Set([
  'ANGER|JOY', 'JOY|ANGER', 'GRIEF|JOY', 'JOY|GRIEF', 'PESSIMISTIC|HOPE', 'HOPE|PESSIMISTIC',
  'FEAR|CALM', 'CALM|FEAR', 'DESPAIR|HOPE', 'HOPE|DESPAIR', 'SADNESS|JOY', 'JOY|SADNESS',
]);

const norm = (s) =>
  (s || '')
    .toString()
    .toLowerCase()
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u');
// Türkçe ek uyumu: token tam eşleşme (her uzunluk) veya kök-öneki (kök >= 4 harf).
// Kısa kökler ('yas', 'gam', 'his', 'haz') yalnız tam eşleşir — 'yastık' tuzağı.
// Olumsuzluk eki koruması (yalnız hedef doğrulamasında): 'huzursuz' ≠ 'huzur',
// 'umutsuz' ≠ 'umut' — -sZk eki anlamı tersine çevirir.
const NEG_SUFFIX = /^(sız|siz|suz|süz)/;
function tokenize(text) {
  return norm(text).split(/[^a-zçğıöşü]+/).filter(Boolean);
}
function hasWord(text, words, { negGuard = false } = {}) {
  const tokens = tokenize(text);
  const t = ' ' + norm(text) + ' ';
  return words.filter((w) => {
    if (!w) return false;
    if (w.includes(' ')) return t.includes(w); // öbek: alt dizgi
    if (tokens.includes(w)) return true; // tam eşleşme
    if (w.length >= 4) {
      const tok = tokens.find((x) => x.startsWith(w));
      if (!tok) return false;
      if (negGuard && NEG_SUFFIX.test(tok.slice(w.length))) return false; // 'huzursuz' reddi
      return true;
    }
    return false;
  });
}

// ---- EMOTION kenarları ----
const em = kenarlar.filter((k) => k.via === 'EMOTION');
console.log(`EMOTION kenar: ${em.length}, benzersiz lexeme: ${new Set(em.map((k) => k.lexemeId)).size}`);

// Kaynak kavramların duygu-alanı durumu (etiket bazlı; belirsizler REVIEW'ya düşer)
const kaynakConcepts = [...new Set(em.map((k) => k.kaynak))];
const emotionConcepts = new Set();
const adjacentConcepts = new Set();
const belirsizConcepts = [];
for (const c of kaynakConcepts) {
  const label = trOf(c);
  if (!label) { belirsizConcepts.push(c); continue; }
  if (hasWord(label, EMOTION_LEXICON).length > 0 || hasWord(label, TARGET_SYNONYMS[c] || []).length > 0) emotionConcepts.add(c);
  else if (hasWord(label, AFFECT_ADJACENT).length > 0) adjacentConcepts.add(c);
  else belirsizConcepts.push(c);
}

// ---- Kenar bazında sınıflandırma ----
const sonuc = [];
const sinifSay = { SEMANTIC_CONFIRMED: 0, THEMATIC_ONLY: 0, REVIEW_REQUIRED: 0, INVALID_SEMANTIC: 0 };
const kaynaktanFark = []; // edge.kaynak != lexeme.conceptId durumları
for (const k of em) {
  const lex = lexById.get(k.lexemeId);
  const rec = {
    lexemeId: k.lexemeId, form: k.form, kaynak: k.kaynak, hedef: k.hedef,
    sinif: null, kanit: {}, antonim: ANTONYM_PAIRS.has(`${k.kaynak}|${k.hedef}`),
  };
  if (lex && k.kaynak !== lex.conceptId) kaynaktanFark.push({ lexemeId: k.lexemeId, kenarKaynak: k.kaynak, lexemeConceptId: lex.conceptId });
  const tr = lex ? lex.tr || '' : '';
  rec.kanit.tr = tr;
  rec.kanit.conceptId = lex ? lex.conceptId : null;
  if (!lex) { rec.sinif = 'REVIEW_REQUIRED'; rec.kanit.not = 'lexeme kaydi bulunamadi'; }
  else if (!tr.trim()) { rec.sinif = 'REVIEW_REQUIRED'; rec.kanit.not = 'tr anlami bos — kanit yok'; }
  else {
    // Hedef doğrulaması: olumsuzluk eki koruması ile ('huzursuz' CALM değildir)
    const eslesen = hasWord(tr, TARGET_SYNONYMS[k.hedef] || [], { negGuard: true });
    const duyguAlani = hasWord(tr, EMOTION_LEXICON).length > 0 || emotionConcepts.has(lex.conceptId) || emotionConcepts.has(k.kaynak);
    const griBolge = hasWord(tr, AFFECT_ADJACENT).length > 0 || adjacentConcepts.has(lex.conceptId) || adjacentConcepts.has(k.kaynak);
    if (eslesen.length > 0) { rec.sinif = 'SEMANTIC_CONFIRMED'; rec.kanit.eslesenKelime = eslesen; }
    else if (duyguAlani) { rec.sinif = 'THEMATIC_ONLY'; rec.kanit.not = 'duygu alaninda, hedefle anlam ortusmesi yok'; }
    else if (griBolge) { rec.sinif = 'REVIEW_REQUIRED'; rec.kanit.not = 'duygu-ailesades (karakter/bilissel/talihsizlik) — tema uyeligi belirsiz'; }
    else { rec.sinif = 'INVALID_SEMANTIC'; rec.kanit.not = 'anlam duygu alani disinda'; }
  }
  sinifSay[rec.sinif]++;
  sonuc.push(rec);
}

// ---- Çift tekrarları (mimar sorusu: hangi source→target çiftleri tekrarlanıyor) ----
const cift = {};
for (const k of em) { const key = `${k.kaynak}→${k.hedef}`; cift[key] = (cift[key] || 0) + 1; }
const ciftSirali = Object.entries(cift).sort((a, b) => b[1] - a[1]);

// ---- Özet ----
console.log('\n== SINIF DAGILIMI ==');
for (const [s, c] of Object.entries(sinifSay)) console.log(`  ${s}: ${c}`);
console.log('\n== CIFT TEKRARLARI (ilk 15) ==');
for (const [p, c] of ciftSirali.slice(0, 15)) console.log(`  ${p}: ${c} lexeme`);
console.log(`  benzersiz cift: ${ciftSirali.length}, 1 kez gecen cift: ${ciftSirali.filter(([, c]) => c === 1).length}`);
console.log(`\nkenar.kaynak != lexeme.conceptId: ${kaynaktanFark.length}`);
console.log(`belirsiz kaynak kavram (etiketsiz duygu disi): ${belirsizConcepts.length} -> ${belirsizConcepts.slice(0, 20).join(', ')}`);
console.log(`antonim isaretli kenar: ${sonuc.filter((r) => r.antonim).length}`);

// Sınıf bazında örnekler
for (const s of Object.keys(sinifSay)) {
  const ornek = sonuc.filter((r) => r.sinif === s).slice(0, 6);
  console.log(`\n== ${s} ORNEK ==`);
  for (const o of ornek) console.log(`  ${o.form} (${o.lexemeId}) ${o.kaynak}→${o.hedef} | tr: "${(o.kanit.tr || '').slice(0, 60)}" | ${o.kanit.eslesenKelime ? 'eslesen: ' + o.kanit.eslesenKelime.join(',') : o.kanit.not || ''}`);
}

// ---- Artefakt ----
const artefakt = {
  gorev: 'TASK-GRAPH-001E Faz B — EMOTION salt-okunur siniflandirma',
  tarih: '2026-12-12',
  girisKenarSayisi: em.length,
  benzersizLexeme: new Set(em.map((k) => k.lexemeId)).size,
  benzersizKaynakKavram: kaynakConcepts.length,
  sinifDagilimi: sinifSay,
  hedefHistogram: Object.fromEntries(Object.entries(em.reduce((a, k) => ((a[k.hedef] = (a[k.hedef] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1])),
  ciftTekrarlariIlk25: ciftSirali.slice(0, 25),
  benzersizCift: ciftSirali.length,
  antonimIsaretli: sonuc.filter((r) => r.antonim).length,
  kaynaktanFarkSayisi: kaynaktanFark.length,
  belirsizKaynakKavramlar: belirsizConcepts,
  griBolgeKavramlar: [...adjacentConcepts],
  kurallar: {
    SEMANTIC_CONFIRMED: 'lexeme tr anlami hedef kavram es anlamlilariyla kelime siniri eslesmesi',
    THEMATIC_ONLY: 'lexeme duygu alaninda (tr sozlugu veya conceptId etiketi) ama hedefle anlam ortusmesi yok',
    REVIEW_REQUIRED: 'kanit yok (bos tr) VEYA duygu-ailesades gri bolge (karakter / bilissel / talihsizlik) — kanit yok',
    INVALID_SEMANTIC: 'anlam duygu alani disinda; hub baglantisi acikca yanlis',
  },
  kenarlar: sonuc,
};
const out = path.join(ROOT, 'storage/graph_001e_emotion_siniflandirma.json');
fs.writeFileSync(out, JSON.stringify(artefakt, null, 2));
console.log(`\nArtefakt yazildi: ${out} (${sonuc.length} kenar)`);
