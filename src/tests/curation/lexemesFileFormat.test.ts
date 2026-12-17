import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { serializeLexemesPreservingFormat } from "@/lib/curation/lexemesFileFormat";

describe("serializeLexemesPreservingFormat", () => {
  it("preserves compact formatting when data is modified", () => {
    const original = [{ id: "L-1", form: "а", notes: "" }];
    const raw = JSON.stringify(original);
    const modified = [{ id: "L-1", form: "а", notes: "güncellendi" }];

    const out = serializeLexemesPreservingFormat(modified, raw);
    expect(out).toBe(JSON.stringify(modified));
    expect(out.includes("\n")).toBe(false);
  });

  it("preserves 2-space indent formatting when data is modified", () => {
    const original = [{ id: "L-1", form: "а" }];
    const raw = JSON.stringify(original, null, 2);
    const modified = [{ id: "L-1", form: "а", meaning: "anlam" }];

    const out = serializeLexemesPreservingFormat(modified, raw);
    expect(out).toBe(JSON.stringify(modified, null, 2));
  });

  it("preserves UTF-8 BOM, CRLF line endings, and trailing newline", () => {
    const original = { lexemes: [{ id: "L-1", form: "а" }] };
    const raw = "\uFEFF" + JSON.stringify(original, null, 2).replace(/\n/g, "\r\n") + "\r\n";
    const modified = { lexemes: [{ id: "L-1", form: "б" }] };

    const out = serializeLexemesPreservingFormat(modified, raw);
    expect(out.startsWith("\uFEFF")).toBe(true);
    expect(out.endsWith("\r\n")).toBe(true);
    expect(out.slice(1).split("\n").every((line, idx, arr) => idx === arr.length - 1 || line.endsWith("\r"))).toBe(true);
    expect(JSON.parse(out.replace(/^\uFEFF/, ""))).toEqual(modified);
  });

  it("throws an explicit error on unrecognized indentation", () => {
    const oddRaw = '[\n   { "id": "L-1" }\n]';
    expect(() => serializeLexemesPreservingFormat([{ id: "L-1" }], oddRaw)).toThrow(/bicimi taninamadi/);
  });

  it("serializes live lexemes.json in-memory after mutation without throwing", () => {
    const lexPath = path.join(process.cwd(), "public", "data", "linguistic", "lexemes.json");
    if (!fs.existsSync(lexPath)) return;
    const raw = fs.readFileSync(lexPath, "utf-8");
    const parsed = JSON.parse(raw.replace(/^\uFEFF/, ""));
    const list = Array.isArray(parsed) ? parsed : parsed.lexemes;
    expect(Array.isArray(list) && list.length > 0).toBe(true);

    const mutatedFirst = { ...list[0], notes: `${list[0].notes || ""} [test]`.trim() };
    const mutatedList = [mutatedFirst, ...list.slice(1)];
    const outPayload = Array.isArray(parsed) ? mutatedList : { ...parsed, lexemes: mutatedList };
    const out = serializeLexemesPreservingFormat(outPayload, raw);
    expect(out.length).toBeGreaterThan(100);
    expect(out.startsWith("[\n  {") || out.startsWith("[{")).toBe(true);
  });
});
