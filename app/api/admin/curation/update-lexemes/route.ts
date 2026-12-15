import { verifyCurationAccess } from '@/lib/security/curationGuard';
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { scheduleReportRefresh } from "@/infra/governance/reportRefresh";
import { serializeLexemesPreservingFormat } from "@/lib/curation/lexemesFileFormat";
import { syncWordFamiliesFromLexemes } from "@/lib/curation/syncWordFamilies";

const LEX_PATH = path.join(process.cwd(), "public/data/linguistic/lexemes.json");

function sha256Hex(buf: Buffer): string {
  return crypto.createHash("sha256").update(buf).digest("hex").toUpperCase();
}

export async function POST(req: Request) {
  const denied = await verifyCurationAccess(req);
  if (denied) return denied;
  try {
    const body = (await req.json()) as {
      updates?: Array<{ id: string; patch: Record<string, unknown> }>;
      expectedHash?: string;
      confirmStructural?: boolean;
    };

    const updates = body.updates ?? [];
    if (!updates.length) {
      return NextResponse.json({ success: false, ok: false, error: "Güncellenecek satır yok." }, { status: 400 });
    }

    const rawBuf = fs.readFileSync(LEX_PATH);
    const currentHash = sha256Hex(rawBuf);

    // Dışarıdan (Python vb.) dosya değiştiyse ezilmesini önle
    if (body.expectedHash && body.expectedHash.toUpperCase() !== currentHash) {
      return NextResponse.json(
        {
          success: false,
          ok: false,
          error: "Dosya diskte değişmiş (hash uyuşmuyor). Sayfayı yenileyip tekrar deneyin.",
        },
        { status: 409 }
      );
    }

    const rawText = rawBuf.toString("utf-8").replace(/^\uFEFF/, "");
    const data = JSON.parse(rawText);
    const isArray = Array.isArray(data);
    const list: any[] = isArray ? data : data.lexemes ?? [];
    const byId = new Map(list.map((x: any) => [String(x.id), x]));

    const errors: Array<{ id: string; error: string }> = [];
    const oldFamById = new Map<string, string>();
    for (const u of updates) {
      const r0 = byId.get(String(u.id));
      if (r0) oldFamById.set(String(u.id), String(r0.wordFamilyId || ""));
    }

    const updatedRecords: any[] = [];

    for (const u of updates) {
      const id = String(u.id);
      const rec = byId.get(id);
      if (!rec) {
        errors.push({ id, error: "ID bulunamadı" });
        continue;
      }

      const patch = u.patch || {};
      const trCand = (patch as any).tr ?? (patch as any).translations?.tr;
      if (typeof trCand === "string" && /[A-Za-zçğıöşüÇĞİÖŞÜ]\?[A-Za-zçğıöşüÇĞİÖŞÜ]/.test(trCand)) {
        errors.push({ id, error: "tr içinde kodlama (?) hatası var" });
        continue;
      }

      const litCand = (patch as any).literalMeaning;
      if (typeof litCand === "string" && String(litCand).replace(/<<[^>]+>>/g, "").includes("<")) {
        errors.push({ id, error: "literalMeaning içinde HTML etiketi var" });
        continue;
      }

      for (const [k, v] of Object.entries(patch)) {
        if (k === "translations" && v && typeof v === "object") {
          rec.translations = {
            ...(rec.translations || {}),
            ...(v as Record<string, unknown>),
          };
        } else if (k === "dialectVariants" && v && typeof v === "object" && !Array.isArray(v)) {
          const curDv =
            rec.dialectVariants && typeof rec.dialectVariants === "object" && !Array.isArray(rec.dialectVariants)
              ? rec.dialectVariants
              : {};
          rec.dialectVariants = {
            ...curDv,
            ...(v as Record<string, unknown>),
          };
        } else if (k === "tr" && typeof v === "string") {
          rec.translations = { ...(rec.translations || {}), tr: v };
        } else {
          rec[k] = v;
        }
      }

      updatedRecords.push(rec);
    }

    if (!updatedRecords.length) {
      return NextResponse.json(
        { success: false, ok: false, error: errors[0]?.error || "Kayıt güncellenemedi.", errors },
        { status: 400 }
      );
    }

    const affectedFamIds = new Set<string>();
    for (const u of updates) {
      const nid = String(u.id);
      const newFam = String((u.patch as any)?.wordFamilyId || "");
      const oldFam = oldFamById.get(nid) || "";
      if (oldFam) affectedFamIds.add(oldFam);
      if (newFam) affectedFamIds.add(newFam);
    }

    // Yedek al ve yaz
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const bak = LEX_PATH + ".bak-" + stamp;
    fs.copyFileSync(LEX_PATH, bak);

    const out = isArray ? list : { ...data, lexemes: list };
    // ADR-GOV-018: lexemes.json okunan bicimle (compact/indent2 varyantlari) yazilir
    const outStr = serializeLexemesPreservingFormat(out, rawText);
    const outBuf = Buffer.from(outStr, "utf-8");
    fs.writeFileSync(LEX_PATH, outBuf);
    // ADR-GOV-018: word_families.json yalnizca syncWordFamiliesFromLexemes ile turetilir
    syncWordFamiliesFromLexemes(list, affectedFamIds);

    // ADR-GOV-016 Seçenek C: veri değişti — governance raporları arka planda yenilenir
    scheduleReportRefresh();

    const newHash = sha256Hex(outBuf);

    return NextResponse.json({
      success: true,
      ok: true,
      dryRun: false,
      applied: updatedRecords.length,
      failed: errors.length,
      errors,
      lexemes: updatedRecords,
      hash: newHash,
      backup: bak,
      note: "commit terminalden",
    });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, ok: false, error: e?.message ?? "Sunucu hatası" },
      { status: 500 }
    );
  }
}