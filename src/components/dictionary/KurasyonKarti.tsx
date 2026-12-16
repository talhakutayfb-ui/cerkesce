'use client';

/**
 * TASK-TAXO-UI-002 — Kürasyon Kartı (Meta tasarım: KurasyonKarti.tsx entegrasyonu)
 * =================================================================================
 * Kanıt ve karar düzeni Meta prototipinden aktarıldı; veriler sabit örnekler
 * (SHY_*) DEĞİL, mevcut servislerden (ConceptExplorerService / ConceptHierarchy)
 * beslenir. E1 / E1-claim / E2 / E3 kanıt sınıfları taxonomy_v2 kenarlarından
 * gelir.
 *
 * STAGING: Kabul / Red / İnceleme kararları yalnızca bileşen state'inde tutulur;
 * canlı JSON'a (taxonomy_v2.json, concepts.json, lexemes.json) YAZILMAZ.
 * Kürasyon arayüzü kullanıcı arayüzünden ayrıdır — bu kart yalnızca karar
 * hazırlığı (staging) için gösterilir.
 */
import { useState } from 'react';
import { Badge, Button, Card, Flex, Grid, Text } from '@radix-ui/themes';
import type { ConceptHierarchyItem } from '@/domain/concept/ConceptExplorerDTO';

export type CurationStatus = 'KABUL' | 'RED' | 'INCELEME';

export interface KurasyonKartiLexeme {
  id: string;
  lemma: string;
  conceptId: string;
  dialects?: string[];
}

export interface KurasyonKartiProps {
  conceptId: string;
  labelTr: string;
  hypernyms: ConceptHierarchyItem[];
  hyponyms: ConceptHierarchyItem[];
  lexemes: KurasyonKartiLexeme[];
}

const STATUS_COLOR: Record<CurationStatus, 'green' | 'red' | 'amber'> = {
  KABUL: 'green',
  RED: 'red',
  INCELEME: 'amber',
};

export function KurasyonKarti({
  conceptId,
  labelTr,
  hypernyms,
  hyponyms,
  lexemes,
}: KurasyonKartiProps) {
  // Staging kararı — kalıcı depoya yazılmaz.
  const [status, setStatus] = useState<CurationStatus>('INCELEME');

  const primaryEvidence = hypernyms[0] ?? hyponyms[0];
  const adyLexemes = lexemes.filter((l) => l.dialects?.includes('ADY'));
  const kbdLexemes = lexemes.filter((l) => l.dialects?.includes('KBD'));

  return (
    <Card size="3" variant="surface">
      <Flex direction="column" gap="3">
        <Flex justify="between" align="center" wrap="wrap" gap="2">
          <Flex align="center" gap="2" wrap="wrap">
            <Text size="3" weight="bold">
              {labelTr}
            </Text>
            <Badge color="orange" variant="soft">
              {conceptId}
            </Badge>
          </Flex>
          <Badge color={STATUS_COLOR[status]}>{status} (staging)</Badge>
        </Flex>

        <Grid columns={{ initial: '1', sm: '2' }} gap="3">
          <Flex direction="column" gap="1">
            <Text size="1" color="gray">
              Üst / Alt kavram
            </Text>
            <Text size="2">
              {hypernyms.length > 0
                ? hypernyms.map((h) => h.label || h.conceptId).join(', ')
                : '—'}{' '}
              /{' '}
              {hyponyms.length > 0
                ? hyponyms
                    .slice(0, 5)
                    .map((h) => h.label || h.conceptId)
                    .join(', ') + (hyponyms.length > 5 ? ` (+${hyponyms.length - 5})` : '')
                : '—'}
            </Text>
          </Flex>
          <Flex direction="column" gap="1">
            <Text size="1" color="gray">
              ADY / KBD · Kanıt / Kaynak
            </Text>
            <Text size="2">
              ADY: {adyLexemes.length > 0 ? adyLexemes.map((l) => l.lemma).join(', ') : '—'} · KBD:{' '}
              {kbdLexemes.length > 0 ? kbdLexemes.map((l) => l.lemma).join(', ') : '—'}
            </Text>
            <Text size="2">
              {primaryEvidence?.evidenceClass || '—'} · {primaryEvidence?.source || '—'}
            </Text>
          </Flex>
        </Grid>

        <Flex direction="column" gap="1">
          <Text size="1" color="gray">
            Lexeme bağlantısı (gerçek Lexeme.conceptId)
          </Text>
          <Flex gap="1" wrap="wrap">
            {lexemes.length === 0 ? (
              <Text size="2" color="gray">
                Eşleştirilmiş leksem yok
              </Text>
            ) : (
              lexemes.slice(0, 10).map((l) => (
                <Badge key={l.id} color="orange" variant="soft" title={l.id}>
                  {l.lemma} → {l.conceptId}
                </Badge>
              ))
            )}
            {lexemes.length > 10 && (
              <Badge color="gray" variant="soft">
                +{lexemes.length - 10}
              </Badge>
            )}
          </Flex>
        </Flex>

        <Flex gap="2" wrap="wrap">
          <Button color="green" variant="soft" onClick={() => setStatus('KABUL')}>
            Kabul
          </Button>
          <Button color="red" variant="soft" onClick={() => setStatus('RED')}>
            Red
          </Button>
          <Button color="amber" variant="soft" onClick={() => setStatus('INCELEME')}>
            İnceleme
          </Button>
        </Flex>

        <Text size="1" color="gray">
          Kürasyon arayüzü kullanıcı arayüzünden ayrıdır. Bu kart canlı JSON&apos;a yazmaz;
          kararlar staging&apos;de tutulur.
        </Text>
      </Flex>
    </Card>
  );
}
