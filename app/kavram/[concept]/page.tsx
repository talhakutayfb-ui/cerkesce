/**
 * Kavram Detay (Concept Explorer MVP) — TASK-004 + TASK-005
 *
 * Kanonik rota: /kavram/[conceptId]
 * Veri kaynağı: ConceptExplorerService (concepts.json SSOT + lexemes.json).
 * Mimari: CONCEPT_EXPLORER_ARCHITECTURE.md (REV-1 stats, REV-2 root/family
 * nesneleri, TASK-005 Lehçeler Arası).
 * Tasarım: Radix Themes — KelimeKarti / KelimeDetayDrawer ile aynı dil.
 * Eski sürüm koyu Tailwind sınıfları kullanıyordu, açık temada silik
 * görünüyordu; bu sürüm Radix ile temaya uyumlu.
 */
import React from 'react';
import Link from 'next/link';
import {
  Badge,
  Box,
  Card,
  Container,
  Flex,
  Grid,
  Heading,
  Progress,
  Section,
  Table,
  Text,
} from '@radix-ui/themes';
import { getConceptExplorer } from '@/domain/concept/ConceptExplorerService';
import { getConceptDisplayNameTr } from '@/domain/concept/ConceptRegistry';
import type { ConceptExplorerDTO, DialectDistributionItem } from '@/domain/concept/ConceptExplorerDTO';
import { ConceptGraphCanvas } from '@/ui/components/discovery/ConceptGraphCanvas';
import type { CytoscapeElementData } from '@/ui/components/discovery/ConceptGraphCanvas';
/** Level 1C - relatedConcepts tip etiketleri (ConceptExplorerDTO). */
const RELATED_TYPE_LABELS: Record<string, string> = {
  same_concept_group: 'Ayni kavram grubu',
  antonym: 'Zit anlam',
  related: 'Iliskili kavram',
  semantic_field: 'Anlam alani',
  dialect_variant: 'Lehce varyanti',
};

interface PageProps {
  params: Promise<{ concept: string }>;
}

function dialectBadgeColor(d: string): 'blue' | 'green' | 'amber' | 'gray' {
  if (d === 'KBD') return 'blue';
  if (d === 'ADY') return 'green';
  if (d === 'COMMON') return 'amber';
  return 'gray';
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card variant="surface">
      <Text
        as="div"
        size="1"
        weight="medium"
        color="gray"
        style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}
      >
        {label}
      </Text>
      <Text as="div" size="5" weight="bold" mt="1">
        {value}
      </Text>
    </Card>
  );
}

function DialectRow({ item }: { item: DialectDistributionItem }) {
  const pct = Math.round(item.ratio * 100);
  const color = item.dialect === 'KBD' ? 'blue' : item.dialect === 'ADY' ? 'green' : 'amber';
  return (
    <Flex align="center" gap="3">
      <Text size="2" weight="medium" style={{ width: 64 }}>
        {item.dialect}
      </Text>
      <Box style={{ flex: 1 }}>
        <Progress value={pct} color={color} />
      </Box>
      <Text size="1" color="gray" style={{ width: 116, textAlign: 'right' }}>
        {item.lexemeCount} leksem · %{pct}
      </Text>
    </Flex>
  );
}

function toCytoscapeData(graph: NonNullable<ConceptExplorerDTO['graph']>): CytoscapeElementData {
  const relMap: Record<string, string> = {
    HAS_LEXEME: 'CHILD',
    HAS_ROOT: 'ROOT',
    HAS_FAMILY: 'ROOT',
    FAMILY_HAS_ROOT: 'ROOT',
    HAS_HYPERNYM: 'HIERARCHY',
    HAS_HYPONYM: 'HIERARCHY',
  };
  return {
    nodes: graph.nodes.map((n) => ({
      data: { id: n.id, label: n.label, nodeType: n.nodeType, dialect: n.dialect, ...(n.evidence ? { evidence: n.evidence } : {}) },
    })),
    edges: graph.edges.map((e) => ({
      data: { source: e.source, target: e.target, relationType: relMap[e.relation] ?? 'CHILD' },
    })),
  };
}

export default async function KavramDetailPage({ params }: PageProps) {
  const { concept } = await params;
  const conceptId = decodeURIComponent(concept).trim().toUpperCase();
  const dto: ConceptExplorerDTO = getConceptExplorer(conceptId);

  return (
    <Container size="3" py="6">
      {/* Geri dönüş */}
      <Link href="/kavramlar" style={{ textDecoration: 'none' }}>
        <Text size="2" color="gray">
          ← Kavramlar
        </Text>
      </Link>

      {/* Başlık */}
      <Box mt="4" pb="5" style={{ borderBottom: '1px solid var(--gray-6)' }}>
        <Flex align="baseline" gap="3" wrap="wrap">
          <Heading size="8">{dto.title}</Heading>
          {dto.status === 'fallback' ? (
            <Badge color="amber" variant="soft">
              kayıt bulunamadı — kavram kataloğu kapsam genişletiliyor
            </Badge>
          ) : (
            <Badge color="green" variant="soft">
              aktif
            </Badge>
          )}
        </Flex>
        <Text as="div" size="2" color="gray" mt="1" style={{ fontFamily: 'monospace' }}>
          {dto.conceptId}
        </Text>
      </Box>

      {/* İstatistikler (REV-1) */}
      <Section size="1">
        <Grid columns={{ initial: '2', sm: '3', md: '6' }} gap="3">
          <StatCard label="Leksem" value={dto.stats.lexemeCount} />
          <StatCard label="Kök" value={dto.stats.rootCount} />
          <StatCard label="Aile" value={dto.stats.familyCount} />
          <StatCard label="Örnek" value={dto.stats.exampleCount} />
          <StatCard label="Eş anlamlı" value={dto.stats.synonymCount} />
          <StatCard label="Açıklama" value={`%${Math.round(dto.stats.explanationCoverage * 100)}`} />
        </Grid>
      </Section>

      {/* Kavram Grafiği */}
      {dto.graph && dto.graph.nodes.length > 0 && (
        <Section size="1">
          <Heading size="4" mb="3">
            Kavram Grafiği{' '}
            <Text size="2" color="gray" weight="regular">
              ({dto.graph.nodes.length} düğüm · {dto.graph.edges.length} kenar)
            </Text>
          </Heading>
          <ConceptGraphCanvas data={toCytoscapeData(dto.graph)} rootLabel={dto.title} defaultRelation="HIERARCHY" />
          {dto.graph.truncated && (
            <Text as="p" size="1" color="gray" mt="2">
              Grafik 100 leksem ile sınırlandı — tamamı gösterilmiyor.
            </Text>
          )}
        </Section>
      )}

      {/* Leksemler */}
      <Section size="1">
        <Heading size="4" mb="3">
          Leksemler{' '}
          <Text size="2" color="gray" weight="regular">
            ({dto.lexemes.length})
          </Text>
        </Heading>
        {dto.lexemes.length === 0 ? (
          <Card variant="surface">
            <Text size="2" color="gray">
              Bu kavram için henüz eşleştirilmiş kelime kaydı bulunamadı.
            </Text>
          </Card>
        ) : (
          <Flex direction="column" gap="2">
            {dto.lexemes.map((lx) => (
              <Card key={lx.id} variant="surface">
                <Flex align="baseline" gap="2" wrap="wrap">
                  <Link href={`/lexeme/${lx.id}`} style={{ textDecoration: 'none' }}>
                    <Text size="4" weight="bold">
                      {lx.lemma}
                    </Text>
                  </Link>
                  {lx.pos && (
                    <Badge variant="soft" color="gray">
                      {lx.pos}
                    </Badge>
                  )}
                  {lx.dialects.map((d) => (
                    <Badge key={d} variant="soft" color={dialectBadgeColor(d)}>
                      {d}
                    </Badge>
                  ))}
                </Flex>
                {lx.explanation && (
                  <Text as="p" size="2" color="gray" mt="1">
                    {lx.explanation}
                  </Text>
                )}
                {lx.example && (
                  <Text as="p" size="2" color="gray" mt="1" style={{ fontStyle: 'italic' }}>
                    {lx.example}
                  </Text>
                )}
              </Card>
            ))}
          </Flex>
        )}
      </Section>

      {/* Örnekler */}
      {dto.examples.length > 0 && (
        <Section size="1">
          <Heading size="4" mb="3">
            Örnekler{' '}
            <Text size="2" color="gray" weight="regular">
              ({dto.examples.length})
            </Text>
          </Heading>
          <Flex direction="column" gap="2">
            {dto.examples.map((ex, i) => (
              <Card key={i} variant="surface">
                <Text size="2" color="gray" style={{ fontStyle: 'italic' }}>
                  {ex}
                </Text>
              </Card>
            ))}
          </Flex>
        </Section>
      )}

      {/* Kökler (REV-2) */}
      <Section size="1">
        <Heading size="4" mb="3">
          Kökler{' '}
          <Text size="2" color="gray" weight="regular">
            ({dto.roots.length})
          </Text>
        </Heading>
        {dto.roots.length === 0 ? (
          <Text size="2" color="gray">
            Kayıt bulunamadı.
          </Text>
        ) : (
          <Flex gap="2" wrap="wrap">
            {dto.roots.map((r) => (
              <span key={r.id} title={r.id}>
                <Badge variant="soft" size="2">
                  {r.label}
                </Badge>
              </span>
            ))}
          </Flex>
        )}
      </Section>

      {/* Kelime Aileleri (REV-2) */}
      <Section size="1">
        <Heading size="4" mb="3">
          Kelime Aileleri{' '}
          <Text size="2" color="gray" weight="regular">
            ({dto.families.length})
          </Text>
        </Heading>
        {dto.families.length === 0 ? (
          <Text size="2" color="gray">
            Kayıt bulunamadı.
          </Text>
        ) : (
          <Flex gap="2" wrap="wrap">
            {dto.families.map((f) => (
              <span key={f.id} title={f.id}>
                <Badge variant="soft" size="2">
                  {f.label}
                </Badge>
              </span>
            ))}
          </Flex>
        )}
      </Section>

      {/* Kökenbilim */}
      {dto.etymology?.notes && (
        <Section size="1">
          <Heading size="4" mb="3">
            Kökenbilim
          </Heading>
          <Card variant="surface">
            <Text size="2" color="gray">
              {dto.etymology.notes}
            </Text>
          </Card>
        </Section>
      )}

      {/* Lehçe Dağılımı */}
      <Section size="1">
        <Heading size="4" mb="3">
          Lehçe Dağılımı
        </Heading>
        {dto.dialectDistribution.length === 0 ? (
          <Text size="2" color="gray">
            Kayıt bulunamadı.
          </Text>
        ) : (
          <Flex direction="column" gap="2">
            {dto.dialectDistribution.map((item) => (
              <DialectRow key={item.dialect} item={item} />
            ))}
          </Flex>
        )}
      </Section>

      {/* Lehçeler Arası (TASK-005) */}
      <Section size="1">
        <Heading size="4" mb="3">
          Lehçeler Arası{' '}
          <Text size="2" color="gray" weight="regular">
            ({dto.lexemes.length})
          </Text>
        </Heading>
        {dto.lexemes.length === 0 ? (
          <Text size="2" color="gray">
            Kayıt bulunamadı.
          </Text>
        ) : (
          <Table.Root variant="surface">
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeaderCell>Madde</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>KBD</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>ADY</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell />
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {dto.lexemes.map((lx) => {
                const hasKbd = lx.dialects.includes('KBD') || lx.dialects.includes('COMMON');
                const hasAdy = lx.dialects.includes('ADY') || lx.dialects.includes('COMMON');
                return (
                  <Table.Row key={lx.id}>
                    <Table.Cell>
                      <Link href={`/lexeme/${lx.id}`} style={{ textDecoration: 'none' }}>
                        <Text weight="bold">{lx.lemma}</Text>
                      </Link>
                    </Table.Cell>
                    <Table.Cell>
                      {hasKbd ? <Text color="green">✓</Text> : <Text color="gray">—</Text>}
                    </Table.Cell>
                    <Table.Cell>
                      {hasAdy ? <Text color="green">✓</Text> : <Text color="gray">—</Text>}
                    </Table.Cell>
                    <Table.Cell>
                      <Link
                        href={`/dialect-search?q=${encodeURIComponent(lx.lemma)}`}
                        style={{ textDecoration: 'none' }}
                      >
                        <Text size="2" color="blue">
                          Lehçede Ara →
                        </Text>
                      </Link>
                    </Table.Cell>
                  </Table.Row>
                );
              })}
            </Table.Body>
          </Table.Root>
        )}
      </Section>

      {/* Eş anlamlılar */}
      {dto.synonyms.length > 0 && (
        <Section size="1">
          <Heading size="4" mb="3">
            Eş Anlamlılar{' '}
            <Text size="2" color="gray" weight="regular">
              ({dto.synonyms.length})
            </Text>
          </Heading>
          <Flex gap="2" wrap="wrap">
            {dto.synonyms.map((s) => (
              <Badge key={s} variant="soft" size="2">
                {s}
              </Badge>
            ))}
          </Flex>
        </Section>
      )}
      {/* TASK-CEFR-UI-002 — Ata Yolları: taxonomy_v2 kenarlarından hesaplanan
          yukarı yönlü zincirler (kök → ... → en yakın üst). Çoklu ebeveyn ayrı
          yollar; ilişkisiz kavramda bölüm render edilmez (sahte yol yok). */}
      {dto.hierarchy?.ancestorPaths && dto.hierarchy.ancestorPaths.length > 0 && (
        <Section size="1">
          <Heading size="4" mb="3">
            Ata Yolları{' '}
            <Text size="2" color="gray" weight="regular">
              ({dto.hierarchy.ancestorPaths.length} yol · kanıtlı is_a)
            </Text>
          </Heading>
          <Flex direction="column" gap="2">
            {dto.hierarchy.ancestorPaths.map((path, pathIndex) => (
              <Flex key={`path-${pathIndex}`} align="center" gap="1" wrap="wrap">
                {path.map((h, i) => (
                  <React.Fragment key={`path-${pathIndex}-${h.conceptId}`}>
                    {i > 0 && (
                      <Text size="1" color="gray">
                        ›
                      </Text>
                    )}
                    <Link
                      href={`/kavram/${encodeURIComponent(h.conceptId)}`}
                      style={{ textDecoration: 'none' }}
                    >
                      <Badge
                        variant="soft"
                        size="2"
                        color="indigo"
                        title={h.source ? `${h.conceptId} · ${h.source}` : h.conceptId}
                      >
                        {h.label || h.conceptId}
                      </Badge>
                    </Link>
                  </React.Fragment>
                ))}
                <Text size="1" color="gray">
                  ›
                </Text>
                <Badge variant="solid" size="2" color="violet">
                  {dto.title}
                </Badge>
              </Flex>
            ))}
          </Flex>
        </Section>
      )}
      {/* TASK-CEFR-UI-003 — Dil Öğrenme Düzeyi (CEFR): kavramın pedagojik niteliği.
          Salt-okunur türetim; taksonomik üst kavram DEĞİLDİR. Kayıt yoksa bölüm
          render edilmez (sahte düzey yok); tüm düzeyler ve temalar korunur. */}
      {dto.cefr && dto.cefr.length > 0 && (() => {
        const byLevel = new Map<string, { cefrIds: string[]; sections: string[] }>();
        for (const badge of dto.cefr) {
          const entry = byLevel.get(badge.level) ?? { cefrIds: [], sections: [] };
          if (badge.cefrId) entry.cefrIds.push(badge.cefrId);
          if (badge.section && !entry.sections.includes(badge.section)) entry.sections.push(badge.section);
          byLevel.set(badge.level, entry);
        }
        const levelColor = (level: string): 'green' | 'blue' | 'purple' =>
          level.startsWith('A') ? 'green' : level.startsWith('B') ? 'blue' : 'purple';
        return (
          <Section size="1">
            <Heading size="4" mb="3">
              Dil Öğrenme Düzeyi{' '}
              <Text size="2" color="gray" weight="regular">
                (CEFR · {dto.cefr.length} kayıt)
              </Text>
            </Heading>
            <Flex gap="2" wrap="wrap" align="center">
              <Text size="2" color="gray">CEFR:</Text>
              {[...byLevel.entries()].map(([level, entry]) => (
                <Badge
                  key={level}
                  variant="soft"
                  size="2"
                  color={levelColor(level)}
                  title={`Düzey ${level}${entry.sections.length ? ` · ${entry.sections.join(', ')}` : ''}${
                    entry.cefrIds.length ? ` · Tema: ${entry.cefrIds.join(', ')}` : ''
                  } · Kaynak: pedagojik CEFR envanteri`}
                >
                  {level}
                </Badge>
              ))}
            </Flex>
            {dto.cefr.some((b) => b.isCrossLevelRepeat) && (
              <Text as="p" size="1" color="gray" mt="2">
                Bu kavram birden fazla düzeyde karşılık bulur (cross-level tekrar); tüm kayıtlar korunur.
              </Text>
            )}
            {/* TASK-CEFR-UI-004 — taksonomi dışı pedagojik durum: yalnızca gerçek
                taxonomyStatus/taxonomyExclusionReason alanlarıyla gösterilir.
                Taksonomi dışı olmak ≠ kavram eksik: kavram kayıtlıdır, yalnızca
                IS-A hiyerarşisine dahil edilmez (kanonik conceptId bağlantısı ayrıdır). */}
            {(() => {
              const nonTax = dto.cefr!.filter((b) => b.taxonomyStatus && b.taxonomyStatus !== 'LINKED');
              if (nonTax.length === 0) return null;
              const REASON_TR: Record<string, string> = {
                pronoun_or_interrogative: 'zamir · soru sözcüğü',
                conjunction_adposition_or_discourse_adverb: 'bağlaç · edat · söylem zarfı',
                adjective_quantifier_or_phrase_modifier: 'sıfat · niceleyici · ifade değiştirici',
              };
              const reasons = [...new Set(nonTax.map((b) => b.taxonomyExclusionReason).filter(Boolean))] as string[];
              const functional = reasons.every(
                (r) => r === 'pronoun_or_interrogative' || r === 'conjunction_adposition_or_discourse_adverb',
              );
              const reasonLabel = reasons.map((r) => REASON_TR[r] ?? r).join(', ');
              return (
                <Text as="p" size="1" color="gray" mt="2">
                  {functional
                    ? 'İşlevsel sözcük: taksonomik IS-A hiyerarşisine dahil edilmez.'
                    : 'Taksonomi dışı: kavramın eksik olduğu anlamına gelmez.'}{' '}
                  Kavram kayıtlıdır; pedagojik sınıflandırma ({reasonLabel}) CEFR öğrenme sınıflandırmasıdır.
                </Text>
              );
            })()}
          </Section>
        );
      })()}
      {/* Taksonomi V2 — Üst/Alt Kavram (TASK-TAXO-V2-IMPLEMENT, K8 V5) */}
      {dto.hierarchy && dto.hierarchy.hypernyms.length > 0 && (
        <Section size="1">
          <Heading size="4" mb="3">
            Üst Kavram{' '}
            <Text size="2" color="gray" weight="regular">
              ({dto.hierarchy.hypernyms.length})
            </Text>
          </Heading>
          <Flex gap="2" wrap="wrap">
            {dto.hierarchy.hypernyms.map((h) => (
              <Link
                key={`hypernym::${h.conceptId}`}
                href={`/kavram/${encodeURIComponent(h.conceptId)}`}
                style={{ textDecoration: 'none' }}
              >
                <Badge variant="soft" size="2" color="indigo" title={h.source ? `${h.conceptId} · ${h.source}` : h.conceptId}>
                  {getConceptDisplayNameTr(h.conceptId) || h.conceptId}
                </Badge>
              </Link>
            ))}
          </Flex>
        </Section>
      )}
      {dto.hierarchy && dto.hierarchy.hyponyms.length > 0 && (
        <Section size="1">
          <Heading size="4" mb="3">
            Alt Kavramlar{' '}
            <Text size="2" color="gray" weight="regular">
              ({dto.hierarchy.hyponyms.length})
            </Text>
          </Heading>
          <Flex gap="2" wrap="wrap">
            {dto.hierarchy.hyponyms.map((h) => (
              <Link
                key={`hyponym::${h.conceptId}`}
                href={`/kavram/${encodeURIComponent(h.conceptId)}`}
                style={{ textDecoration: 'none' }}
              >
                <Badge variant="soft" size="2" color="cyan" title={h.source ? `${h.conceptId} · ${h.source}` : h.conceptId}>
                  {getConceptDisplayNameTr(h.conceptId) || h.conceptId}
                </Badge>
              </Link>
            ))}
          </Flex>
        </Section>
      )}
      {/* İlgili Kavramlar */}
      {dto.relatedConcepts && dto.relatedConcepts.length > 0 && (
        <Section size="1">
          <Heading size="4" mb="3">
            İlgili Kavramlar{' '}
            <Text size="2" color="gray" weight="regular">
              ({dto.relatedConcepts.length})
            </Text>
          </Heading>
          <Flex gap="2" wrap="wrap">
            {dto.relatedConcepts.map((rc) => (
              <Link
                key={`${rc.type}::${rc.conceptId}`}
                href={`/kavram/${encodeURIComponent(rc.conceptId)}`}
                style={{ textDecoration: 'none' }}
              >
                <Badge variant="soft" size="2" color="blue" title={rc.conceptId}>
                  {RELATED_TYPE_LABELS[rc.type] ?? rc.type}
                </Badge>
              </Link>
            ))}
          </Flex>
        </Section>
      )}

    </Container>
  );
}
