import fs from "fs";
import path from "path";

export interface SyncWordFamiliesOptions {
  createMissing?: boolean;
  normalizeSchema?: boolean;
  cacheSyncOnly?: boolean;
  stripFrequencies?: boolean;
  fixProductivityExceptions?: boolean;
  dryRun?: boolean;
  backupDir?: string | null;
}

export interface SyncWordFamiliesSummary {
  changed: boolean;
  updatedCount: number;
  schemaNormalized: string[];
  conceptDriftFixed: number;
  totalLexemesFixed: number;
  lemmaCountFixed: number;
  lexemeIdsFixed: number;
  frequenciesStripped: number;
  productivityExceptionsFixed: number;
}

const FAMILIES_ONLY_KEYS = ["kind", "rootCount", "lexemeCount", "corpusFrequency", "dialects"] as const;

function isPlainObject(v: unknown): v is Record<string, any> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function sameUnorderedUniqueStrings(prev: unknown, nextSortedUnique: string[]): boolean {
  if (!Array.isArray(prev)) return false;
  if (prev.length !== nextSortedUnique.length) return false;
  const seen = new Set<string>();
  const target = new Set(nextSortedUnique);
  for (const item of prev) {
    if (typeof item !== "string") return false;
    if (!target.has(item) || seen.has(item)) return false;
    seen.add(item);
  }
  return seen.size === target.size;
}

/**
 * lexemes.json degistiginde ilgili ailelerin lexemeIds, conceptIds, productivity ve guvenli rootId/rootForm'unu gunceller.
 * ADR-GOV-018 uyarinca word_families.json icin tek yetkili yazim hattidir.
 */
export function syncWordFamiliesFromLexemes(
  lexemes: any[],
  targetFamilyIds?: Iterable<string>,
  options?: SyncWordFamiliesOptions,
): SyncWordFamiliesSummary {
  const summary: SyncWordFamiliesSummary = {
    changed: false,
    updatedCount: 0,
    schemaNormalized: [],
    conceptDriftFixed: 0,
    totalLexemesFixed: 0,
    lemmaCountFixed: 0,
    lexemeIdsFixed: 0,
    frequenciesStripped: 0,
    productivityExceptionsFixed: 0,
  };
  try {
    const lingDir = path.join(process.cwd(), "public", "data", "linguistic");
    const famPath = path.join(lingDir, "word_families.json");
    if (!fs.existsSync(famPath)) return summary;
    const filterSet = targetFamilyIds ? new Set(Array.from(targetFamilyIds).filter(Boolean)) : null;
    if (filterSet && filterSet.size === 0) return summary;

    const famRaw = fs.readFileSync(famPath, "utf-8");
    const famParsed = JSON.parse(famRaw.replace(/^\uFEFF/, ""));
    const isArray = Array.isArray(famParsed);
    const families: any[] = isArray ? famParsed : famParsed.families ?? [];

    const rootById = new Map<string, any>();
    const rootsPath = path.join(lingDir, "roots.json");
    if (fs.existsSync(rootsPath)) {
      const rParsed = JSON.parse(fs.readFileSync(rootsPath, "utf-8").replace(/^\uFEFF/, ""));
      const rList = Array.isArray(rParsed) ? rParsed : rParsed.roots ?? [];
      for (const r of rList) if (r?.id) rootById.set(String(r.id), r);
    }

    const membersByFam = new Map<string, any[]>();
    for (const l of lexemes) {
      const fid = l?.wordFamilyId;
      if (!fid) continue;
      if (filterSet && !filterSet.has(fid)) continue;
      if (!membersByFam.has(fid)) membersByFam.set(fid, []);
      membersByFam.get(fid)!.push(l);
    }

    let changed = false;
    for (let idx = 0; idx < families.length; idx++) {
      const f = families[idx];
      const fid = String(f?.id || "");
      if (!fid) continue;
      if (filterSet && !filterSet.has(fid)) continue;

      const members = membersByFam.get(fid) || [];
      const nextLexIds = Array.from(new Set(members.map((m) => String(m.id || "")).filter(Boolean)));
      const nextConceptIds = Array.from(
        new Set(
          members
            .map((m) => (typeof m.conceptId === "string" ? m.conceptId.trim() : ""))
            .filter(Boolean),
        ),
      ).sort();
      const realLemmaCount = members.filter((m) => m.isLemma === true).length;

      let familyChanged = false;

      // Sema hijyeni (yalnizca normalizeSchema aciksa ve kayit families.json anahtarlari tasiyorsa)
      const hasFamiliesSchemaKeys =
        Boolean(options?.normalizeSchema) && FAMILIES_ONLY_KEYS.some((k) => k in f);

      if (hasFamiliesSchemaKeys) {
        const candidateRoots: string[] = [];
        if (Array.isArray(f.rootIds)) {
          for (const rid of f.rootIds) {
            if (typeof rid === "string" && rootById.has(rid)) candidateRoots.push(rid);
          }
        }
        if (typeof f.rootId === "string" && rootById.has(f.rootId) && !candidateRoots.includes(f.rootId)) {
          candidateRoots.push(f.rootId);
        }
        const resolvedRootId = candidateRoots[0];
        const resolvedRootForm = resolvedRootId
          ? String(rootById.get(resolvedRootId)?.form || "").trim()
          : "";
        const preservedCorpusFreq = typeof f.corpusFrequency === "number" ? f.corpusFrequency : 0;
        const morphemeIds = Array.from(
          new Set(
            members.flatMap((m) =>
              Array.isArray(m?.derivation?.morphemeIds)
                ? m.derivation.morphemeIds.filter((id: unknown): id is string => typeof id === "string" && id.trim().length > 0)
                : [],
            ),
          ),
        ).sort();

        const normalizedEntry: Record<string, any> = {
          id: fid,
          ...(resolvedRootId ? { rootId: resolvedRootId } : {}),
          ...(resolvedRootForm ? { rootForm: resolvedRootForm } : {}),
          conceptIds: nextConceptIds,
          morphemeIds,
          lexemeIds: nextLexIds,
          productivity: {
            totalLexemes: members.length,
            ...(options?.stripFrequencies ? {} : { corpusFrequency: preservedCorpusFreq }),
          },
        };
        families[idx] = normalizedEntry;
        summary.schemaNormalized.push(fid);
        summary.updatedCount += 1;
        changed = true;
        continue;
      }

      if (!sameUnorderedUniqueStrings(f.lexemeIds, nextLexIds)) {
        f.lexemeIds = nextLexIds;
        summary.lexemeIdsFixed += 1;
        familyChanged = true;
      }

      if (!options?.cacheSyncOnly) {
        if (!f.rootId || !rootById.has(String(f.rootId))) {
          const counts = new Map<string, number>();
          for (const m of members) {
            for (const rid of m.rootIds || []) {
              if (rootById.has(rid)) counts.set(rid, (counts.get(rid) || 0) + 1);
            }
          }
          let best: string | null = null;
          let bestCnt = 0;
          counts.forEach((c, rid) => {
            if (c > bestCnt) {
              bestCnt = c;
              best = rid;
            }
          });
          const resolved = best && bestCnt >= 3 && members.length > 0 && bestCnt / members.length >= 0.5 ? best : null;
          if ((f.rootId ?? null) !== resolved) {
            f.rootId = resolved;
            familyChanged = true;
          }
        }

        if (f.rootId && rootById.has(String(f.rootId)) && !f.rootForm) {
          const rf = String(rootById.get(String(f.rootId))?.form || "").trim();
          if (rf) {
            f.rootForm = rf;
            familyChanged = true;
          }
        }
      }

      if (!sameUnorderedUniqueStrings(f.conceptIds, nextConceptIds)) {
        f.conceptIds = nextConceptIds;
        summary.conceptDriftFixed += 1;
        familyChanged = true;
      }

      if (options?.fixProductivityExceptions && "productivity" in f && !isPlainObject(f.productivity)) {
        f.productivity = { totalLexemes: members.length };
        summary.productivityExceptionsFixed += 1;
        familyChanged = true;
      } else if (isPlainObject(f.productivity)) {
        if ("totalLexemes" in f.productivity && f.productivity.totalLexemes !== members.length) {
          f.productivity.totalLexemes = members.length;
          summary.totalLexemesFixed += 1;
          familyChanged = true;
        }
        if ("lemmaCount" in f.productivity && f.productivity.lemmaCount !== realLemmaCount) {
          f.productivity.lemmaCount = realLemmaCount;
          summary.lemmaCountFixed += 1;
          familyChanged = true;
        }
        if (options?.fixProductivityExceptions) {
          if ("lexemeCount" in f.productivity) {
            delete f.productivity.lexemeCount;
            summary.productivityExceptionsFixed += 1;
            familyChanged = true;
          }
          if ("conceptCount" in f.productivity) {
            delete f.productivity.conceptCount;
            summary.productivityExceptionsFixed += 1;
            familyChanged = true;
          }
        }
        if (options?.stripFrequencies) {
          if ("corpusFrequency" in f.productivity) {
            delete f.productivity.corpusFrequency;
            summary.frequenciesStripped += 1;
            familyChanged = true;
          }
          if ("mostFrequentLexemeId" in f.productivity) {
            delete f.productivity.mostFrequentLexemeId;
            summary.frequenciesStripped += 1;
            familyChanged = true;
          }
        }
      }

      if (familyChanged) {
        summary.updatedCount += 1;
        changed = true;
      }
    }

    summary.changed = changed;
    if (!changed || options?.dryRun) return summary;

    if (options?.backupDir !== null) {
      const bakDir = typeof options?.backupDir === "string" ? options.backupDir : path.join(lingDir, "_backups");
      fs.mkdirSync(bakDir, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      fs.writeFileSync(path.join(bakDir, `word_families_${stamp}.json`), famRaw, "utf-8");
    }

    const out = isArray ? families : { ...famParsed, families };
    const isCompact = !famRaw.trimEnd().includes("\n");
    const serialized = isCompact ? JSON.stringify(out) : JSON.stringify(out, null, 2) + "\n";
    fs.writeFileSync(famPath, serialized, "utf-8");
    return summary;
  } catch (e) {
    console.error("syncWordFamiliesFromLexemes hatasi:", e);
    return summary;
  }
}