/**
 * TASK-GRAPH-001E Faz B — P1: ACTION (202) · MOVEMENT (110) · HEAD_OVER (200) ·
 * EYE (86) = 598 kenar, salt-okunur sınıflandırma.
 *
 * Mimar talimatı (2026-12-13):
 * - ACTION + MOVEMENT: genel kategori üyeliği semantik yakınlık SAYILMAZ
 *   (kategori tutarlı hub setleri → doğrulanmış üyelik THEMATIC_ONLY'de kalır).
 * - HEAD_OVER: щхьэ- biçimsel ortaklığı MORFOLOJİK ilişkidir; anlamsal yakınlık
 *   ayrıca kanıtlanır (tr ↔ hedef etiketi örtüşmesi). Kök kanıtı: R-SHHYE.
 * - EYE: anatomik yakınlık (R-NE kök ailesi + göz-domainli hedef) ile doğrudan
 *   anlamsal yakınlık AYRILIR.
 *
 * Sınıflar: SEMANTIC_CONFIRMED / THEMATIC_ONLY / INVALID_SEMANTIC / REVIEW_REQUIRED
 * Yazım: YOK. Çıktı: storage/graph_001e_p1_siniflandirma.json + stdout özet.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const VIAS = ['ACTION', 'MOVEMENT', 'HEAD_OVER', 'EYE'];
const kenarlar = JSON.parse(fs.readFileSync(path.join(ROOT, 'storage/graph_001d_kenarlar.json'), 'utf8'));
const lexRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/linguistic/lexemes.json'), 'utf8'));
const lexArr = Array.isArray(lexRaw) ? lexRaw : lexRaw.lexemes;
const lexById = new Map(lexArr.map((l) => [l.id, l]));
const ctr = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/linguistic/concept-tr.json'), 'utf8'));
const trOf = (id) => ctr[id] || '';

// ---- Eşleştirici (P0 betiğiyle aynı kurallar) ----
const STOPWORDS = new Set([
  've', 'ile', 'bir', 'olan', 'olmak', 'gibi', 'için', 'değil', 'çok', 'daha', 'ama',
  'veya', 'ise', 'ki', 'da', 'de', 'mi', 'mu', 'mı', 'mü', 'sen', 'ben', 'bu', 'şu',
  'o', 'en', 'olarak', 'kadar', 'sonra', 'önce', 'ya', 'her', 'hangi', 'şey',
  'batı', 'doğu', 'adıgece', 'çerkesçesi', 'çerkesce', 'kabardiyen', 'lehçesi',
  'diyalekt', 'eski', 'yeni', 'bati', 'dogu', 'vb', 'biçimde', 'şekilde',
]);
const NEG_SUFFIX = /^(sız|siz|suz|süz)/;
const norm = (s) =>
  (s || '').toString().toLowerCase().replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
const katla = (s) =>
  s.replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o')
    .replace(/ş/g, 's').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
const tokenize = (text) => norm(text).split(/[^a-zçğıöşü]+/).filter((t) => t.length >= 2 && !STOPWORDS.has(t));
// Zayıf tokenlar — hedef doğrulamasında eş anlamlılık KANITI sayılmaz:
// - konum belirteçleri (üstünde/tepesinden...): щхьэ morfolojisinin yansıması,
//   mimar kuralı gereği morfolojik sayılır (HEAD_OVER)
// - 'göz': anatomik domain başlığı (EYE) — anatomik yakınlık ≠ anlamsal eş anlamlılık
const ZAYIF_TOKENLAR = new Set([
  'üstünde', 'üstünden', 'üzerinde', 'üzerinden', 'tepesinde', 'tepesinden',
  'üzeri', 'üstü', 'tepe', 'göz', 'gözlü', 'gözsüz',
]);
function kokekOrtusmesi(a, b, { zayifTokenlerHaric = false } = {}) {
  const temizle = (toks) => (zayifTokenlerHaric ? toks.filter((t) => !ZAYIF_TOKENLAR.has(t)) : toks);
  const ta = temizle(tokenize(a));
  const tb = temizle(tokenize(b));
  const bulundu = [];
  for (const x of ta) {
    for (const y of tb) {
      if (x === y) { bulundu.push(x); continue; }
      const [kok, ekli] = x.length >= y.length ? [y, x] : [x, y];
      if (kok.length >= 4 && ekli.startsWith(kok) && !NEG_SUFFIX.test(ekli.slice(kok.length))) {
        bulundu.push(`${kok}~${ekli}`);
        continue;
      }
      if (x.length >= 3 && y.length >= 3 && katla(x) === katla(y)) bulundu.push(`${x}≈${y}`);
    }
  }
  return [...new Set(bulundu)];
}

// ---- Morfolojik / anatomik kanıt testleri ----
const kokler = (lex) => lex ? (lex.rootIds || (lex.rootId ? [lex.rootId] : [])) : [];
const shhyeKokuVar = (lex) => kokler(lex).includes('R-SHHYE');
const neKokuVar = (lex) => kokler(lex).some((r) => r === 'R-NE' || r.startsWith('R-NE-'));
const overAilesi = (conceptId) => conceptId.startsWith('OVER_') || conceptId === 'RUN_OVER';
const gozDomaini = (conceptId) => {
  const l = norm(trOf(conceptId));
  return l.includes('göz') || ['EYE', 'TEAR', 'TEARFUL', 'EYELASH', 'EYEBROW', 'BLIND'].includes(conceptId);
};

// Via karakteri: kategori-tutarlı mı (THEMATIC kapısı açık) yoksa rastgele hub kümesi mi
const KATEGORI_COHERENT = { ACTION: true, MOVEMENT: true, HEAD_OVER: false, EYE: false };

const sonuc = {};
const ozet = {};
for (const via of VIAS) {
  const em = kenarlar.filter((k) => k.via === via);
  const sinifSay = { SEMANTIC_CONFIRMED: 0, THEMATIC_ONLY: 0, REVIEW_REQUIRED: 0, INVALID_SEMANTIC: 0 };
  const kayitlar = [];
  for (const k of em) {
    const lex = lexById.get(k.lexemeId);
    const tr = lex ? lex.tr || '' : '';
    const rec = {
      lexemeId: k.lexemeId, form: k.form, kaynak: k.kaynak, hedef: k.hedef,
      sinif: null, kanit: { tr },
    };
    const hedefLabel = trOf(k.hedef);
    const kaynakLabel = trOf(k.kaynak);
    rec.kanit.hedefEtiket = hedefLabel;
    rec.kanit.kaynakEtiket = kaynakLabel;
    rec.kanit.kokler = kokler(lex);

    if (!lex || !tr.trim()) {
      rec.sinif = 'REVIEW_REQUIRED'; rec.kanit.not = 'lexeme kaydi yok veya tr anlami bos';
    } else {
      // Hedef doğrulaması zayıf tokenlar haric: konum belirteçleri ve 'göz'
      // eş anlamlılık kanıtı değildir (mimar kuralı: morfolojik/anatomik ayrımı)
      const hedefEslesen = kokekOrtusmesi(tr, hedefLabel, { zayifTokenlerHaric: true });
      const kaynakEslesen = kokekOrtusmesi(tr, kaynakLabel);
      rec.kanit.hedefEslesen = hedefEslesen;
      rec.kanit.kaynakEslesen = kaynakEslesen;

      if (hedefEslesen.length > 0) {
        rec.sinif = 'SEMANTIC_CONFIRMED';
        rec.kanit.not = 'lexeme anlami hedef etiketiyle ortusuyor — ayri anlamsal kanit';
      } else if (via === 'HEAD_OVER' && shhyeKokuVar(lex) && overAilesi(k.hedef) && overAilesi(k.kaynak)) {
        rec.sinif = 'THEMATIC_ONLY';
        rec.kanit.morfolojik = 'R-SHHYE (щхьэ) ortak koku — morfolojik iliski, anlamsal yakınlık kanıtı DEĞİL';
        rec.kanit.not = 'morfolojik aile üyeliği (OVER_* türev öbeği)';
      } else if (via === 'EYE' && neKokuVar(lex) && gozDomaini(k.hedef)) {
        rec.sinif = 'THEMATIC_ONLY';
        rec.kanit.anatomik = 'R-NE kök ailesi + göz-domainli hedef — anatomik yakınlık, anlamsal eş anlamlılık DEĞİL';
        rec.kanit.not = 'anatomik aile üyeliği (göz öbeği)';
      } else if (KATEGORI_COHERENT[via] && kaynakEslesen.length > 0) {
        rec.sinif = 'THEMATIC_ONLY';
        rec.kanit.tema = `${via} kategorisi — genel kategori üyeliği, semantik yakınlık kanıtı değil`;
        rec.kanit.not = 'lexeme kendi kaynağıyla doğrulandı; hedefle yalnız kategori ortaklığı';
      } else if (kaynakEslesen.length > 0) {
        rec.sinif = 'INVALID_SEMANTIC';
        rec.kanit.not = 'lexeme kaynağıyla doğrulandı ama hedefle ne anlam ne tema ortaklığı var';
      } else {
        rec.sinif = 'REVIEW_REQUIRED';
        rec.kanit.not = 'ne hedefle ne kaynagla ortusme — kanit yetersiz';
      }
    }
    sinifSay[rec.sinif]++;
    kayitlar.push(rec);
  }
  const hedefHistogram = em.reduce((a, k) => ((a[k.hedef] = (a[k.hedef] || 0) + 1), a), {});
  sonuc[via] = {
    kenarSayisi: em.length,
    benzersizLexeme: new Set(em.map((k) => k.lexemeId)).size,
    sinifDagilimi: sinifSay,
    hedefHistogram: Object.fromEntries(Object.entries(hedefHistogram).sort((a, b) => b[1] - a[1])),
    kenarlar: kayitlar,
  };
  ozet[via] = { kenar: em.length, ...sinifSay };
  console.log(`\n===== ${via} (${em.length} kenar, ${sonuc[via].benzersizLexeme} lexeme) =====`);
  for (const [s, c] of Object.entries(sinifSay)) console.log(`  ${s}: ${c}`);
  const sem = kayitlar.filter((r) => r.sinif === 'SEMANTIC_CONFIRMED');
  if (sem.length) {
    console.log('  -- SEMANTIC_CONFIRMED tam liste:');
    for (const o of sem) console.log(`     ${o.form} ${o.kaynak}→${o.hedef} | tr: "${(o.kanit.tr || '').slice(0, 50)}" | eşleşen: ${o.kanit.hedefEslesen.join(',')}`);
  }
}

// Manuel inceleme örneklemi (kabul kriteri: >= 20) — her via + sınıftan dengeli
console.log('\n===== MANUEL INCELEME ORNEKLEMI (24) =====');
const ornekler = [];
for (const via of VIAS) {
  const kayitlar = sonuc[via].kenarlar;
  for (const s of ['SEMANTIC_CONFIRMED', 'THEMATIC_ONLY', 'INVALID_SEMANTIC', 'REVIEW_REQUIRED']) {
    const adet = via === 'HEAD_OVER' || via === 'ACTION' ? 2 : 2;
    for (const o of kayitlar.filter((r) => r.sinif === s).slice(0, adet)) ornekler.push({ via, ...o });
  }
}
for (const o of ornekler) {
  console.log(`  [${o.via}/${o.sinif}] ${o.form} ${o.kaynak}→${o.hedef} | tr: "${(o.kanit.tr || '').slice(0, 60)}" | hedef: "${(o.kanit.hedefEtiket || '').slice(0, 35)}" | ${(o.kanit.morfolojik || o.kanit.anatomik || o.kanit.tema || o.kanit.not || '')}`);
}

const artefakt = {
  gorev: 'TASK-GRAPH-001E Faz B — P1 (ACTION/MOVEMENT/HEAD_OVER/EYE) salt-okunur siniflandirma',
  tarih: '2026-12-13',
  yontem: 'kokek ortusmesi + via-ozel morfolojik (R-SHHYE) ve anatomik (R-NE) kanit testleri',
  kurallar: {
    SEMANTIC_CONFIRMED: 'lexeme tr <-> hedef etiketi kok ortusmesi — zayif tokenlar (konum belirteçleri, göz) haric, ayri anlamsal kanit',
    THEMATIC_ONLY_ACTION_MOVEMENT: 'lexeme kaynagiyla dogrulandi; ACTION/MOVEMENT kategori-tutarli hub setinde yalniz kategori ortakligi',
    THEMATIC_ONLY_HEAD_OVER: 'R-SHHYE ortak koku + OVER_* ailesi — morfolojik iliski, semantik degil (001F morfoloji katmanina yonlendirilecek)',
    THEMATIC_ONLY_EYE: 'R-NE kok ailesi + goz-domainli hedef — anatomik yakınlık, semantik es anlamlılık değil',
    INVALID_SEMANTIC: 'lexeme kaynagiyla dogrulandi ama hedefle ne anlam ne tema ortakligi (temasiz hub setleri)',
    REVIEW_REQUIRED: 'kanit yetersiz (tr bos / kaynagla ortusme yok)',
  },
  vias: sonuc,
};
const out = path.join(ROOT, 'storage/graph_001e_p1_siniflandirma.json');
fs.writeFileSync(out, JSON.stringify(artefakt, null, 2));
console.log(`\nArtefakt yazildi: ${out}`);
console.log('Ozet:', JSON.stringify(ozet));
