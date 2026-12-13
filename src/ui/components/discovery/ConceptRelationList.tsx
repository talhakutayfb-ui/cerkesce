import React from 'react';
import Link from 'next/link';
import { DiscoveryRelationType } from '@/domain/discovery/types/DiscoveryRelationType';
import { RelationBadge } from './RelationBadge';
import { getConceptDisplayNameTr } from '@/domain/concept/ConceptRegistry';
import {
  groupRelations,
  labelFor,
  badgeClassFor,
  type BucketedRelations,
} from './conceptRelationSections';

/**
 * TASK-GRAPH-001F Faz 3A — ilişki gösterimi sözleşmesi:
 * - "Anlamsal İlişkiler" bölümü YALNIZ kanıtlı semantik tipleri gösterir
 *   (related, antonym, part_of, is_a).
 * - `thematic_group` ayrı "Tema Grubu" bölümünde gösterilir.
 * - `same_concept_group` (eski, doğrulanmamış tür) otomatik olarak related/
 *   thematic_group SAYILMAZ; açıkça etiketlenmiş "Doğrulanmamış İlişkiler"
 *   bölümünde kalır.
 */

/**
 * Discovery arama motoru ilişki ögesi (targetId/targetConcept/relationType/score).
 * Domain DTO'sundaki aynı adlı `RelatedConceptItem` (conceptId/type/via) FARKLI bir
 * veri modelidir — iki model birleştirilmez (Faz 3A görev kuralı).
 */
export interface DiscoveryRelatedConceptItem {
  targetId: string;
  targetConcept: string;
  relationType: DiscoveryRelationType;
  score?: number;
}

/** Domain `RelatedConceptItem` (conceptId/type/via) ile uyumlu semantik grafik ögesi. */
export interface SemanticRelatedItem {
  conceptId: string;
  type: string;
  via?: string;
  /** İsteğe bağlı önceden çözülmüş Türkçe başlık; verilmezse kayıt defterinden çözülür. */
  titleTr?: string;
}

interface ConceptRelationListProps {
  items: DiscoveryRelatedConceptItem[];
  semanticRelations?: SemanticRelatedItem[];
  title?: string;
}

interface SectionProps {
  baslik: string;
  kayitlar: SemanticRelatedItem[];
  linkClass: string;
  aciklama?: string;
}

const SemanticSection: React.FC<SectionProps> = ({ baslik, kayitlar, linkClass, aciklama }) => (
  <div>
    <h3 className="text-sm font-semibold text-gray-700 mb-1">{baslik}</h3>
    {aciklama && <p className="text-xs text-gray-400 mb-2">{aciklama}</p>}
    <div className="space-y-2">
      {kayitlar.map((item, idx) => (
        <div
          key={`${item.type}-${item.conceptId}-${idx}`}
          className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0"
        >
          <Link
            href={`/kavram/${encodeURIComponent(item.conceptId)}`}
            className={`text-sm font-medium ${linkClass}`}
          >
            {item.titleTr || getConceptDisplayNameTr(item.conceptId)}
          </Link>
          <div className="flex items-center space-x-2">
            <span className={`text-xs px-2 py-0.5 rounded border ${badgeClassFor(item.type)}`}>
              {labelFor(item.type)}
            </span>
            {item.via && (
              <span className="text-xs text-gray-400 font-mono truncate max-w-[120px]" title={item.via}>
                {item.via}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const ConceptRelationList: React.FC<ConceptRelationListProps> = ({
  items,
  semanticRelations,
  title = 'İlişkili Kavramlar ve Anlamsal Ağ',
}) => {
  const hasItems = items && items.length > 0;
  const gruplar: BucketedRelations<SemanticRelatedItem> = groupRelations(semanticRelations || []);
  const hasSemantic = gruplar.semantic.length > 0;
  const hasThematic = gruplar.thematic.length > 0;
  const hasUnverified = gruplar.unverified.length > 0;

  if (!hasItems && !hasSemantic && !hasThematic && !hasUnverified) return null;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 my-4 space-y-4">
      {hasItems && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
          <div className="space-y-2">
            {items.map((item, idx) => (
              <div
                key={`${item.targetId}-${idx}`}
                className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0"
              >
                <Link
                  href={`/kavram/${encodeURIComponent(item.targetConcept)}`}
                  className="text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                  {item.targetConcept}
                </Link>
                <div className="flex items-center space-x-2">
                  <RelationBadge type={item.relationType} showDescription />
                  {item.score !== undefined && (
                    <span className="text-xs text-gray-400 font-mono">
                      %{Math.round(item.score * 100)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasSemantic && (
        <SemanticSection
          baslik="Anlamsal İlişkiler"
          kayitlar={gruplar.semantic}
          linkClass="text-emerald-600 hover:text-emerald-800"
        />
      )}

      {hasThematic && (
        <SemanticSection
          baslik="Tema Grubu"
          kayitlar={gruplar.thematic}
          linkClass="text-amber-600 hover:text-amber-800"
          aciklama="Tematik üyelik — anlamsal yakınlık kanıtı değildir."
        />
      )}

      {hasUnverified && (
        <SemanticSection
          baslik="Doğrulanmamış İlişkiler"
          kayitlar={gruplar.unverified}
          linkClass="text-gray-500 hover:text-gray-700"
          aciklama="Eski ilişki türleri; semantik yakınlık olarak doğrulanmamıştır."
        />
      )}
    </div>
  );
};
