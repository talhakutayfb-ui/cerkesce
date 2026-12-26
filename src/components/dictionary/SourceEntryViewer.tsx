'use client';

import React, { useEffect, useState } from 'react';
import { Badge, Box, Card, Callout, Flex, Text } from '@radix-ui/themes';
import { BookOpen, ChevronDown, Info, Loader2 } from 'lucide-react';
import type { ResolvedLexemeSource } from '@/lib/normalizers/lexemeProvenanceResolver';
import { isValidYear, stripInvalidYearLabels } from '@/lib/paylasimGorseli';
import { RadixAccordionSection } from '@/components/ui/radix';

interface SourceBibliographyDTO {
  sourceId: string | null;
  file: string | null;
  title: string;
  originalTitle: string | null;
  author: string | null;
  editor: string | null;
  publisher: string | null;
  year: string | null;
  sourceLanguage: string | null;
  targetLanguage: string | null;
  dialectLabel: string | null;
  totalWords: number | null;
}

interface SourceEntryMatch {
  headword: string;
  definitions: string[];
  partOfSpeech?: string;
  synonyms?: string[];
  redirect?: string;
  targetLanguage?: string;
  multiGloss?: { tr?: string; en?: string; ru?: string };
}

interface SourceLookupResponse {
  ok: boolean;
  status: 'FOUND' | 'ENTRY_NOT_FOUND' | 'EXTERNAL_CATALOG_ONLY' | 'UNKNOWN_SOURCE';
  queryWord: string;
  bibliography: SourceBibliographyDTO | null;
  matches: SourceEntryMatch[];
  nonCanonicalNotice: string;
  message?: string;
}

export interface SourceEntryViewerProps {
  word: string;
  resolvedSources: ResolvedLexemeSource[];
  attestationCount?: number;
  sectionTitle?: string;
  defaultOpen?: boolean;
}

/**
 * AG-DICT-SOURCE-STORAGE-HYGIENE-085 / AG-DICT-SOURCE-ACCORDION-085A —
 * Radix UI Accordion ile varsayılan kapalı, salt okunur, tıklanabilir kaynak madde görüntüleyicisi.
 * Büyük JSON dosyalarını tarayıcıya indirmez; yalnızca `/api/sozluk/source` üzerinden tek madde ister.
 */
export function SourceEntryViewer({
  word,
  resolvedSources,
  attestationCount,
  sectionTitle = 'Sözlük Tanıklıkları',
  defaultOpen = false,
}: SourceEntryViewerProps) {
  const [sectionOpen, setSectionOpen] = useState<boolean>(defaultOpen);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [cache, setCache] = useState<Record<string, SourceLookupResponse>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setSectionOpen(defaultOpen);
    setOpenKey(null);
  }, [word, defaultOpen]);

  if (!resolvedSources.length) return null;

  const handleToggle = async (src: ResolvedLexemeSource) => {
    const key = src.key;
    if (openKey === key) {
      setOpenKey(null);
      return;
    }
    setOpenKey(key);
    const cacheId = `${word}|${key}`;
    if (cache[cacheId]) return;

    setLoadingKey(key);
    setErrors((prev) => {
      const next = { ...prev };
      delete next[cacheId];
      return next;
    });

    try {
      const params = new URLSearchParams({ word });
      if (src.file) params.set('file', src.file);
      params.set('label', src.rawLabel || src.title);

      const res = await fetch(`/api/sozluk/source?${params.toString()}`);
      const data = (await res.json()) as SourceLookupResponse;
      if (!res.ok && data?.status !== 'UNKNOWN_SOURCE') {
        throw new Error(data?.message || `HTTP ${res.status}`);
      }
      setCache((prev) => ({ ...prev, [cacheId]: data }));
    } catch {
      setErrors((prev) => ({
        ...prev,
        [cacheId]: 'Kaynak madde şu anda yüklenemedi. Lütfen tekrar deneyin.',
      }));
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <section className="min-w-0 overflow-hidden" aria-label={sectionTitle}>
      <Card size="1" variant="surface" className="min-w-0 overflow-hidden">
        <RadixAccordionSection
          value="sources"
          open={sectionOpen}
          onOpenChange={setSectionOpen}
          triggerClassName="rounded-lg px-2 py-2 hover:bg-[var(--gray-3)]"
          contentClassName="pt-1"
          trigger={
            <Flex align="center" justify="between" gap="2" wrap="wrap" className="min-w-0 flex-1">
              <Flex align="center" gap="2" className="min-w-0">
                <BookOpen size={16} className="shrink-0 text-[var(--indigo-9)]" aria-hidden="true" />
                <Text as="span" size="3" weight="bold" className="min-w-0 break-words">
                  {sectionTitle}
                </Text>
              </Flex>
              <Flex align="center" gap="1.5" wrap="wrap" className="min-w-0">
                <Badge size="1" color="indigo" variant="soft" highContrast>
                  {resolvedSources.length} kaynak sözlük
                </Badge>
                {typeof attestationCount === 'number' && attestationCount > resolvedSources.length && (
                  <Badge size="1" color="gray" variant="soft">
                    {attestationCount} tanıklık
                  </Badge>
                )}
              </Flex>
            </Flex>
          }
        >
          <Flex direction="column" gap="1" className="min-w-0 border-t border-[var(--gray-5)] pt-1">
            {resolvedSources.map((src) => {
              const isOpen = openKey === src.key;
              const cacheId = `${word}|${src.key}`;
              const data = cache[cacheId];
              const isLoading = loadingKey === src.key;
              const errorMsg = errors[cacheId];
              const cleanTitle = stripInvalidYearLabels(src.title);
              const validYear = isValidYear(src.year) ? String(src.year).trim() : null;

              return (
                <Box key={src.key} className="min-w-0 overflow-hidden border-b border-[var(--gray-5)] last:border-b-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      void handleToggle(src);
                    }}
                    className="flex w-full min-w-0 items-center justify-between gap-2 rounded-lg px-2 py-2 text-left transition hover:bg-[var(--gray-3)] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    <Flex wrap="wrap" align="center" gap="2" className="min-w-0 flex-1 text-xs">
                      <Text weight="bold" className="min-w-0 break-words">{cleanTitle}</Text>
                      {src.author && (
                        <Text color="gray" className="min-w-0 break-words">
                          {src.author}{validYear ? ` (${validYear})` : ''}
                        </Text>
                      )}
                      {!src.author && validYear && <Text color="gray">({validYear})</Text>}
                      {src.dialectLabel && (
                        <Badge size="1" color="indigo" variant="soft">
                          {src.dialectLabel}
                        </Badge>
                      )}
                    </Flex>
                    <ChevronDown
                      size={14}
                      className={`shrink-0 text-[var(--gray-10)] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <Box px="3" pb="3" pt="1" className="min-w-0 overflow-hidden space-y-2 text-xs">
                      {isLoading && (
                        <Flex align="center" gap="2" className="text-[var(--gray-11)]">
                          <Loader2 size={14} className="shrink-0 animate-spin" aria-hidden="true" />
                          <Text size="1">Kaynak madde getiriliyor...</Text>
                        </Flex>
                      )}

                      {errorMsg && (
                        <Callout.Root size="1" color="red" variant="soft" role="alert">
                          <Callout.Text className="break-words">{errorMsg}</Callout.Text>
                        </Callout.Root>
                      )}

                      {!isLoading && data && (
                        <>
                          {data.bibliography && (
                            <Flex wrap="wrap" align="center" gap="1.5" className="min-w-0 text-[var(--gray-11)]">
                              {data.bibliography.sourceLanguage && data.bibliography.targetLanguage && (
                                <Badge size="1" color="gray" variant="outline" className="font-mono">
                                  {data.bibliography.sourceLanguage.toUpperCase()}→{data.bibliography.targetLanguage.toUpperCase()}
                                </Badge>
                              )}
                              {data.bibliography.dialectLabel && (
                                <Badge size="1" color="indigo" variant="soft">
                                  {data.bibliography.dialectLabel}
                                </Badge>
                              )}
                              {data.bibliography.totalWords !== null && (
                                <Text size="1" color="gray">
                                  Katalog: {data.bibliography.totalWords.toLocaleString('tr-TR')} madde
                                </Text>
                              )}
                              {data.bibliography.originalTitle && (
                                <Text size="1" color="gray" className="w-full min-w-0 break-words">
                                  Özgün ad: {data.bibliography.originalTitle}
                                </Text>
                              )}
                            </Flex>
                          )}

                          {data.status === 'FOUND' && data.matches.length > 0 && (
                            <Box className="min-w-0 overflow-hidden space-y-2 rounded-lg border border-[var(--gray-6)] bg-[var(--gray-2)] p-2.5">
                              {data.matches.map((m, i) => {
                                const isRtl = m.targetLanguage === 'ar';
                                return (
                                  <Box key={`${m.headword}-${i}`} className="min-w-0 space-y-1">
                                    <Flex align="center" gap="2" wrap="wrap" className="min-w-0">
                                      <Text size="2" weight="bold" className="break-words">{m.headword}</Text>
                                      {m.partOfSpeech && (
                                        <Badge size="1" color="gray" variant="soft">{m.partOfSpeech}</Badge>
                                      )}
                                      {m.targetLanguage && (
                                        <Badge size="1" color="sky" variant="outline" className="font-mono">
                                          {m.targetLanguage.toUpperCase()}
                                        </Badge>
                                      )}
                                    </Flex>
                                    {m.definitions.length > 0 ? (
                                      <ul className="space-y-1 pl-3 list-disc" dir={isRtl ? 'rtl' : 'ltr'}>
                                        {m.definitions.map((d, di) => (
                                          <li key={di} className="break-words text-[var(--gray-12)]">
                                            {d}
                                          </li>
                                        ))}
                                      </ul>
                                    ) : (
                                      <Text size="1" color="gray" className="italic">
                                        Bu kaynak kaydında tanım metni bulunmuyor.
                                      </Text>
                                    )}
                                    {m.synonyms && m.synonyms.length > 0 && (
                                      <Text size="1" color="gray" className="break-words">
                                        Eşanlamlılar: {m.synonyms.join(', ')}
                                      </Text>
                                    )}
                                  </Box>
                                );
                              })}
                            </Box>
                          )}

                          {data.status !== 'FOUND' && (
                            <Callout.Root size="1" color="amber" variant="soft">
                              <Callout.Icon>
                                <Info size={13} aria-hidden="true" />
                              </Callout.Icon>
                              <Callout.Text className="break-words">
                                {data.message || 'Kaynak kaydı görüntülenemedi.'}
                              </Callout.Text>
                            </Callout.Root>
                          )}

                          <Text size="1" color="gray" className="block break-words italic">
                            {data.nonCanonicalNotice}
                          </Text>
                        </>
                      )}
                    </Box>
                  )}
                </Box>
              );
            })}
          </Flex>
        </RadixAccordionSection>
      </Card>
    </section>
  );
}

export default SourceEntryViewer;
