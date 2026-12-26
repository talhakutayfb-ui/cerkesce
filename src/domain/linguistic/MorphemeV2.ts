/**
 * MorphemeV2 — Sürümlü Morfem Veri Sözleşmesi (Şema Nesli 2)
 *
 * Referans: MORPHEME-SCHEMA-DESIGN-001 (Seçenek B) — MSD-1
 * Görev: MORPHEME-MSD-1-TYPES-001 (2026-12-24)
 *
 * İlkeler:
 * 1. Bu tip katmanı BAĞIMSIZDIR: mevcut `Morpheme.ts` sözleşmesi ve onun
 *    tüketicileri (MorphemeParser, LemmaBuilder, InflectionHandler testleri)
 *    DOKUNULMAZ — hiçbir tüketici V2'ye geçirilmez (MSD-1 kapsamı dışı).
 * 2. Runtime bu katmana DOĞRUDAN erişmez (ADR-ROOT-001 runtime izolasyonu).
 * 3. Eski `type` alanının taşıdığı beş boyut AYRI alanlara ayrıştırılır:
 *    role (morfolojik işlev), autonomy (serbestlik), attachment (bağlanma
 *    konumu), wordClass (sözcük sınıfı davranışı), dialectScope (lehçe kapsamı).
 * 4. Eski değerler SESSİZCE yeniden yorumlanmaz: her V2 kaydı özgün kaydını
 *    `legacy` bloğunda yorumlanmadan taşır; yeni alanlar kürasyon onayına
 *    kadar `unclassified` / `unknown` / `unspecified` açık belirsizlik
 *    değerleriyle yaşayabilir.
 * 5. Kök ve morfem ad uzayları AYRIKTIR: `M-*` morfeme, `R-*` köke rezervedir.
 *    `MorphemeId` şablon tipi `R-*` değerlerini derleme zamanında REDDER;
 *    kimlik çakışması tip düzeyinde sessizce çözülmez.
 * 6. Bu dosya derleme zamanı tipleri sağlar; kayıtların yapısal doğrulaması
 *    (runtime validation) MSD-6 validator aşamasının işidir — tipler veri
 *    doğrulaması olarak SUNULMAZ. Yalnızca `isMorphemeId` / `isRootId`
 *    ad-uzayı denetimleri dürüst dizgi kontrolleridir.
 */

// ============================================================
// KİMLİK AD UZAYLARI
// ============================================================

/**
 * Morfem kimliği: yalnızca `M-` önekli dizgiler.
 * `'R-GE'` gibi kök kimlikleri bu tipe atanamaz (derleme hatası).
 */
export type MorphemeId = `M-${string}`;

/**
 * Kök kimliği: yalnızca `R-` önekli dizgiler.
 * `legacyIds` içindeki eski kimlikleri temsil etmek için kullanılır;
 * morphemes envanterinde YENİ kayıt kimliği olarak KULLANILMAZ.
 */
export type RootId = `R-${string}`;

/**
 * Eski (geçiş öncesi) morfem kimliği: `M-*` veya `R-*` olabilir.
 * Root (`roots.json`) ve Morfem ad uzayları kavramsal olarak ayrı tutulur:
 * `legacyId` alanı bilinçli olarak `RootId` değil `LegacyMorphemeId` kullanır.
 */
export type LegacyMorphemeId = `M-${string}` | `R-${string}`;

/**
 * V2 envanterindeki kimlik yaşam döngüsü durumu (MSD-1.1).
 * - `CONFIRMED`: Uzman/envanter onaylı kesin `M-*` kimliği.
 * - `PROPOSED`: Aday `M-*` kimliği önerilmiş, uzman onayı bekleniyor (`id: null`).
 * - `HOLD`: Çakışma/eşdeğerlik nedeniyle dondurulmuş, aday kimlik dahi atanmamış (`id: null`, `proposedId: null`).
 */
export type MorphemeIdStatus = 'CONFIRMED' | 'PROPOSED' | 'HOLD';

/**
 * Geçici kimlik kayıtlarında raporlanan ad uzayı çakışma türleri.
 */
export type MorphemeCollisionType =
  | 'ROOT_ID_COLLISION'     // roots.json'da aynı R-* kimliği mevcut
  | 'NAIVE_M_ID_COLLISION'; // saf R->M dönüşümü mevcut M-* kaydıyla çakışıyor (ör. R-GE -> M-GE)

// ============================================================
// A. MORFOLOJİK ROL — morfemin sistemdeki işlevi
// ============================================================

/**
 * Eski `type` değerleri doğrudan ve sessizce bu alana TAŞINMAZ.
 * Eşlemeler MSD-2 dry-run eşleme tablosunda öneri olarak üretilir ve
 * MSD-3 insan kürasyonuyla onaylanır; onaysız kayıt `unclassified` kalır.
 */
export type MorphologicalRole =
  | 'inflectional'    // çekim (durum, çoğul, kişi, olumsuzluk...)
  | 'derivational'    // türetim (isimleştirme, küçültme, -ныгъэ...)
  | 'lexical_root'    // sözcük değeri taşıyan kök morfemi (лъэ 'ayak')
  | 'lexical_word'    // bağımsız sözcük olarak yaşayan morfem (фӀэ 'iyi')
  | 'compound_prefix' // birleşik önek (зэхэ = зэ- + хэ-)
  | 'unclassified';   // kürasyon bekliyor — ZORLA SINIFLANDIRILMAZ

// ============================================================
// B. SERBESTLİK STATÜSÜ — sözcük olma yetisi
// ============================================================

export type MorphemeAutonomy =
  | 'free'    // bağımsız: tek başına sözcük olabilir (фӀэ)
  | 'bound'   // bağlı: yalnızca ek olarak yaşar (гъэ)
  | 'clitic'  // yarı bağımlı (-щт, -мэ)
  | 'unknown'; // veri yok / kürasyon bekliyor

// ============================================================
// C. BAĞLANMA KONUMU — morfotaktik konum
// ============================================================

export type MorphemeAttachment =
  | 'prefix'
  | 'suffix'
  | 'infix'
  | 'circumfix'
  | 'free'         // bağımsız morfem — eski sözleşmede yoktu, V2'de meşru
  | 'unspecified'; // veri yok — 'free' sanılmaz

// ============================================================
// D. SÖZCÜK SINIFI DAVRANIŞI — yalnız free/lexical morfemlerde anlamlı
// ============================================================

/**
 * Morfolojik rol (`role`) ile POS birbirine KARIŞTIRILMAZ:
 * `wordClass` yalnızca bağımsız/sözcük değeri taşıyan morfemlerin
 * sözcük türüyle ilgili davranışını belgeler.
 */
export type MorphemeWordClass =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'pronoun'
  | 'numeral'
  | 'particle'
  | 'conjunction'
  | 'postposition'
  | 'interjection';

// ============================================================
// E. LEHÇE KAPSAMI — KBD/ADY ayrımı
// ============================================================

/**
 * KBD ≡ 'kabardian', ADY ≡ 'adyghe' (mevcut `DialectMark` adlandırmasıyla
 * uyumlu). Belirsiz kayıtlar ZORLA KBD veya ADY olarak sınıflandırılmaz;
 * açık `unspecified` değerinde kalır.
 */
export type MorphemeDialectScope =
  | 'kabardian'
  | 'adyghe'
  | 'both'
  | 'unspecified';

// ============================================================
// PROVENANS — kaynak iddiası ile doğrulama AYRI alanlarda
// ============================================================

/**
 * Kanıt türü: kaydın dayandığı kanıtın doğası.
 */
export type SourceEvidenceType =
  | 'bibliographic'       // yayınlanmış eser (sözlük, gramer)
  | 'internal_derivation' // boru hattı üretimi (derivation.components taraması)
  | 'corpus'              // lexeme envanteri tanıklığı (exampleLexemeIds)
  | 'unverified';         // kanıt kaydı yok

/**
 * Doğrulama durumu.
 *
 * ÖNEMLİ AYRIM: `claimed` = kayıt bir kaynak İDDİA ediyor (veri olarak
 * kesin, fakat eser düzeyinde kontrol edilmemiş). `verified_entry` /
 * `verified_page` = Yetkili bir oturumca eser maddesi/sayfası düzeyinde
 * doğrulanmış. PDF/kitap incelemesi yapılmadan hiçbir atıfa `verified_*`
 * verilmez — doğrulanmamış kaynak doğrulanmış GÖSTERİLMEZ.
 */
export type SourceVerificationStatus =
  | 'claimed'
  | 'verified_entry'
  | 'verified_page'
  | 'unverified';

/**
 * Kaynak kimliği: kararlı sözlük-künye anahtarı.
 * Tohum değerler MORPHEME-SCHEMA-DESIGN-001 §7.3 defterinden gelir;
 * defter MSD-5'te `morpheme_sources.json` olarak kurulur ve yeni
 * kimlikler yalnızca o defter üzerinden eklenir.
 */
export type MorphemeSourceId =
  | 'MATASOVIC_2010'      // Matasović 2010
  | 'KUIPERS_1960'        // Kuipers, Phoneme and Morpheme in Kabardian (1960)
  | 'KUMAKHOV_1989'       // Kumakhov, Comparative-historical grammar (1989)
  | 'HUVAJ_2007'          // Huvaj 2007
  | 'AMALTUS_MORF'        // Amaltus MORFEM Sözlüğü
  | 'WIKTIONARY'          // Wiktionary
  | 'PIPELINE_DERIVATION' // iç türetim hattı (derivation.components taraması)
  | (string & {});        // defterin gelecekteki girdilerine açık uç

/**
 * Kayıt düzeyinde kaynak referansı.
 */
export interface MorphemeSourceRef {
  /** Kararlı kaynak kimliği (defter anahtarı) */
  sourceId: MorphemeSourceId;
  /** Eser künyesi — defterden gelir; kayda kopyalanması isteğe bağlı */
  work?: string;
  /** Konum belirteci: 's. 18', 'bl. 5' */
  locator?: string;
  /** Kanıt türü */
  evidenceType: SourceEvidenceType;
  /** Doğrulama durumu — iddia ile doğrulama AYRI tutulur */
  verification: SourceVerificationStatus;
  /** İnceleme notu */
  reviewNote?: string;
}

/**
 * Kaynak defteri girdisi (morpheme_sources.json şeması — MSD-5'te kurulur).
 * Defterde yer almak künyenin doğrulandığı ANLAMINA GELMEZ:
 * `bibliographicVerification` bağımsız bir doğrulama durumudur.
 */
export interface MorphemeSourceRegistryEntry {
  sourceId: MorphemeSourceId;
  /** Eser künyesi */
  work: string;
  /** Künyenin bibliyografik doğrulama durumu (kayıt içi iddialardan bağımsız) */
  bibliographicVerification: SourceVerificationStatus;
  /** Bu kaynağın sağladığı kanıt türü */
  evidenceType: SourceEvidenceType;
  /** Not */
  notes?: string;
}

// ============================================================
// ALOMORF MODELİ — bağımsız kimliği YOKTUR
// ============================================================

export type AllomorphCertainty =
  | 'attested'  // kaynakta açıkça geçiyor
  | 'inferred'  // çıkarımsal
  | 'belirsiz'; // doğrulanamadı / yorum kürasyon bekliyor

export type AllomorphConditionType =
  | 'phonological'
  | 'morphological'
  | 'morphosyntactic'
  | 'unknown';

/**
 * Temel morfemin kaydına bağlı alomorf girdisi.
 *
 * KURAL: alomorflara bağımsız Morpheme ID VERİLMEZ — alomorf, temel
 * morfemin yüzeyvaryantıdır, ayrı envanter kaydı değildir.
 */
export interface MorphemeAllomorph {
  /** Yüzey biçimi: 'зэха-', 'зэпэ-' */
  surfaceForm: string;
  /** Lehçe kapsamı — verilmezse temel morfemin kapsamı geçerli */
  dialect?: MorphemeDialectScope;
  /** Koşul (önce serbest metin): 'geçişli/ettirgen çekimde' */
  condition?: string;
  /** Koşulun türü — belirsizse 'unknown' bırakılır, ZORLANMAZ */
  conditionType?: AllomorphConditionType;
  /** Alomorf özgül kaynak kanıtı */
  sources?: MorphemeSourceRef[];
  /** Kesinlik durumu */
  certainty: AllomorphCertainty;
}

// ============================================================
// LEGACY MODELİ — kayıpsız dönüşümün temeli
// ============================================================

/**
 * Özgün (V1) kaydın tüm alanlarını yorumlanmadan koruyan blok.
 *
 * AMAÇ: MSD-5 dönüşümünün kayıpsız olduğunu kanıtlamak —
 * `legacy` bloğundan eski kayıt alan-düzeyinde geri üretilebilir.
 * `[key: string]: unknown` indeks imzası, V1'in 16 farklı alan kümesinin
 * TAMAMINI (bilinmeyen dâhil) taşıyabilmesini garanti eder.
 */
export interface MorphemeLegacy {
  /** Eski `type` alanının HAM değeri — asla yeniden yorumlanmaz */
  type: string;
  /** V1'in geri kalan tüm alanları — yorumlanmadan */
  [key: string]: unknown;
}

// ============================================================
// ANA SÖZLEŞME
// ============================================================

/**
 * Kimlik alanları dışındaki tüm sürümlü morfem boyutları (kayıpsız ortak taban).
 * MSD-1.1 (Seçenek B: Katmanlı Discriminated Union).
 */
export interface MorphemeV2Base {
  /** Biçimbirim formu: 'зэхэ' */
  form: string;

  /** IPA gösterimi */
  ipa?: string;

  /** Kanonik kısa anlam (eski `gloss` / `meaning`) */
  gloss: string;

  // --- Ayrıştırılmış boyutlar (kürasyon önerisi) ---
  /** Morfolojik rol — öneri; onaysız kayıt 'unclassified' */
  role?: MorphologicalRole;
  /** Serbestlik statüsü — öneri; veri yoksa 'unknown' */
  autonomy?: MorphemeAutonomy;
  /** Bağlanma konumu — öneri; veri yoksa 'unspecified' */
  attachment?: MorphemeAttachment;
  /** Sözcük sınıfı davranışı — yalnız free/lexical morfemlerde */
  wordClass?: MorphemeWordClass;
  /** Lehçe kapsamı — belirsiz kayıt 'unspecified' kalır, zorlanmaz */
  dialectScope?: MorphemeDialectScope;

  // --- Anlam ve işlev (eski function/meaningEn/meaningTr/category ailesi) ---
  /** Çok dilli anlamlar */
  translations?: { tr?: string; en?: string };
  /** Morfolojik işlev belirteci: 'causative', 'temporal', 'interrogative' */
  morphFunction?: string;
  /** İşlev kategorisi (eski `category`): 'plural', 'conjunction' */
  functionCategory?: string;

  // --- Lehçe karşılıkları (eski `equivalent`) ---
  dialectEquivalents?: { adyghe?: string; kabardian?: string };

  // --- Alomorflar ve birleşik yapı ---
  /** Temel morfemin yüzeyvaryantları — bağımsız kimliği yoktur */
  allomorphs?: MorphemeAllomorph[];
  /**
   * Birleşik morfemin atomik bileşenleri (`role: 'compound_prefix'`).
   * Bileşen referansları `M-*` kimliği olmalı ve hedef envanterde
   * DOĞRULANABİLİRLİDİR (MSD-2 eşleme tablosu kapısı).
   */
  components?: MorphemeId[];

  // --- İlişkiler ---
  /** Karşıt morfem */
  antonymMorphemeId?: MorphemeId;
  /** Anlam kayması boyutları (eski `semanticShift`) */
  semanticShift?: string[];
  /** Örnek lexeme referansları — V1'den aynen korunur */
  exampleLexemeIds?: string[];

  // --- Provenans ---
  /** Kaynak referansları — iddia ve doğrulama ayrı tutulur */
  sources?: MorphemeSourceRef[];
  /** Üretkenlik */
  productivity?: 'high' | 'medium' | 'low';
  /** Serbest not — V1'den aynen korunur */
  notes?: string;

  // --- Geriye uyumluluk ---
  /**
   * Özgün V1 kaydı — yorumlanmadan, kayıpsız.
   * Bu blok zorunludur: V2 kaydı onsuz geçersizdir.
   */
  legacy: MorphemeLegacy;

  /**
   * Geçiş öncesi eski kimlikler (`R-*` geçişinde doldurulur; MSD-4).
   * İzlenebilirlik içindir; yeni referanslar yalnızca `id` kullanır.
   */
  legacyIds?: LegacyMorphemeId[];
}

/**
 * Morfem kaydı — Şema Nesli 2 (geriye uyumlu kesin kayıt görünümü).
 *
 * `role` / `autonomy` / `attachment` / `wordClass` / `dialectScope`
 * alanları KÜRASYON ÖNERİSİ olarak doldurulur; onaya kadar otoriter
 * değer `legacy` bloğundaki özgün kayıttır.
 */
export interface MorphemeV2 extends MorphemeV2Base {
  /** İsteğe bağlı durum ayrıştırıcısı — geriye uyumluluk için opsiyoneldir */
  idStatus?: 'CONFIRMED';
  /** Morfem kimliği — yalnızca `M-*` ad uzayı */
  id: MorphemeId;
}

/** 1) Kesinleşmiş `M-*` morfem kaydı (envanterde 358 kayıt). */
export interface ConfirmedMorphemeV2 extends MorphemeV2Base {
  idStatus: 'CONFIRMED';
  id: MorphemeId;
  legacyId?: never;
  proposedId?: never;
  holdReason?: never;
}

/** 2) Uzman onayı bekleyen aday `M-*` morfem kaydı (envanterde 14 kayıt). */
export interface ProposedMorphemeV2 extends MorphemeV2Base {
  idStatus: 'PROPOSED';
  /** Kesin kimlik henüz atanmamıştır — `M-*` gibi tüketilemez. */
  id: null;
  /** V1 morfem envanterinden devralınan eski kimlik (`RootId` değildir). */
  legacyId: LegacyMorphemeId;
  legacyIds: [LegacyMorphemeId, ...LegacyMorphemeId[]];
  /** MSD-4 alias defterinden gelen, uzman onayı bekleyen aday kimlik. */
  proposedId: MorphemeId;
  collisionTypes?: MorphemeCollisionType[];
  expertApproval: 'PENDING';
  holdReason?: never;
}

/** 3) Çakışma/eşdeğerlik nedeniyle dondurulmuş kayıt (envanterde 1 kayıt: `R-GE`). */
export interface HoldMorphemeV2 extends MorphemeV2Base {
  idStatus: 'HOLD';
  /** Kesin kimlik YOKTUR. */
  id: null;
  /** V1 morfem envanterinden devralınan eski kimlik (`RootId` değildir). */
  legacyId: LegacyMorphemeId;
  legacyIds: [LegacyMorphemeId, ...LegacyMorphemeId[]];
  /** Aday kimlik dahi bağlanmamıştır (Seçenek C — otomatik atama/birleştirme yasak). */
  proposedId: null;
  collisionTypes?: MorphemeCollisionType[];
  holdReason: string;
  /** İncelenecek ilişkili morfem adayı (ör. `M-GA`); kesin eşdeğerlik DEĞİLDİR. */
  relatedMorphemeId?: MorphemeId;
  /** Kanıt doğrulaması yapılmadan `'UNVERIFIED'` dışında değer alamaz. */
  equivalenceStatus: 'UNVERIFIED';
  expertDecision: 'REQUIRED';
}

/** MSD-5 envanterindeki (373 kayıt) tam discriminated union sözleşmesi. */
export type MorphemeV2Record =
  | ConfirmedMorphemeV2
  | ProposedMorphemeV2
  | HoldMorphemeV2;

// ============================================================
// AD UZAYI VE DURUM DENETİMLERİ — dürüst dizgi/ayrıştırıcı kontrolleri
// ============================================================

/**
 * `id` değerinin morfem ad uzayında (`M-*`) olduğunu denetler.
 *
 * NOT: Bu, yalnızca kimlik öneki denetimidir. Kaydın yapısal
 * doğrulaması DEĞİLDİR — o iş MSD-6 validator'undadır.
 */
export function isMorphemeId(id: string): id is MorphemeId {
  return typeof id === 'string' && id.startsWith('M-') && id.length > 2;
}

/**
 * `id` değerinin kök ad uzayında (`R-*`) olduğunu denetler.
 * Morfem envanterinde YENİ kayıt kimliği olarak kullanılamaz;
 * yalnızca kök referansları (`roots.json`) için anlamlıdır.
 */
export function isRootId(id: string): id is RootId {
  return typeof id === 'string' && id.startsWith('R-') && id.length > 2;
}

/**
 * `id` değerinin eski morfem kimliği (`M-*` veya `R-*`) biçiminde olduğunu denetler.
 * `RootId`'den kavramsal olarak ayrı tutulur.
 */
export function isLegacyMorphemeId(id: string): id is LegacyMorphemeId {
  return isMorphemeId(id) || (typeof id === 'string' && id.startsWith('R-') && id.length > 2);
}

export function isConfirmedMorphemeV2(record: MorphemeV2Record): record is ConfirmedMorphemeV2 {
  return record.idStatus === 'CONFIRMED';
}

export function isProposedMorphemeV2(record: MorphemeV2Record): record is ProposedMorphemeV2 {
  return record.idStatus === 'PROPOSED';
}

export function isHoldMorphemeV2(record: MorphemeV2Record): record is HoldMorphemeV2 {
  return record.idStatus === 'HOLD';
}

/**
 * 373 kayıt genelinde tekil ve deterministik kayıt anahtarı üretir.
 * Kesin `M-*` kimlikleri ile geçici `PROVISIONAL:<legacyId>` anahtarları çarpışmaz.
 */
export function getMorphemeRecordKey(record: MorphemeV2Record): string {
  return record.idStatus === 'CONFIRMED' ? record.id : `PROVISIONAL:${record.legacyId}`;
}
