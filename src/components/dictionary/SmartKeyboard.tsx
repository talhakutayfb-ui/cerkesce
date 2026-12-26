'use client';

import React from 'react';
import { AkilliKlavye, type AkilliKlavyeProps } from '@/components/features/AkilliKlavye';

export interface SmartKeyboardProps extends AkilliKlavyeProps {
  open: boolean;
  panelId: string;
}

/**
 * AG-DICT-UI-UNIFICATION-073 — Ortak açılır/kapanır satır-içi (inline) akıllı klavye sarmalayıcısı.
 * Modal değildir; arama/giriş bileşeninin doğal uzantısı olarak hemen altında konumlanır.
 */
export function SmartKeyboard({ open, panelId, ...props }: SmartKeyboardProps) {
  if (!open) return null;

  return (
    <div
      id={panelId}
      className="mt-2 w-full max-w-full overflow-x-hidden"
    >
      <AkilliKlavye {...props} />
    </div>
  );
}

export default SmartKeyboard;
