/**
 * lexemes.json biçim koruması — KLOS round-trip kuralı
 * (bkz. memory: cerkesce-lexemes-format-ve-paralel-yazici).
 *
 * Dosya COMPACT | indent2 | indent4 | tab (+BOM / son satır NL / CRLF varyantları)
 * biçimlerinde yaşar; paralel yazıcılar farklı biçim yazabildiği için kürasyon API'leri
 * okuduğu dosya biçimini tespit edip değiştirilmiş `data` nesnesini aynı biçimde serileştirir.
 */
export function serializeLexemesPreservingFormat(data: unknown, rawText: string): string {
  const hasBom = rawText.startsWith("\uFEFF");
  const noBom = hasBom ? rawText.slice(1) : rawText;
  const crlf = noBom.includes("\r\n");
  const norm = crlf ? noBom.replace(/\r\n/g, "\n") : noBom;
  const trailingNl = norm.endsWith("\n");
  const body = trailingNl ? norm.slice(0, -1) : norm;

  let out: string;
  if (!body.includes("\n")) {
    out = JSON.stringify(data);
  } else if (/^[\[{]\n  (?=\S)/.test(body)) {
    out = JSON.stringify(data, null, 2);
  } else if (/^[\[{]\n    (?=\S)/.test(body)) {
    out = JSON.stringify(data, null, 4);
  } else if (/^[\[{]\n\t(?=\S)/.test(body)) {
    out = JSON.stringify(data, null, "\t");
  } else {
    throw new Error(
      "lexemes.json bicimi taninamadi (compact/indent2/indent4/tab disinda) — yazma iptal edildi, dosya degismedi."
    );
  }

  if (trailingNl) out += "\n";
  if (crlf) out = out.replace(/\n/g, "\r\n");
  if (hasBom) out = "\uFEFF" + out;
  return out;
}
