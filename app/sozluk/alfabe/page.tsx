import type { Metadata } from 'next';
import { AlphabetGuide } from '@/components/dictionary/AlphabetGuide';

export const metadata: Metadata = {
  title: 'Çerkes Alfabeleri ve Sesletim Rehberi | Çerkesce Sözlük',
  description:
    'Doğu (Kabardey/Besleney — 59 harf) ve Batı (Adıge — 66 harf + 8 bileşik ses) Çerkes alfabeleri, IPA sesletim rehberi, lehçe denklikleri ve alfabe tarihçesi.',
};

export default function AlfabePage() {
  return <AlphabetGuide />;
}
