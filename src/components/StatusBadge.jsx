import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function StatusBadge({ status, size = 'md' }) {
  const { t } = useLanguage();
  const label = t(`status.${status}`, status);

  const styles = {
    ELIGIBLE:
      'bg-emerald-50 text-emerald-800 border-emerald-200/90 shadow-[0_1px_2px_rgba(16,185,129,0.08)]',
    'POSSIBLY ELIGIBLE':
      'bg-amber-50 text-amber-800 border-amber-200/90 shadow-[0_1px_2px_rgba(245,158,11,0.08)]',
    'NOT ELIGIBLE':
      'bg-stone-100 text-stone-600 border-stone-200/90',
  };

  const icons = {
    ELIGIBLE: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />,
    'POSSIBLY ELIGIBLE': <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />,
    'NOT ELIGIBLE': <XCircle className="w-3.5 h-3.5 text-stone-400 shrink-0" />,
  };

  const sizeClass =
    size === 'sm' ? 'px-2.5 py-0.5 text-[11px] gap-1.5' : 'px-3 py-1 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center font-bold tracking-wide border rounded-full ${
        styles[status] || styles['POSSIBLY ELIGIBLE']
      } ${sizeClass}`}
    >
      {icons[status]}
      <span>{label}</span>
    </span>
  );
}

export function LevelBadge({ level }) {
  const isCentral = level === 'Central';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide border ${
        isCentral
          ? 'bg-emerald-950/5 text-emerald-900 border-emerald-900/15'
          : 'bg-amber-100/70 text-amber-950 border-amber-300/70'
      }`}
    >
      {level}
    </span>
  );
}
