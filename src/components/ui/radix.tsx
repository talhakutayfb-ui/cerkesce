'use client';

import React from 'react';
import Link from 'next/link';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { Popover, Select, Switch, Tabs } from '@radix-ui/themes';
import { ChevronDown, Menu, X } from 'lucide-react';

/**
 * AG-DICT-RADIX-DESIGN-SYSTEM-081R — Merkezi Radix UI sarmalayıcıları.
 * Mevcut kurulu Radix paketlerini kullanır; yeni bağımlılık eklemez.
 * Açık tema + koyu footer tasarım değişkenleri (`--ds-*`) ile uyumludur.
 */

export {
  AccordionPrimitive as RadixAccordion,
  DialogPrimitive as RadixDialog,
  Tabs as RadixTabs,
};

export interface RadixAccordionSectionProps {
  value?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  triggerAriaLabel?: string;
}

export function RadixAccordionSection({
  value = 'section',
  defaultOpen = false,
  open,
  onOpenChange,
  trigger,
  children,
  className = '',
  triggerClassName = '',
  contentClassName = '',
  triggerAriaLabel,
}: RadixAccordionSectionProps) {
  const rootProps =
    open !== undefined
      ? {
          value: open ? value : '',
          onValueChange: (next: string) => onOpenChange?.(next === value),
        }
      : {
          defaultValue: defaultOpen ? value : undefined,
        };

  return (
    <AccordionPrimitive.Root
      type="single"
      collapsible
      className={`min-w-0 ${className}`}
      {...rootProps}
    >
      <AccordionPrimitive.Item value={value} className="min-w-0 overflow-hidden">
        <AccordionPrimitive.Header className="flex min-w-0">
          <AccordionPrimitive.Trigger
            aria-label={triggerAriaLabel}
            className={`group flex w-full min-w-0 items-center justify-between gap-2 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${triggerClassName}`}
          >
            <div className="min-w-0 flex-1">{trigger}</div>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-[var(--gray-10)] transition-transform duration-200 group-data-[state=open]:rotate-180"
              aria-hidden="true"
            />
          </AccordionPrimitive.Trigger>
        </AccordionPrimitive.Header>
        <AccordionPrimitive.Content className={`min-w-0 overflow-hidden ${contentClassName}`}>
          {children}
        </AccordionPrimitive.Content>
      </AccordionPrimitive.Item>
    </AccordionPrimitive.Root>
  );
}

export interface RadixTooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
}

export function RadixTooltip({
  content,
  children,
  side = 'top',
  align = 'center',
}: RadixTooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={10}
          className="z-50 max-w-[min(86vw,260px)] rounded-lg border border-[var(--ds-footer-border)] bg-[var(--ds-footer-bg)] px-2.5 py-1.5 text-[11px] font-medium leading-snug text-[var(--ds-footer-text)] shadow-lg"
        >
          {content}
          <TooltipPrimitive.Arrow className="fill-[var(--ds-footer-bg)]" />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export interface RadixHelpDialogProps {
  trigger: React.ReactNode;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function RadixHelpDialog({
  trigger,
  title,
  description,
  children,
}: RadixHelpDialogProps) {
  return (
    <DialogPrimitive.Root>
      <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-[1px]" />
        <DialogPrimitive.Content
          className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,520px)] max-h-[85vh] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-surface)] p-5 text-[var(--ds-text)] shadow-2xl focus:outline-none"
        >
          <div className="flex items-start justify-between gap-3 border-b border-[var(--ds-border)] pb-3">
            <div className="min-w-0 space-y-0.5">
              <DialogPrimitive.Title className="text-base sm:text-lg font-bold tracking-tight text-[var(--ds-text)]">
                {title}
              </DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="text-xs text-[var(--ds-text-muted)]">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close
              aria-label="Pencereyi kapat"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--ds-border)] bg-[var(--ds-bg)] text-[var(--ds-text-muted)] transition hover:border-[var(--ds-accent)] hover:text-[var(--ds-text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>
          <div className="pt-3.5 text-sm leading-relaxed text-[var(--ds-text)] space-y-3">
            {children}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface RadixInfoPopoverProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'start' | 'center' | 'end';
  maxWidthClass?: string;
}

export function RadixInfoPopover({
  trigger,
  children,
  align = 'end',
  maxWidthClass = 'w-[min(92vw,340px)]',
}: RadixInfoPopoverProps) {
  return (
    <Popover.Root>
      <Popover.Trigger>{trigger}</Popover.Trigger>
      <Popover.Content
        align={align}
        sideOffset={6}
        collisionPadding={10}
        className={`${maxWidthClass} max-h-[75vh] overflow-y-auto`}
      >
        {children}
      </Popover.Content>
    </Popover.Root>
  );
}

export interface RadixSelectOption {
  value: string;
  label: string;
}

export interface RadixSelectProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: ReadonlyArray<RadixSelectOption>;
  ariaLabel: string;
  placeholder?: string;
  className?: string;
}

export function RadixSelect({
  id,
  value,
  onValueChange,
  options,
  ariaLabel,
  placeholder,
  className = '',
}: RadixSelectProps) {
  return (
    <Select.Root value={value} onValueChange={onValueChange} size="2">
      <Select.Trigger
        id={id}
        aria-label={ariaLabel}
        placeholder={placeholder}
        className={className}
      />
      <Select.Content collisionPadding={10}>
        {options.map((opt) => (
          <Select.Item key={opt.value} value={opt.value}>
            {opt.label}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  );
}

export interface RadixSwitchProps {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
}

export function RadixSwitch({
  id,
  checked,
  onCheckedChange,
  label,
}: RadixSwitchProps) {
  return (
    <div className="inline-flex items-center gap-2 pb-1.5">
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        color="amber"
        highContrast
      />
      <label
        htmlFor={id}
        className="text-xs font-medium text-[var(--ds-text)] cursor-pointer select-none"
      >
        {label}
      </label>
    </div>
  );
}

export interface RadixScrollAreaProps {
  children: React.ReactNode;
  className?: string;
  viewportClassName?: string;
}

export function RadixScrollArea({
  children,
  className = '',
  viewportClassName = '',
}: RadixScrollAreaProps) {
  return (
    <ScrollAreaPrimitive.Root
      type="auto"
      className={`relative overflow-hidden ${className}`}
    >
      <ScrollAreaPrimitive.Viewport
        className={`h-full w-full rounded-[inherit] ${viewportClassName}`}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollAreaPrimitive.Scrollbar
        orientation="vertical"
        className="flex touch-none select-none p-0.5 transition-colors w-2"
      >
        <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-stone-300/90 hover:bg-stone-400" />
      </ScrollAreaPrimitive.Scrollbar>
      <ScrollAreaPrimitive.Scrollbar
        orientation="horizontal"
        className="flex touch-none select-none flex-col p-0.5 transition-colors h-2"
      >
        <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-stone-300/90 hover:bg-stone-400" />
      </ScrollAreaPrimitive.Scrollbar>
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

export interface RadixDropdownNavItem {
  href: string;
  label: string;
  active?: boolean;
}

export interface RadixDropdownNavProps {
  label?: string;
  items: ReadonlyArray<RadixDropdownNavItem>;
}

export function RadixDropdownNav({
  label = 'Menü',
  items,
}: RadixDropdownNavProps) {
  return (
    <DropdownMenuPrimitive.Root>
      <DropdownMenuPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label={`${label} aç veya kapat`}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ds-text)] transition hover:border-[var(--ds-accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <Menu className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </button>
      </DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align="start"
          sideOffset={6}
          collisionPadding={10}
          className="z-50 min-w-52 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-surface)] p-1.5 text-sm text-[var(--ds-text)] shadow-xl"
        >
          {items.map((item) => (
            <DropdownMenuPrimitive.Item key={item.href} asChild>
              <Link
                href={item.href}
                aria-current={item.active ? 'page' : undefined}
                className={`flex items-center rounded-lg px-3 py-2 text-xs font-semibold outline-none transition ${
                  item.active
                    ? 'bg-emerald-700 text-white'
                    : 'text-[var(--ds-text)] hover:bg-[var(--ds-surface-muted)] focus:bg-[var(--ds-surface-muted)]'
                }`}
              >
                {item.label}
              </Link>
            </DropdownMenuPrimitive.Item>
          ))}
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
}
