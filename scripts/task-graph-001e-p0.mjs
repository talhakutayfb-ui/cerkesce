/**
 * TASK-GRAPH-001E Faz B — P0 devamı: P3_AUTO (110) ve UNCLASSIFIED (98)
 * salt-okunur sınıflandırma.
 *
 * Yöntem (mimarın 3. yol önerisinin ölçüm katmanı — P2 granülarite yönteminin
 * grafa uygulanması): kenar, lexeme'in Türkçe anlamı ile hedef kavramın
 * concept-tr etiketi arasındaki ANLAMLI kelime-kökü örtüşmesiyle doğrulanır.
 *
 * Sınıflar:
 *   SEMANTIC_CONFIRMED — lexeme tr ↔ hedef etiketi anlamlı kök örtüşmesi (sözlük kanıtı)
 *   INVALID_SEMANTIC   — lexeme kendi kaynak kavramıyla doğrulanıyor ama hedefle
 *                        hiçbir örtüşme yok (P3_AUTO/UNCLASSIFIED via'ları tema
 *                        kanıtı taşımaz → kenar anlam bilgisi taşımıyor)
 *   REVIEW_REQUIRED    — kanıt yetersiz (tr boş, kaynakla da örtüşmüyor)
 *
 * Yazım: YOK. Çıktı: storage/graph_001e_p0_siniflandirma.json + stdout özet.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const VIAS = ['P3_AUTO', 'UNCLASSIFIED'];
const kenarlar = JSON.parse(fs.readFileSync(path.join(ROOT, 'storage/graph_001d_kenarlar.json'), 'utf8'));
const lexRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/linguistic/lexemes.json'), 'utf8'));
const lexArr = Array.isArray(lexRaw) ? lexRaw : lexRaw.lexemes;
const lexById = new Map(lexArr.map((l) => [l.id, l]));
const ctr = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/linguistic/concept-tr.json'), 'utf8'));
const trOf = (id) => ctr[id] || '';

// İşlev sözcükleri ve lehçe notları — eşleşme kanıtı sayılmaz
const STOPWORDS = new Set([
  've', 'ile', 'bir', 'olan', 'olmak', 'gibi', 'için', 'değil', 'çok', 'daha', 'ama',
  'veya', 'ise', 'ki', 'da', 'de', 'mi', 'mu', 'mı', 'mü', 'sen', 'ben', 'bu', 'şu',
  'o', 'en', 'olarak', 'kadar', 'sonra', 'önce', 'ya', 'her', 'hangi', 'şey', 'kimsе',
  'batı', 'doğu', 'adıgece', 'çerkesçesi', 'çerkesce', 'kabardiyen', 'lehçesi',
  'diyalekt', 'eski', 'yeni', 'bati', 'dogu',
]);
const NEG_SUFFIX = /^(sız|siz|suz|süz)/;
const norm = (s) =>
  (s || '')
    .toString()
    .toLowerCase()
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u');
// Türkçe diakritik katlaması — yalnız karşılaştırma için (bazı concept-tr
// etiketleri diakritiksiz yazılmış: 'dayi' vs 'dayı')
const katla = (s) =>
  s.replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o')
    .replace(/ş/g, 's').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
const tokenize = (text) => norm(text).split(/[^a-zçğıöşü]+/).filter((t) => t.length >= 2 && !STOPWORDS.has(t));

/**
 * Anlamlı kök örtüşmesi: iki metnin tokenları arasında
 * - tam eşleşme (>= 2 harf, stopword değil),
 * - diakritik katlanmış eşleşme (>= 3 harf), veya
 * - kök-öneki (>= 4 harf; olumsuzluk eki -sZk korumalı)
 * Eşleşen kelimeleri döndürür.
 */
function kokekOrtusmesi(a, b) {
  const ta = tokenize(a);
  const tb = tokenize(b);
  const bulundu = [];
  for (const x of ta) {
    for (const y of tb) {
      if (x === y) { bulundu.push(x); continue; }
      const [kok, ekli] = x.length >= y.length ? [y, x] : [x, y];
      if (kok.length >= 4 && ekli.startsWith(kok) && !NEG_SUFFIX.test(ekli.slice(kok.length))) {
        bulundu.push(`${kok}~${ekli}`);
        continue;
      }
      if (x.length >= 3 && y.length >= 3 && katla(x) === katla(y)) {
        bulundu.push(`${x}≈${y}`);
      }
    }
  }
  return [...new Set(bulundu)];
}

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
      sinif: null, kanit: {},
    };
    const hedefLabel = trOf(k.hedef);
    const kaynakLabel = trOf(k.kaynak);
    rec.kanit.tr = tr;
    rec.kanit.hedefEtiket = hedefLabel;
    rec.kanit.kaynakEtiket = kaynakLabel;
    if (!lex || !tr.trim()) {
      rec.sinif = 'REVIEW_REQUIRED'; rec.kanit.not = 'lexeme kaydi yok veya tr anlami bos';
    } else {
      const hedefEslesen = kokekOrtusmesi(tr, hedefLabel);
      const kaynakEslesen = kokekOrtusmesi(tr, kaynakLabel);
      rec.kanit.hedefEslesen = hedefEslesen;
      rec.kanit.kaynakEslesen = kaynakEslesen;
      if (hedefEslesen.length > 0) {
        rec.sinif = 'SEMANTIC_CONFIRMED'; rec.kanit.not = 'lexeme anlami hedef etiketiyle ortusuyor';
      } else if (kaynakEslesen.length > 0) {
        rec.sinif = 'INVALID_SEMANTIC';
        rec.kanit.not = 'lexeme kendi kaynagiyla dogrulaniyor ama hedefle ortusme yok — kenar anlam tasimiyor';
      } else {
        rec.sinif = 'REVIEW_REQUIRED'; rec.kanit.not = 'ne hedefle ne kaynagla ortusme — kanit yetersiz';
      }
    }
    sinifSay[rec.sinif]++;
    kayitlar.push(rec);
  }
  // yapısal ölçümler
  const hedefHistogram = em.reduce((a, k) => ((a[k.hedef] = (a[k.hedef] || 0) + 1), a), {});
  const byLex = {};
  for (const r of kayitlar) (byLex[r.lexemeId] = byLex[r.lexemeId] || []).push(r.hedef);
  sonuc[via] = {
    kenarSayisi: em.length,
    benzersizLexeme: Object.keys(byLex).length,
    sinifDagilimi: sinifSay,
    hedefHistogram: Object.fromEntries(Object.entries(hedefHistogram).sort((a, b) => b[1] - a[1])),
    lexemeHedefKumeleri: Object.entries(byLex).map(([id, hs]) => ({
      lexemeId: id, hedefSayisi: hs.length,
      hedefler: [...new Set(hs)],
    })).slice(0, 30),
    kenarlar: kayitlar,
  };
  ozet[via] = { kenar: em.length, ...sinifSay };

  console.log(`\n===== ${via} (${em.length} kenar, ${Object.keys(byLex).length} lexeme) =====`);
  for (const [s, c] of Object.entries(sinifSay)) console.log(`  ${s}: ${c}`);
  for (const s of ['SEMANTIC_CONFIRMED', 'REVIEW_REQUIRED']) {
    const ornek = kayitlar.filter((r) => r.sinif === s).slice(0, 5);
    if (ornek.length) {
      console.log(`  -- ${s} ornekleri:`);
      for (const o of ornek)
        console.log(`     ${o.form} ${o.kaynak}→${o.hedef} | tr: "${(o.kanit.tr || '').slice(0, 55)}" | hedefEtiket: "${(o.kanit.hedefEtiket || '').slice(0, 40)}" | ${o.kanit.not}`);
    }
  }
  const inv = kayitlar.filter((r) => r.sinif === 'INVALID_SEMANTIC').slice(0, 4);
  if (inv.length) {
    console.log(`  -- INVALID_SEMANTIC ornekleri:`);
    for (const o of inv) console.log(`     ${o.form} ${o.kaynak}→${o.hedef} | tr: "${(o.kanit.tr || '').slice(0, 55)}" | hedef: "${(o.kanit.hedefEtiket || '').slice(0, 40)}"`);
  }
}

const artefakt = {
  gorev: 'TASK-GRAPH-001E Faz B — P3_AUTO ve UNCLASSIFIED salt-okunur siniflandirma',
  tarih: '2026-12-12',
  yontem: 'lexeme tr anlami ile hedef/kaynak kavram concept-tr etiketleri arasinda anlamli kokek ortusmesi (P2 granularite yonteminin grafa uygulanmasi)',
  kurallar: {
    SEMANTIC_CONFIRMED: 'lexeme tr <-> hedef etiketi kok ortusmesi (stopword ve lehce notlari haric, olumsuzluk eki korumali)',
    INVALID_SEMANTIC: 'lexeme kendi kaynak etiketiyle dogrulaniyor ama hedefle ortusme yok — P3_AUTO/UNCLASSIFIED via tema kaniti tasmaz',
    REVIEW_REQUIRED: 'ne hedefle ne kaynagla ortusme — kanit yetersiz',
    THEMATIC_ONLY: 'bu kumelerde kullanilmadi (via tema tanimi yok)',
  },
  vias: sonuc,
};
const out = path.join(ROOT, 'storage/graph_001e_p0_siniflandirma.json');
fs.writeFileSync(out, JSON.stringify(artefakt, null, 2));
console.log(`\nArtefakt yazildi: ${out}`);
console.log('Ozet:', JSON.stringify(ozet));
