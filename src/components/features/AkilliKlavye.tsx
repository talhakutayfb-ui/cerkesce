"use client";

import React, { useState } from "react";
import {
  KeyboardLang,
  LANG_OPTIONS,
  CERKES_SIK_KULLANILANLAR,
  KEYBOARD_LAYOUTS,
} from "@/constants/alphabet";
import {
  applyNativeElementValue,
  deleteTextAtRange,
  insertTextAtRange,
} from "@/lib/smartKeyboardUtils";

export interface AkilliKlavyeProps {
  id?: string;
  inputRef?: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  sorgu?: string;
  setSorgu?: (yeniSorgu: string) => void;
  metinBoyutu?: number | string;
  selectedLang?: KeyboardLang;
  onLanguageChange?: (lang: KeyboardLang) => void;
  onKeyPress?: (char: string) => void;
  // ⭐ Sprint K1 callback'leri
  onBackspace?: () => void;
  onSpace?: () => void;
  onClear?: () => void;
  onSubmit?: () => void;
  submitLabel?: string;
  showSubmit?: boolean;
}

export const AkilliKlavye: React.FC<AkilliKlavyeProps> = ({
  id,
  inputRef,
  sorgu = "",
  setSorgu,
  metinBoyutu = 14,
  selectedLang: propLang,
  onLanguageChange,
  onKeyPress,
  onBackspace,
  onSpace,
  onClear,
  onSubmit,
  submitLabel = "Ara",
  showSubmit,
}) => {
  const [internalLang, setInternalLang] = useState<KeyboardLang>("circassian");

  const currentLang = propLang || internalLang;

  const handleLangSelect = (lang: KeyboardLang) => {
    setInternalLang(lang);
    if (onLanguageChange) {
      onLanguageChange(lang);
    }
  };

  // ---- INPUT'A YAZ ----
  const getInputElement = (): HTMLInputElement | HTMLTextAreaElement | null => {
    if (inputRef?.current) return inputRef.current;
    return document.querySelector(
      'form input, div[role="search"] input, .search-box input, input[type="search"], input[type="text"]'
    ) as HTMLInputElement;
  };

  const karakterEkle = (karakter: string): void => {
    const inputElement = getInputElement();

    if (!inputElement) {
      if (typeof setSorgu === "function") {
        setSorgu((sorgu || "") + karakter);
      }
      if (typeof onKeyPress === "function") onKeyPress(karakter);
      return;
    }

    const mevcutDeger = inputElement.value || "";
    const start = inputElement.selectionStart ?? mevcutDeger.length;
    const end = inputElement.selectionEnd ?? mevcutDeger.length;
    const { value: yeniMetin, cursor: yeniKonum } = insertTextAtRange(
      mevcutDeger,
      karakter,
      start,
      end,
    );

    applyNativeElementValue(inputElement, yeniMetin, yeniKonum);
    if (typeof setSorgu === "function") setSorgu(yeniMetin);
    if (typeof onKeyPress === "function") onKeyPress(karakter);
  };

  // ---- BACKSPACE ----
  const karakterSil = (): void => {
    const inputElement = getInputElement();

    if (!inputElement) {
      if (typeof setSorgu === "function") {
        setSorgu((sorgu || "").slice(0, -1));
      }
      if (typeof onBackspace === "function") onBackspace();
      return;
    }

    const mevcutDeger = inputElement.value || "";
    const start = inputElement.selectionStart ?? mevcutDeger.length;
    const end = inputElement.selectionEnd ?? mevcutDeger.length;
    const { value: yeniMetin, cursor: yeniKonum, changed } = deleteTextAtRange(
      mevcutDeger,
      start,
      end,
    );

    if (!changed) {
      if (typeof onBackspace === "function") onBackspace();
      return;
    }

    applyNativeElementValue(inputElement, yeniMetin, yeniKonum);
    if (typeof setSorgu === "function") setSorgu(yeniMetin);
    if (typeof onBackspace === "function") onBackspace();
  };

  // ---- SPACE ----
  const boslukEkle = (): void => {
    karakterEkle(" ");
    if (typeof onSpace === "function") onSpace();
  };

  // ---- CLEAR ----
  const temizle = (): void => {
    const inputElement = getInputElement();

    if (inputElement) {
      applyNativeElementValue(inputElement, "", 0);
    }

    if (typeof setSorgu === "function") setSorgu("");

    if (typeof onClear === "function") onClear();
  };

  // ---- ENTER (Ara) ----
  const ara = (): void => {
    if (typeof onSubmit === "function") onSubmit();
  };

  const hesaplananFontBoyutu =
    typeof metinBoyutu === "number" ? `${metinBoyutu}px` : metinBoyutu;

  const currentLayout: string[] =
    KEYBOARD_LAYOUTS[currentLang] || KEYBOARD_LAYOUTS.circassian;

  // ---- Ortak buton stili ----
  const actionBtnClass =
    "min-w-[2rem] rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-800 shadow-sm transition hover:border-emerald-500 hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/50";

  const keepFocus = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
  };

  const shouldShowSubmit = showSubmit ?? typeof onSubmit === "function";

  return (
    <div
      id={id}
      role="region"
      aria-label="Çok Dilli Akıllı Klavye"
      className="flex w-full max-w-full flex-col gap-2.5 overflow-x-hidden rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 sm:p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 backdrop-blur-sm"
    >
      {/* 1. DİL SEÇİM BUTONLARI */}
      <div
        role="tablist"
        aria-label="Klavye ve Arama Dili Seçimi"
        className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-200 dark:border-slate-800"
      >
        {LANG_OPTIONS.map((lang) => {
          const isActive = currentLang === lang.id;
          return (
            <button
              key={lang.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onMouseDown={keepFocus}
              onClick={() => handleLangSelect(lang.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium text-xs transition-all ${
                isActive
                  ? "bg-emerald-600 text-white shadow-sm dark:bg-emerald-500 dark:text-slate-950"
                  : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
              }`}
            >
              <span className="text-sm">{lang.flag}</span>
              <span>{lang.label}</span>
            </button>
          );
        })}
      </div>

      {/* 2. ÇERKESÇE HIZLI SATIR */}
      {currentLang === "circassian" && (
        <div
          role="toolbar"
          aria-label="Çerkesce özel karakterler"
          className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-200/70 dark:border-slate-800/70"
        >
          <span className="mr-1 text-xs font-bold tracking-wider uppercase text-amber-700 dark:text-amber-400 select-none">
            ⚡ Hızlı:
          </span>
          {CERKES_SIK_KULLANILANLAR.map((char) => (
            <button
              key={`fast_${char}`}
              type="button"
              aria-label={`Arama kutusuna ${char} ekle`}
              onMouseDown={keepFocus}
              onClick={() => karakterEkle(char)}
              style={{ fontSize: hesaplananFontBoyutu }}
              className="min-w-[2rem] rounded-lg border border-amber-300 bg-amber-50/80 px-2.5 py-1 font-bold text-amber-900 shadow-sm transition hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200"
            >
              {char}
            </button>
          ))}
        </div>
      )}

      {/* 3. KLAVYE HARFLERİ */}
      <div
        role="group"
        aria-label={`${currentLang} Klavye Harfleri`}
        dir={currentLang === "ar" ? "rtl" : "ltr"}
        className="flex flex-wrap items-center gap-1 sm:gap-1.5"
      >
        {currentLayout.map((char: string) => (
          <button
            key={char}
            type="button"
            aria-label={`Arama kutusuna ${char} ekle`}
            onMouseDown={keepFocus}
            onClick={() => karakterEkle(char)}
            style={{ fontSize: hesaplananFontBoyutu }}
            className={actionBtnClass}
          >
            {char}
          </button>
        ))}
      </div>

      {/* 4. ⭐ AKSİYON SATIRI (Backspace, Space, Clear, Enter) */}
      <div
        role="toolbar"
        aria-label="Klavye Aksiyonları"
        className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800"
      >
        {/* Backspace */}
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={karakterSil}
          aria-label="Son karakteri sil"
          className="flex items-center gap-1 rounded-md border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 shadow-sm transition hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
        >
          <span>⌫</span>
          <span className="hidden sm:inline">Sil</span>
        </button>

        {/* Space */}
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={boslukEkle}
          aria-label="Boşluk ekle"
          className="flex items-center gap-1 rounded-md border border-slate-300 bg-slate-50 px-4 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <span>␣</span>
          <span className="hidden sm:inline">Boşluk</span>
        </button>

        {/* Clear */}
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={temizle}
          aria-label="Tüm metni temizle"
          className="flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 shadow-sm transition hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <span>✕</span>
          <span className="hidden sm:inline">Temizle</span>
        </button>

        {/* Enter (Ara / Çözümle) */}
        {shouldShowSubmit && (
          <button
            type="button"
            onMouseDown={keepFocus}
            onClick={ara}
            aria-label={submitLabel}
            className="ml-auto flex items-center gap-1 rounded-md border border-emerald-600 bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <span>{submitLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default AkilliKlavye;