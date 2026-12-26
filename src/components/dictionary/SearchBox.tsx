'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Keyboard } from 'lucide-react';
import {
  Flex,
  Box,
  Text,
  Button,
  IconButton,
  TextField,
  Select,
  Callout,
} from '@radix-ui/themes';
import { SmartKeyboard } from '@/components/dictionary/SmartKeyboard';
import { ScriptConverterBar } from '@/components/dictionary/ScriptConverterBar';
import { RadixTooltip } from '@/components/ui/radix';
import type { OrthographyDialect } from '@/lib/scriptConverter';
import type { SearchSuggestionItem } from '@/types/dictionary';

const SUGGESTION_DEBOUNCE_MS = 200;
const SUGGESTION_CACHE_LIMIT = 100;
const suggestionCache = new Map<string, SearchSuggestionItem[]>();

function cacheSuggestions(key: string, items: SearchSuggestionItem[]): void {
  if (suggestionCache.size >= SUGGESTION_CACHE_LIMIT) {
    const oldest = suggestionCache.keys().next().value;
    if (oldest !== undefined) suggestionCache.delete(oldest);
  }
  suggestionCache.set(key, items);
}

export interface SearchBoxProps {
  onSearch?: (query: string, mode?: string) => void;
  placeholder?: string;
  filterSlot?: React.ReactNode;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  klavyeAcik?: boolean;
  setKlavyeAcik?: (v: boolean) => void;
  externalQuery?: string;
}

export function SearchBox({
  onSearch,
  placeholder = 'Çerkesce, Türkçe, İngilizce, Rusça veya Arapça ara...',
  filterSlot,
  inputRef: externalRef,
  klavyeAcik: externalKlavyeAcik,
  setKlavyeAcik: externalSetKlavyeAcik,
  externalQuery,
}: SearchBoxProps) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('baslayan');
  const [scriptDialect, setScriptDialect] = useState<OrthographyDialect>('KBD');
  const [internalKlavyeAcik, setInternalKlavyeAcik] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestionItem[]>([]);
  const [suggestionError, setSuggestionError] = useState<string | null>(null);

  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = externalRef ?? internalRef;
  const klavyeAcik = externalKlavyeAcik ?? internalKlavyeAcik;
  const setKlavyeAcik = externalSetKlavyeAcik ?? setInternalKlavyeAcik;

  useEffect(() => {
    if (typeof externalQuery === 'string' && externalQuery.trim()) {
      setQuery(externalQuery);
      setSuggestions([]);
      setSuggestionError(null);
    }
  }, [externalQuery]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setSuggestionError(null);
      return;
    }

    const cacheKey = `${mode}|${trimmed}`;
    const cached = suggestionCache.get(cacheKey);
    if (cached) {
      setSuggestions(cached);
      setSuggestionError(null);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const url = `/api/search?q=${encodeURIComponent(trimmed)}&mode=${encodeURIComponent(mode)}&limit=5&suggest=1`;
      fetch(url, { signal: controller.signal })
        .then(async (res) => {
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          const data = await res.json();
          if (!data || data.success === false || !Array.isArray(data.results)) {
            throw new Error('Geçersiz öneri yanıtı');
          }
          const items: SearchSuggestionItem[] = data.results.slice(0, 5).map((r: any) => ({
            id: String(r.id || r.form || ''),
            word: String(r.form || ''),
            dialect: String(r.dialect || ''),
            conceptId: r.conceptId ? String(r.conceptId) : undefined,
            meaningTr: r.tr ? String(r.tr) : undefined,
            meaningEn: r.en ? String(r.en) : undefined,
            meaningRu: r.ru ? String(r.ru) : undefined,
            matchType: r.matchType ? String(r.matchType) : undefined,
            confidence: r.confidence ? String(r.confidence) : undefined,
          })).filter((it: SearchSuggestionItem) => it.word.length > 0);
          cacheSuggestions(cacheKey, items);
          setSuggestions(items);
          setSuggestionError(null);
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          setSuggestions([]);
          setSuggestionError(
            'Öneriler şu anda yüklenemedi. Enter veya Ara ile doğrudan arama yapabilirsiniz.'
          );
        });
    }, SUGGESTION_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, mode]);

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setSuggestionError(null);
    onSearch?.('', mode);
  };

  const handleSearch = () => {
    if (query.trim()) {
      onSearch?.(query, mode);
      setSuggestions([]);
      setSuggestionError(null);
    }
  };

  const handleSuggestionClick = (word: string) => {
    setQuery(word);
    setSuggestions([]);
    setSuggestionError(null);
    onSearch?.(word, mode);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
    if (e.key === 'Escape') {
      setSuggestions([]);
      setSuggestionError(null);
      if (klavyeAcik) setKlavyeAcik(false);
    }
  };

  return (
    <Flex direction="column" gap="3" width="100%">
      <Flex gap="2" align="center" width="100%">
        <Box flexGrow="1">
          <TextField.Root
            ref={inputRef}
            size="3"
            radius="large"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Sözlük arama kutusu"
            style={{ height: 'var(--ds-h-search)', minHeight: 'var(--ds-h-search)' }}
          >
            <TextField.Slot side="left">
              <Search className="w-4 h-4" aria-hidden="true" />
            </TextField.Slot>
            {query && (
              <TextField.Slot side="right">
                <IconButton
                  type="button"
                  size="1"
                  variant="ghost"
                  color="gray"
                  onClick={handleClear}
                  aria-label="Aramayı temizle"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </IconButton>
              </TextField.Slot>
            )}
            <TextField.Slot side="right">
              <RadixTooltip content={klavyeAcik ? 'Akıllı klavyeyi kapat (Esc)' : 'Akıllı klavyeyi aç'}>
                <IconButton
                  type="button"
                  size="1"
                  variant={klavyeAcik ? 'solid' : 'soft'}
                  color={klavyeAcik ? 'jade' : 'gray'}
                  onClick={() => setKlavyeAcik(!klavyeAcik)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && klavyeAcik) {
                      e.preventDefault();
                      setKlavyeAcik(false);
                    }
                  }}
                  aria-expanded={klavyeAcik}
                  aria-controls="sozluk-smart-keyboard"
                  aria-label={klavyeAcik ? 'Klavyeyi kapat' : 'Akıllı klavyeyi aç'}
                >
                  <Keyboard className="w-4 h-4" aria-hidden="true" />
                </IconButton>
              </RadixTooltip>
            </TextField.Slot>
          </TextField.Root>
        </Box>

        <Button
          type="button"
          size="3"
          color="jade"
          highContrast
          onClick={handleSearch}
          style={{ height: 'var(--ds-h-btn)', minHeight: 'var(--ds-h-btn)' }}
        >
          Ara
        </Button>
      </Flex>

      <ScriptConverterBar
        value={query}
        onConvert={setQuery}
        dialect={scriptDialect}
        onDialectChange={setScriptDialect}
        compact
      />

      {suggestions.length > 0 && (
        <Callout.Root size="1" color="amber" variant="surface" role="region" aria-label="Arama önerileri">
          <Flex direction="column" gap="2" width="100%">
            <Text size="1" weight="bold">Bunu mu demek istediniz?</Text>
            <Flex wrap="wrap" gap="2">
              {suggestions.map((s, index) => (
                <Button
                  key={s.id || `${s.word}-${index}`}
                  type="button"
                  size="1"
                  variant="soft"
                  color="amber"
                  highContrast
                  onClick={() => handleSuggestionClick(s.word)}
                  title={s.meaningTr || s.meaningEn || s.meaningRu || ''}
                  style={{ maxWidth: '100%', height: 'auto', minHeight: '24px', textAlign: 'left', whiteSpace: 'normal' }}
                >
                  <strong>{s.word}</strong>
                  {s.dialect && <Text size="1" color="amber">({s.dialect})</Text>}
                  {s.meaningTr && <Text size="1" color="gray">— {s.meaningTr}</Text>}
                </Button>
              ))}
            </Flex>
          </Flex>
        </Callout.Root>
      )}

      {suggestionError && (
        <Callout.Root size="1" color="red" variant="soft" role="status" aria-live="polite">
          <Callout.Text>{suggestionError}</Callout.Text>
        </Callout.Root>
      )}

      <Flex wrap="wrap" align="center" justify="between" gap="2">
        <Flex align="center" gap="2">
          <Text as="label" size="1" weight="medium" color="gray">Arama Modu:</Text>
          <Select.Root value={mode} onValueChange={setMode} size="2">
            <Select.Trigger
              aria-label="Arama eşleşme modu"
              style={{ height: 'var(--ds-h-filter)', minHeight: 'var(--ds-h-filter)' }}
            />
            <Select.Content>
              <Select.Item value="baslayan">Başlayan</Select.Item>
              <Select.Item value="iceren">İçeren</Select.Item>
              <Select.Item value="tam">Tam Eşleşme</Select.Item>
            </Select.Content>
          </Select.Root>
        </Flex>

        <Flex align="center" gap="2">
          {filterSlot}
          <Button
            type="button"
            size="2"
            variant={klavyeAcik ? 'solid' : 'soft'}
            color={klavyeAcik ? 'jade' : 'gray'}
            highContrast
            aria-pressed={klavyeAcik}
            aria-expanded={klavyeAcik}
            aria-controls="sozluk-smart-keyboard"
            onClick={() => setKlavyeAcik(!klavyeAcik)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && klavyeAcik) {
                e.preventDefault();
                setKlavyeAcik(false);
              }
            }}
            style={{ height: 'var(--ds-h-filter)', minHeight: 'var(--ds-h-filter)' }}
          >
            <Keyboard className="w-4 h-4" aria-hidden="true" />
            {klavyeAcik ? 'Klavyeyi Kapat' : 'Çerkesce Klavye'}
          </Button>
        </Flex>
      </Flex>

      <SmartKeyboard
        open={klavyeAcik}
        panelId="sozluk-smart-keyboard"
        inputRef={inputRef}
        sorgu={query}
        setSorgu={setQuery}
        onClear={handleClear}
        onSubmit={handleSearch}
        submitLabel="Ara"
        showSubmit
      />
    </Flex>
  );
}

export default SearchBox;
