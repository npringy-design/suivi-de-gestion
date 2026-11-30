import { useState } from 'react';

import { MONTH_NAMES_SHORT } from '@/lib/constants';
import { formatDecimal, formatEuroSymbol } from '@/lib/formatters';
import type { FgForecastLineSettings, FgSpreadMode } from '@/types/dataTypes';

import { FG_SPREAD_LABELS, hasRemainder, spreadRemainderByCa, topCaMonths, type FgLineForecast } from '../fgForecast';

import PlanNumberInput from './PlanNumberInput';

type PlanFgSpreadEditorProps = {
  line: FgLineForecast;
  caByMonth: number[];
  onLine: (key: string, patch: Partial<FgForecastLineSettings>) => void;
};

const SPREADS = Object.keys(FG_SPREAD_LABELS) as FgSpreadMode[];
const kEuro = (value: number): string => `${formatDecimal(value / 1000, 0)} k€`;
const button = 'rounded-md border border-cyan-200/30 bg-white/[0.06] px-2 py-1 text-[10px] font-black uppercase tracking-wide text-cyan-50 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40';

// Cellule « Répartition » d'une ligne : mode, mois cochés (avec CA prévi) ou saisie par mois.
export default function PlanFgSpreadEditor({ line, caByMonth, onLine }: PlanFgSpreadEditorProps) {
  const [topCount, setTopCount] = useState(4);
  const byMonths = line.spread === 'mois' || line.spread === 'moisCa';

  const toggleMonth = (month: number) => {
    const months = line.months.includes(month) ? line.months.filter(m => m !== month) : [...line.months, month].sort((a, b) => a - b);
    onLine(line.key, { months });
  };

  const setAmount = (month: number, value: number | null) => {
    const { [month]: _previous, ...rest } = line.monthAmounts;
    onLine(line.key, { monthAmounts: value === null ? rest : { ...rest, [month]: value } });
  };

  const filled = line.annual === null ? null : spreadRemainderByCa(line.annual, line.monthAmounts, caByMonth);

  return (
    <div className="grid gap-1.5">
      <select
        value={line.spread}
        aria-label={`Répartition ${line.label}`}
        onChange={event => onLine(line.key, { spread: event.target.value as FgSpreadMode })}
        className="w-fit rounded-md border border-white/10 bg-slate-900 px-1.5 py-1 text-xs font-bold text-white outline-none focus:border-cyan-300"
      >
        {SPREADS.map(spread => <option key={spread} value={spread}>{FG_SPREAD_LABELS[spread]}</option>)}
      </select>

      {byMonths && (
        <>
          <div className="flex items-center gap-1.5">
            <div className="w-14">
              <PlanNumberInput
                value={topCount}
                onCommit={value => setTopCount(Math.min(12, Math.max(1, Math.round(value ?? 4))))}
                ariaLabel={`Nombre de mois ${line.label}`}
              />
            </div>
            <button type="button" className={button} onClick={() => onLine(line.key, { months: topCaMonths(caByMonth, topCount) })}>
              Plus gros mois
            </button>
          </div>
          <div className="flex flex-wrap gap-1">
            {MONTH_NAMES_SHORT.map((name, month) => (
              <label key={name} className="flex w-11 flex-col items-center text-[10px] font-semibold text-cyan-50/80">
                <span className="flex items-center gap-0.5">
                  <input type="checkbox" checked={line.months.includes(month)} onChange={() => toggleMonth(month)} />
                  {name}
                </span>
                <span className="tabular-nums text-cyan-100/50">{kEuro(caByMonth[month] ?? 0)}</span>
              </label>
            ))}
          </div>
        </>
      )}

      {line.spread === 'manuel' && (
        <>
          <div className="grid grid-cols-6 gap-1">
            {MONTH_NAMES_SHORT.map((name, month) => (
              <label key={name} className="text-[10px] font-semibold text-cyan-50/80">
                {name}
                <PlanNumberInput
                  value={line.monthAmounts[month] ?? null}
                  onCommit={value => setAmount(month, value)}
                  allowEmpty
                  step={0.01}
                  placeholder={kEuro(caByMonth[month] ?? 0)}
                  ariaLabel={`${line.label} ${name}`}
                />
              </label>
            ))}
          </div>
          {line.remainder !== null && (
            <div className={`text-[11px] font-bold ${hasRemainder(line.remainder) ? 'text-rose-300' : 'text-emerald-300'}`}>
              Reste à répartir : {formatEuroSymbol(hasRemainder(line.remainder) ? line.remainder : 0)}
            </div>
          )}
          <button
            type="button"
            className={`${button} w-fit`}
            disabled={filled === null}
            title={filled === null ? 'Aucun mois vide avec du CA prévi, ou % de la ligne non saisi.' : undefined}
            onClick={() => { if (filled) onLine(line.key, { monthAmounts: filled }); }}
          >
            Répartir le reste au prorata du CA
          </button>
        </>
      )}

      {line.issue && line.pct !== null && <div className="text-[11px] font-bold text-amber-200">{line.issue}</div>}
    </div>
  );
}
