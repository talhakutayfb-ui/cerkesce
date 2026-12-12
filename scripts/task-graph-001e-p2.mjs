/**
 * TASK-GRAPH-001E Faz B — P2: kalan 209 via / ~1.863 kenar, salt-okunur
 * toplu sınıflandırma (mimar P2 talimatı: "toplu sınıflandırma ve örneklem").
 *
 * Via karakter tespiti (otomatik):
 *   ROOT_FAMILY  — via lexeme'lerinin ≥%60'ı aynı baskın rootId'yi taşıyor
 *                  (COMPARISON: R-NE, NOSE_SHAPE: R-P/R-PE, GU_VERB: R-GU,
 *                   KINSHIP: R-SHCH, HEAD_*: R-SHHYE/R-SHCHH...)
 *   LEXICAL_THEME — baskın kök yok; via adı anlamsal alan adı (SPEECH, STATE...)
 *
 * Kenar sınıfları:
 *   SEMANTIC_CONFIRMED — lexeme tr ↔ hedef etiketi kök örtüşmesi (zayıf tokenlar
 *                        hariç: konum belirteçleri, 'göz')
 *   THEMATIC_ONLY      — (a) ROOT_FAMILY üyesi lexeme → kanit.morfolojik (baskın
 *                        kök; morfolojik ilişki ≠ anlamsal yakınlık, 001F yönlendirir)
 *                        VE/VEYA (b) ownOk (lexeme kendi kaynağıyla doğrulandı)
 *                        → kanit.tema (via kategorisi)
 *   INVALID_SEMANTIC   — ROOT_FAMILY via'sında ailenin baskın kökünü TAŞIMAYAN,
 *                        kendi kaynağıyla doğrulanan lexeme (aile dışı üye)
 *   REVIEW_REQUIRED    — kanıt yetersiz
 *
 * Yazım: YOK. Çıktı: storage/graph_001e_p2_siniflandirma.json + stdout özet.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const islenmisVialar = new Set(['EMOTION', 'P3_AUTO', 'UNCLASSIFIED', 'ACTION', 'MOVEMENT', 'HEAD_OVER', 'EYE']);
const kenarlar = JSON.parse(fs.readFileSync(path.join(ROOT, 'storage/graph_001d_kenarlar.json'), 'utf8'))
  .filter((k) => !islenmisVialar.has(k.via));
const lexRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/linguistic/lexemes.json'), 'utf8'));
const lexArr = Array.isArray(lexRaw) ? lexRaw : lexRaw.lexemes;
const lexById = new Map(lexArr.map((l) => [l.id, l]));
const ctr = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/linguistic/concept-tr.json'), 'utf8'));
const trOf = (id) => ctr[id] || '';

// ---- Eşleştirici (P1 betiğiyle aynı) ----
const STOPWORDS = new Set([
  've', 'ile', 'bir', 'olan', 'olmak', 'gibi', 'için', 'değil', 'çok', 'daha', 'ama',
  'veya', 'ise', 'ki', 'da', 'de', 'mi', 'mu', 'mı', 'mü', 'sen', 'ben', 'bu', 'şu',
  'o', 'en', 'olarak', 'kadar', 'sonra', 'önce', 'ya', 'her', 'hangi', 'şey', 'etmek',
  'batı', 'doğu', 'adıgece', 'çerkesçesi', 'çerkesce', 'kabardiyen', 'lehçesi',
  'diyalekt', 'eski', 'yeni', 'bati', 'dogu', 'vb', 'biçimde', 'şekilde', 'kadarı',
]);
const NEG_SUFFIX = /^(sız|siz|suz|süz)/;
const ZAYIF_TOKENLAR = new Set([
  'üstünde', 'üstünden', 'üzerinde', 'üzerinden', 'tepesinde', 'tepesinden',
  'üzeri', 'üstü', 'tepe', 'göz', 'gözlü', 'gözsüz',
]);
const norm = (s) => (s || '').toString().toLowerCase().replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
const katla = (s) =>
  s.replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o')
    .replace(/ş/g, 's').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
const tokenize = (text) => norm(text).split(/[^a-zçğıöşü]+/).filter((t) => t.length >= 2 && !STOPWORDS.has(t));
function kokekOrtusmesi(a, b, { zayifTokenlerHaric = false } = {}) {
  const temizle = (toks) => (zayifTokenlerHaric ? toks.filter((t) => !ZAYIF_TOKENLAR.has(t)) : toks);
  const ta = temizle(tokenize(a));
  const tb = temizle(tokenize(b));
  const bulundu = [];
  for (const x of ta) {
    for (const y of tb) {
      if (x === y) { bulundu.push(x); continue; }
      const [kok, ekli] = x.length >= y.length ? [y, x] : [x, y];
      if (kok.length >= 4 && ekli.startsWith(kok) && !NEG_SUFFIX.test(ekli.slice(kok.length))) { bulundu.push(`${kok}~${ekli}`); continue; }
      if (x.length >= 3 && y.length >= 3 && katla(x) === katla(y)) bulundu.push(`${x}≈${y}`);
    }
  }
  return [...new Set(bulundu)];
}
const kokler = (lex) => (lex ? lex.rootIds || (lex.rootId ? [lex.rootId] : []) : []);

// ---- Via gruplama ----
const viaGrup = {};
for (const k of kenarlar) (viaGrup[k.via] = viaGrup[k.via] || []).push(k);
const viaIsimleri = Object.keys(viaGrup);

// Baskın kök tespiti + baskın biçim-öneki (kök kaydı tutarsızsa kurtarma kanıtı:
// örn. щыкъуанэ kökü R-ANA olarak kayıtlı ama biçimi щыкъу- ailesine işaret eder)
const viaKarakter = {};
for (const via of viaIsimleri) {
  const lexemeler = [...new Set(viaGrup[via].map((k) => k.lexemeId))].map((id) => lexById.get(id)).filter(Boolean);
  const rootSay = {};
  for (const l of lexemeler) for (const r of kokler(l)) rootSay[r] = (rootSay[r] || 0) + 1;
  const [baskin, adet] = Object.entries(rootSay).sort((a, b) => b[1] - a[1])[0] || [null, 0];
  const kapsama = lexemeler.length ? adet / lexemeler.length : 0;
  const prefixSay = {};
  for (const l of lexemeler) { const p = (l.form || '').slice(0, 4); if (p.length === 4) prefixSay[p] = (prefixSay[p] || 0) + 1; }
  const [baskinPrefix, prefixAdet] = Object.entries(prefixSay).sort((a, b) => b[1] - a[1])[0] || [null, 0];
  viaKarakter[via] = {
    baskinKok: kapsama >= 0.6 ? baskin : null,
    baskinKokKapsama: +(kapsama.toFixed(2)),
    baskinFormPrefixi: prefixAdet / lexemeler.length >= 0.6 ? baskinPrefix : null,
    lexemeSayisi: lexemeler.length,
    karakter: kapsama >= 0.6 ? 'ROOT_FAMILY' : 'LEXICAL_THEME',
  };
}

// ---- Kenar sınıflandırma ----
const toplam = { SEMANTIC_CONFIRMED: 0, THEMATIC_ONLY: 0, REVIEW_REQUIRED: 0, INVALID_SEMANTIC: 0 };
const viaOzet = {};
const tumKayitlar = [];
for (const via of viaIsimleri) {
  const kar = viaKarakter[via];
  const sinifSay = { SEMANTIC_CONFIRMED: 0, THEMATIC_ONLY: 0, REVIEW_REQUIRED: 0, INVALID_SEMANTIC: 0 };
  const kayitlar = [];
  for (const k of viaGrup[via]) {
    const lex = lexById.get(k.lexemeId);
    const tr = lex ? lex.tr || '' : '';
    const rec = {
      via, lexemeId: k.lexemeId, form: k.form, kaynak: k.kaynak, hedef: k.hedef,
      sinif: null, kanit: { tr },
    };
    if (!lex || !tr.trim()) {
      rec.sinif = 'REVIEW_REQUIRED'; rec.kanit.not = 'lexeme kaydi yok veya tr anlami bos';
    } else {
      const hedefEslesen = kokekOrtusmesi(tr, trOf(k.hedef), { zayifTokenlerHaric: true });
      const kaynakEslesen = kokekOrtusmesi(tr, trOf(k.kaynak));
      const aileUyesi = kar.baskinKok && kokler(lex).includes(kar.baskinKok);
      rec.kanit.hedefEslesen = hedefEslesen;
      rec.kanit.kaynakEslesen = kaynakEslesen;
      if (hedefEslesen.length > 0) {
        rec.sinif = 'SEMANTIC_CONFIRMED'; rec.kanit.not = 'lexeme anlami hedef etiketiyle ortusuyor';
      } else if (aileUyesi) {
        rec.sinif = 'THEMATIC_ONLY';
        rec.kanit.morfolojik = `${kar.baskinKok} baskın kökü (via kapsama %${Math.round(kar.baskinKokKapsama * 100)}) — morfolojik ilişki, anlamsal yakınlık kanıtı değil`;
        if (kaynakEslesen.length > 0) rec.kanit.tema = `${via} kategorisi (kaynakla doğrulandı)`;
        rec.kanit.not = 'kök ailesi üyeliği';
      } else if (kaynakEslesen.length > 0) {
        // Biçim-öneki kurtarması: baskın kökü taşımayan ama biçimi aile ön ekiyle
        // başlayan lexeme aile üyesidir (kök kaydı tutarsızlığı — örn. щыкъуанэ/R-ANA)
        const formAilesi = kar.baskinFormPrefixi && (lex.form || '').startsWith(kar.baskinFormPrefixi);
        if (formAilesi) {
          rec.sinif = 'THEMATIC_ONLY';
          rec.kanit.morfolojik = `${kar.baskinFormPrefixi}- biçim ön eki (kök kaydı tutarsız — baskın kök ${kar.baskinKok} kayıtlı değil) — morfolojik ilişki`;
          rec.kanit.not = 'biçim-öneki aile üyeliği';
        } else if (kar.karakter === 'ROOT_FAMILY') {
          rec.sinif = 'INVALID_SEMANTIC';
          rec.kanit.not = `lexeme via'nın baskın kökünü (${kar.baskinKok}) taşımıyor ama kaynağıyla doğrulandı — aile dışı üye, hedefle köprü yok`;
        } else {
          rec.sinif = 'THEMATIC_ONLY';
          rec.kanit.tema = `${via} kategorisi — kategori üyeliği, semantik yakınlık kanıtı değil`;
          rec.kanit.not = 'lexeme kaynağıyla doğrulandı; hedefle yalnız kategori ortaklığı';
        }
      } else {
        rec.sinif = 'REVIEW_REQUIRED'; rec.kanit.not = 'ne hedefle ne kaynagla ortusme — kanit yetersiz';
      }
    }
    sinifSay[rec.sinif]++; toplam[rec.sinif]++;
    kayitlar.push(rec); tumKayitlar.push(rec);
  }
  viaOzet[via] = { kenar: viaGrup[via].length, karakter: viaKarakter[via].karakter, baskinKok: viaKarakter[via].baskinKok, ...sinifSay };
}

// ---- Özet çıktı ----
const kokAilesi = viaIsimleri.filter((v) => viaKarakter[v].karakter === 'ROOT_FAMILY');
console.log(`P2: ${kenarlar.length} kenar, ${viaIsimleri.length} via`);
console.log(`ROOT_FAMILY via: ${kokAilesi.length} (kenar: ${kokAilesi.reduce((a, v) => a + viaGrup[v].length, 0)})`);
console.log(`LEXICAL_THEME via: ${viaIsimleri.length - kokAilesi.length}`);
console.log('Toplam dagilim:', JSON.stringify(toplam));
console.log('\nEn buyuk 15 via sonucu:');
for (const [v, o] of Object.entries(viaOzet).sort((a, b) => b[1].kenar - a[1].kenar).slice(0, 15)) {
  console.log(`  ${v}: ${o.kenar} kenar [${o.karakter}${o.baskinKok ? ':' + o.baskinKok : ''}] S:${o.SEMANTIC_CONFIRMED} T:${o.THEMATIC_ONLY} R:${o.REVIEW_REQUIRED} I:${o.INVALID_SEMANTIC}`);
}
const sem = tumKayitlar.filter((r) => r.sinif === 'SEMANTIC_CONFIRMED');
console.log(`\nSEMANTIC_CONFIRMED (${sem.length}) ornekleri (ilk 12):`);
for (const o of sem.slice(0, 12)) console.log(`  [${o.via}] ${o.form} ${o.kaynak}→${o.hedef} | tr: "${(o.kanit.tr || '').slice(0, 45)}" | eşleşen: ${(o.kanit.hedefEslesen || []).join(',')}`);
const inv = tumKayitlar.filter((r) => r.sinif === 'INVALID_SEMANTIC');
console.log(`\nINVALID_SEMANTIC (${inv.length}) ornekleri (ilk 10):`);
for (const o of inv.slice(0, 10)) console.log(`  [${o.via}] ${o.form} ${o.kaynak}→${o.hedef} | tr: "${(o.kanit.tr || '').slice(0, 45)}" | ${o.kanit.not}`);

// Manuel inceleme örneklemi — en büyük 8 via + rastgele, sınıf dengeli
console.log('\n===== MANUEL INCELEME ORNEKLEMI (24) =====');
const buyukVialar = Object.entries(viaOzet).sort((a, b) => b[1].kenar - a[1].kenar).slice(0, 8).map(([v]) => v);
const orneklem = [];
for (const via of buyukVialar) {
  const ks = tumKayitlar.filter((r) => r.via === via);
  for (const s of ['SEMANTIC_CONFIRMED', 'THEMATIC_ONLY', 'REVIEW_REQUIRED', 'INVALID_SEMANTIC']) {
    const o = ks.find((r) => r.sinif === s);
    if (o && orneklem.length < 24) orneklem.push(o);
  }
}
for (const o of orneklem) {
  console.log(`  [${o.via}/${o.sinif}] ${o.form} ${o.kaynak}→${o.hedef} | tr: "${(o.kanit.tr || '').slice(0, 50)}" | hedef: "${trOf(o.hedef).slice(0, 30)}" | ${(o.kanit.morfolojik ? 'MORF:' + o.kanit.morfolojik.slice(0, 12) + ' ' : '')}${(o.kanit.tema ? 'TEMA ' : '')}${o.kanit.not || ''}`);
}

// ---- Artefakt ----
const artefakt = {
  gorev: 'TASK-GRAPH-001E Faz B — P2 (kalan 209 via) salt-okunur toplu siniflandirma',
  tarih: '2026-12-13',
  yontem: 'kokek ortusmesi + otomatik via karakter tespiti (baskin kok kapsamasi >= 0.6 → ROOT_FAMILY)',
  kurallar: {
    SEMANTIC_CONFIRMED: 'lexeme tr <-> hedef etiketi kok ortusmesi (zayif tokenlar haric)',
    THEMATIC_ONLY_morfolojik: 'ROOT_FAMILY via uyesi lexeme baskin koku tasiyor — morfolojik iliski, semantik degil',
    THEMATIC_ONLY_tema: 'LEXICAL_THEME viada lexeme kaynagiyla dogrulandi — kategori ortakligi',
    INVALID_SEMANTIC: 'ROOT_FAMILY viada baskin koku TASIMAYAN ama kaynagiyla dogrulanan lexeme — aile disi uye',
    REVIEW_REQUIRED: 'kanit yetersiz',
  },
  viaKarakterleri: viaKarakter,
  viaOzet,
  toplamDagilim: toplam,
  kenarlar: tumKayitlar,
};
const out = path.join(ROOT, 'storage/graph_001e_p2_siniflandirma.json');
fs.writeFileSync(out, JSON.stringify(artefakt, null, 2));
console.log(`\nArtefakt yazildi: ${out}`);
