// @vitest-environment jsdom
/**
 * TASK-GRAPH-001F Faz 3A — ConceptRelationList sözleşme testleri.
 *
 * Kabul kriterleri (görev tanımı):
 * - thematic_group YALNIZ "Tema Grubu" bölümünde görünür.
 * - related ve antonym doğru başlık/etiketlerde görünür.
 * - Eski same_concept_group yanlışlıkla semantik yakınlık sayılmaz.
 * - Boş ilişki listesi UI hatası üretmez.
 */
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';

vi.mock('@/domain/concept/ConceptRegistry', () => ({
  getConceptDisplayNameTr: (id: string) => (id === 'CALM' ? 'sakin' : id),
}));

import {
  bucketFor,
  groupRelations,
  labelFor,
} from '@/ui/components/discovery/conceptRelationSections';
import {
  ConceptRelationList,
  type SemanticRelatedItem,
} from '@/ui/components/discovery/ConceptRelationList';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function render(bilesen: React.ReactElement): { container: HTMLElement; temizle: () => void } {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root: Root = createRoot(container);
  act(() => {
    root.render(bilesen);
  });
  return {
    container,
    temizle: () => {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

const bolumBasligi = (container: HTMLElement, baslik: string): HTMLElement | null =>
  Array.from(container.querySelectorAll('h3')).find((h) => h.textContent === baslik) || null;

describe('Faz 3A — bölümleme yardımcıları (saf)', () => {
  it('kanıtlı semantik tipler semantic bölüme düşer', () => {
    for (const t of ['related', 'antonym', 'part_of', 'is_a']) {
      expect(bucketFor(t)).toBe('semantic');
    }
  });

  it('thematic_group thematic bölüme düşer', () => {
    expect(bucketFor('thematic_group')).toBe('thematic');
  });

  it('same_concept_group ve bilinmeyen tipler unverified bölüme düşer — semantik sayılmaz', () => {
    expect(bucketFor('same_concept_group')).toBe('unverified');
    expect(bucketFor('dialect_variant')).toBe('unverified');
    expect(bucketFor('bilinmeyen_tip')).toBe('unverified');
  });

  it('labelFor Türkçe etiketleri üretir', () => {
    expect(labelFor('related')).toBe('İlgili Kavramlar');
    expect(labelFor('antonym')).toBe('Zıt Anlamlılar');
    expect(labelFor('thematic_group')).toBe('Tema Grubu');
    expect(labelFor('part_of')).toBe('Parça-Bütün');
    expect(labelFor('is_a')).toBe('Tür / Alt Tür');
    expect(labelFor('same_concept_group')).toBe('Doğrulanmamış (eski tür)');
  });

  it('groupRelations listeyi üç bölüme ayırır (sıra korunur)', () => {
    const giris: SemanticRelatedItem[] = [
      { conceptId: 'A', type: 'related' },
      { conceptId: 'B', type: 'thematic_group' },
      { conceptId: 'C', type: 'same_concept_group' },
      { conceptId: 'D', type: 'antonym' },
    ];
    const g = groupRelations(giris);
    expect(g.semantic.map((x) => x.conceptId)).toEqual(['A', 'D']);
    expect(g.thematic.map((x) => x.conceptId)).toEqual(['B']);
    expect(g.unverified.map((x) => x.conceptId)).toEqual(['C']);
  });
});

describe('Faz 3A — ConceptRelationList render sözleşmesi', () => {
  it('thematic_group yalnız Tema Grubu bölümünde görünür; Anlamsal İlişkilerde değil', () => {
    const { container, temizle } = render(
      React.createElement(ConceptRelationList, {
        items: [],
        semanticRelations: [{ conceptId: 'CALM', type: 'thematic_group' }],
      }),
    );
    const temaBolumu = bolumBasligi(container, 'Tema Grubu');
    expect(temaBolumu).not.toBeNull();
    expect(bolumBasligi(container, 'Anlamsal İlişkiler')).toBeNull();

    // Tematik öge çözülen Türkçe başlıkla görünür (CALM -> sakin)
    const temaGovdesi = temaBolumu!.parentElement!;
    expect(temaGovdesi.textContent).toContain('sakin');
    temizle();
  });

  it('related ve antonym Anlamsal İlişkiler başlığı altında doğru etiketle görünür', () => {
    const { container, temizle } = render(
      React.createElement(ConceptRelationList, {
        items: [],
        semanticRelations: [
          { conceptId: 'JOY', type: 'related' },
          { conceptId: 'GRIEF', type: 'antonym' },
        ],
      }),
    );
    const semBolumu = bolumBasligi(container, 'Anlamsal İlişkiler');
    expect(semBolumu).not.toBeNull();
    const semGovdesi = semBolumu!.parentElement!;
    expect(semGovdesi.textContent).toContain('İlgili Kavramlar');
    expect(semGovdesi.textContent).toContain('Zıt Anlamlılar');
    expect(bolumBasligi(container, 'Tema Grubu')).toBeNull();
    expect(bolumBasligi(container, 'Doğrulanmamış İlişkiler')).toBeNull();
    temizle();
  });

  it('eski same_concept_group semantik yakınlık sayılmaz — Doğrulanmamış bölümünde kalır', () => {
    const { container, temizle } = render(
      React.createElement(ConceptRelationList, {
        items: [],
        semanticRelations: [
          { conceptId: 'JOY', type: 'same_concept_group', via: 'EMOTION' },
          { conceptId: 'CALM', type: 'related' },
        ],
      }),
    );
    const semBolumu = bolumBasligi(container, 'Anlamsal İlişkiler')!.parentElement!;
    const dogrulanmamisBolumu = bolumBasligi(container, 'Doğrulanmamış İlişkiler')!.parentElement!;
    // same_concept_group ögesi JOY anlamsal bölümde DEĞİL...
    expect(semBolumu.textContent).not.toContain('JOY');
    // ...doğrulanmamış bölümde ve eski-tür etiketiyle
    expect(dogrulanmamisBolumu.textContent).toContain('JOY');
    expect(dogrulanmamisBolumu.textContent).toContain('Doğrulanmamış (eski tür)');
    temizle();
  });

  it('çözülemeyen kavram kimliği başlık yerine kimliğe düşer (fallback)', () => {
    const { container, temizle } = render(
      React.createElement(ConceptRelationList, {
        items: [],
        semanticRelations: [{ conceptId: 'BILINMEYEN_XY', type: 'related' }],
      }),
    );
    expect(container.textContent).toContain('BILINMEYEN_XY');
    temizle();
  });

  it('boş ilişki listesi UI hatası üretmez (null render)', () => {
    const { container, temizle } = render(
      React.createElement(ConceptRelationList, { items: [], semanticRelations: [] }),
    );
    expect(container.innerHTML).toBe('');
    temizle();
  });

  it('items bölümü (Discovery modeli) geriye dönük uyumlu çalışır', () => {
    const { container, temizle } = render(
      React.createElement(ConceptRelationList, {
        items: [
          {
            targetId: 't1',
            targetConcept: 'su',
            relationType: 'SYNONYM' as never,
            score: 0.5,
          },
        ],
        semanticRelations: [],
      }),
    );
    expect(container.textContent).toContain('su');
    expect(container.textContent).toContain('%50');
    temizle();
  });
});
