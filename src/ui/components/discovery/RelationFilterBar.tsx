import React from 'react';
import { DiscoveryRelationType } from '@/domain/discovery/types/DiscoveryRelationType';
import { getRelationMeta } from './relationMapper';

interface RelationFilterBarProps {
  selectedTypes: DiscoveryRelationType[];
  onChange: (types: DiscoveryRelationType[]) => void;
}

/**
 * TASK-TAXO-UI-002 P1 (Meta tasarım: KavramKasifi): biçim ve anlam ilişkileri
 * görsel olarak ayrılır — Mavi: Biçim (kök · lehçe · türetme), Yeşil: Anlam
 * (semantik). Discovery ilişkileri kanıtlı V2 is_a ile karışmaz (mor panel
 * ayrıdır).
 */
const MEANING_TYPES: DiscoveryRelationType[] = [
  DiscoveryRelationType.RELATED,
  DiscoveryRelationType.SYNONYM,
  DiscoveryRelationType.ANTONYM,
  DiscoveryRelationType.PARENT,
  DiscoveryRelationType.CHILD,
  DiscoveryRelationType.STATE_OF,
  DiscoveryRelationType.CATEGORY_OF,
  DiscoveryRelationType.LOCATION_OF,
  DiscoveryRelationType.DRINK_OF,
];

const FORM_TYPES: DiscoveryRelationType[] = [
  DiscoveryRelationType.ROOT,
  DiscoveryRelationType.DIALECT_VARIANT,
  DiscoveryRelationType.DERIVED,
  DiscoveryRelationType.HOMONYM,
  DiscoveryRelationType.COMPOUND,
];

export const RelationFilterBar: React.FC<RelationFilterBarProps> = ({
  selectedTypes,
  onChange,
}) => {
  const toggleType = (type: DiscoveryRelationType) => {
    if (selectedTypes.includes(type)) {
      onChange(selectedTypes.filter((t) => t !== type));
    } else {
      onChange([...selectedTypes, type]);
    }
  };

  const renderGroup = (label: string, labelColor: string, types: DiscoveryRelationType[]) => (
    <div className="flex flex-wrap gap-2 items-center">
      <span className={`text-xs font-bold self-center mr-1 ${labelColor}`}>{label}:</span>
      {types.map((type) => {
        const meta = getRelationMeta(type);
        const isSelected = selectedTypes.includes(type);
        return (
          <button
            key={String(type)}
            onClick={() => toggleType(type)}
            title={meta.description}
            className={`px-2.5 py-1 text-xs rounded-full border transition-all ${
              isSelected ? 'font-bold shadow-sm' : 'opacity-40 grayscale'
            }`}
            style={{
              color: isSelected ? meta.color : '#6b7280',
              backgroundColor: isSelected ? meta.bgColor : '#ffffff',
              borderColor: isSelected ? meta.borderColor : '#d1d5db',
            }}
          >
            {meta.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-2 p-3 bg-gray-50 rounded-md border border-gray-200">
      {renderGroup('Anlam', 'text-emerald-600', MEANING_TYPES)}
      {renderGroup('Biçim', 'text-sky-600', FORM_TYPES)}
    </div>
  );
};