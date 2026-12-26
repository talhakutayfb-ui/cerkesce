'use client';

import React, { useState, useEffect } from 'react';
import { X, Share2, Download, Copy, Square, Smartphone } from 'lucide-react';
import {
  olusturPaylasimGorseli,
  indirBlob,
  cleanHtml,
  resolveVerifiedShareUrl,
  stripInvalidYearLabels,
  type PaylasimGorseliOptions,
} from '@/lib/paylasimGorseli';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';
import { toast } from 'sonner';
import { RadixDialog } from '@/components/ui/radix';

interface PaylasimGorseliModalProps {
  isOpen: boolean;
  onClose: () => void;
  kelime: PaylasimGorseliOptions;
}

export default function PaylasimGorseliModal({
  isOpen,
  onClose,
  kelime,
}: PaylasimGorseliModalProps) {
  const [boyut, setBoyut] = useState<'kare' | 'story'>('kare');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [indirLoading, setIndirLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoading(true);
    olusturPaylasimGorseli({ ...kelime, boyut })
      .then((blob) => {
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        setPreviewUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return url;
        });
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Görsel oluşturma hatası:', err);
        toast.error('Görsel oluşturulamadı');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, boyut, kelime]);

  useEffect(() => {
    if (!isOpen && previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  }, [isOpen, previewUrl]);

  const shareUrl = resolveVerifiedShareUrl({ id: kelime.id, url: kelime.url });
  const shareText = [
    `${cleanHtml(kelime.kelime)}${kelime.lehce ? ` (${cleanHtml(kelime.lehce)})` : ''}`,
    cleanHtml(kelime.anlam),
    shareUrl || 'https://acikmektep.com',
  ]
    .filter(Boolean)
    .join(' — ');

  const handlePaylas = async () => {
    setShareLoading(true);
    try {
      const blob = await olusturPaylasimGorseli({ ...kelime, boyut });
      const dosyaAdi = `cerkesce-sozluk-${cleanHtml(kelime.kelime).replace(/\s+/g, '-')}-${boyut}.png`;

      if (Capacitor.isNativePlatform()) {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        const base64Data = base64.split(',')[1];
        const { Filesystem, Directory } = await import('@capacitor/filesystem');
        const sonuc = await Filesystem.writeFile({
          path: dosyaAdi,
          data: base64Data,
          directory: Directory.Cache,
          recursive: true,
        });
        await Share.share({
          title: kelime.baslik || 'Çerkesçe Sözlük',
          text: shareText,
          url: sonuc.uri,
          dialogTitle: 'Paylaş',
        });
        return;
      }

      if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) {
        toast.error('Paylaşım desteklenmiyor');
        return;
      }
      const file = new File([blob], dosyaAdi, { type: 'image/png' });
      if (!navigator.canShare({ files: [file] })) {
        toast.error('Dosya paylaşımı desteklenmiyor');
        return;
      }
      await navigator.share({
        files: [file],
        title: kelime.baslik || 'Çerkesçe Sözlük',
        text: shareText,
      });
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        console.error('Paylaşım hatası:', err);
        toast.error('Paylaşım başarısız');
      }
    } finally {
      setShareLoading(false);
    }
  };

  const handleIndir = async () => {
    setIndirLoading(true);
    try {
      const blob = await olusturPaylasimGorseli({ ...kelime, boyut });
      const dosyaAdi = `gunun-kelimesi-${kelime.kelime}-${boyut}.png`;
      await indirBlob(blob, dosyaAdi);
      toast.success(
        Capacitor.isNativePlatform()
          ? 'Görsel indirildi: Documents/ klasörü'
          : 'Görsel indirildi',
      );
    } catch (err) {
      console.error('İndirme hatası:', err);
      toast.error('İndirme başarısız');
    } finally {
      setIndirLoading(false);
    }
  };

  const handleMetniKopyala = async () => {
    const ornekLines =
      kelime.ornekCiftleri && kelime.ornekCiftleri.length > 0
        ? kelime.ornekCiftleri.map(
            (o) =>
              `  • ${cleanHtml(o.metin)}${o.ceviri ? ` — ${cleanHtml(o.ceviri)}` : ''}${o.kaynak ? ` (${stripInvalidYearLabels(cleanHtml(o.kaynak))})` : ''}`,
          )
        : (kelime.ornekler || []).map((o) => `  • ${cleanHtml(o)}`);
    const kaynakText = kelime.kaynak ? stripInvalidYearLabels(cleanHtml(kelime.kaynak)) : '';
    const metin = [
      'Çerkesçe Sözlük ve Dil Korpusu',
      '',
      `${cleanHtml(kelime.kelime)}${kelime.lehce ? ` (${cleanHtml(kelime.lehce)})` : ''}`,
      kelime.anlam ? `TR: ${cleanHtml(kelime.anlam)}` : '',
      ornekLines.length > 0 ? `\nÖrnekler:\n${ornekLines.join('\n')}` : '',
      kaynakText ? `Kaynak: ${kaynakText}` : '',
      '',
      shareUrl || 'https://acikmektep.com',
    ]
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(metin);
        toast.success('Metin kopyalandı');
      } else {
        toast.error('Kopyalama desteklenmiyor');
      }
    } catch {
      toast.error('Kopyalama başarısız');
    }
  };

  return (
    <RadixDialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-[10000] bg-slate-900/60 backdrop-blur-sm" />
        <RadixDialog.Content
          role="dialog"
          aria-modal="true"
          aria-labelledby="paylasim-modal-title"
          aria-describedby="paylasim-modal-desc"
          className="fixed left-1/2 top-1/2 z-[10001] w-[min(calc(100vw-1.5rem),28rem)] max-h-[92vh] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl shadow-2xl bg-gradient-to-b from-sky-200 via-blue-100 to-indigo-100 border border-sky-300 focus:outline-none"
        >
          <div className="flex items-center justify-between px-5 py-4 sticky top-0 z-20 bg-sky-200/90 backdrop-blur">
            <RadixDialog.Title id="paylasim-modal-title" className="text-lg font-extrabold text-slate-900">
              Paylaşım Görseli
            </RadixDialog.Title>
            <RadixDialog.Description id="paylasim-modal-desc" className="sr-only">
              Paylaşım görselini Kare veya Story formatında önizleyin, paylaşın veya indirin.
            </RadixDialog.Description>
            <RadixDialog.Close asChild>
              <button
                type="button"
                aria-label="Kapat"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-slate-800 hover:bg-white/70 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </RadixDialog.Close>
          </div>

          <div className="flex gap-2 px-4 pb-3" role="group" aria-label="Görsel formatı">
            <button
              type="button"
              aria-pressed={boyut === 'kare'}
              onClick={() => setBoyut('kare')}
              className={`flex-1 min-h-[44px] py-2 flex items-center justify-center gap-2 rounded-2xl text-sm font-extrabold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                boyut === 'kare'
                  ? 'bg-blue-700 text-white shadow-md'
                  : 'bg-white text-slate-900 border border-sky-300 hover:bg-sky-50'
              }`}
            >
              <Square size={16} aria-hidden="true" />
              Kare (1:1)
            </button>
            <button
              type="button"
              aria-pressed={boyut === 'story'}
              onClick={() => setBoyut('story')}
              className={`flex-1 min-h-[44px] py-2 flex items-center justify-center gap-2 rounded-2xl text-sm font-extrabold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                boyut === 'story'
                  ? 'bg-blue-700 text-white shadow-md'
                  : 'bg-white text-slate-900 border border-sky-300 hover:bg-sky-50'
              }`}
            >
              <Smartphone size={16} aria-hidden="true" />
              Story (9:16)
            </button>
          </div>

          <div className="px-4 flex items-center justify-center">
            <div
              className={`relative rounded-3xl overflow-hidden shadow-md flex items-center justify-center bg-gradient-to-br from-sky-300 via-blue-200 to-indigo-200 ${
                boyut === 'story'
                  ? 'aspect-[9/16] max-h-[52vh] w-auto max-w-[260px]'
                  : 'aspect-square w-full max-w-[360px] max-h-[46vh]'
              }`}
            >
              {loading ? (
                <div className="text-slate-900 text-sm font-extrabold">Oluşturuluyor...</div>
              ) : previewUrl ? (
                <img
                  src={previewUrl}
                  alt={`Paylaşım görseli önizleme (${boyut === 'story' ? 'Story' : 'Kare'})`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-slate-800 text-sm font-extrabold">Önizleme yok</div>
              )}
            </div>
          </div>

          <div className="p-4 space-y-2">
            <button
              type="button"
              onClick={handlePaylas}
              disabled={loading || shareLoading || !previewUrl}
              className="w-full min-h-[44px] py-2.5 flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-white text-base font-extrabold shadow-md hover:bg-emerald-700 disabled:opacity-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              <Share2 size={18} aria-hidden="true" />
              {shareLoading ? 'Paylaşılıyor...' : 'Paylaş'}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleIndir}
                disabled={loading || indirLoading || !previewUrl}
                className="w-full min-h-[44px] py-2.5 flex items-center justify-center gap-2 rounded-2xl bg-blue-700 text-white text-base font-extrabold shadow-md hover:bg-blue-800 disabled:opacity-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
              >
                <Download size={18} aria-hidden="true" />
                {indirLoading ? 'İndiriliyor...' : 'İndir'}
              </button>
              <button
                type="button"
                onClick={handleMetniKopyala}
                disabled={loading}
                className="w-full min-h-[44px] py-2.5 flex items-center justify-center gap-2 rounded-2xl bg-slate-900 text-white text-base font-extrabold shadow-md hover:bg-slate-800 disabled:opacity-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <Copy size={18} aria-hidden="true" />
                Metni Kopyala
              </button>
            </div>
          </div>

          <div className="px-4 pb-5 text-center space-y-1">
            <p className="text-xs font-bold text-slate-900">
              <strong>Paylaş:</strong> WhatsApp, Telegram, Instagram · <strong>İndir:</strong> PNG olarak kaydeder
            </p>
            {shareUrl ? (
              <p className="text-xs font-bold text-blue-900 truncate">QR hedefi: {shareUrl}</p>
            ) : (
              <p className="text-xs font-bold text-slate-800">
                Bu kayıt için doğrulanmış detay bağlantısı bulunmadığından QR kod eklenmedi.
              </p>
            )}
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}