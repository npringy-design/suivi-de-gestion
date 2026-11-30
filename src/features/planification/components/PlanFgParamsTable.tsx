import { MONTH_NAMES_SHORT } from '@/lib/constants';
import { formatEuroSymbol, formatPercent } from '@/lib/formatters';
import type { FgForecastLineSettings, FgForecastMode, FgSpreadMode } from '@/types/dataTypes';

import { analyseGlass, analyseLabel } from '../../analyse/components/analyseStyles';
import { FG_SPREAD_LABELS, type FgLineForecast } from '../fgForecast';

import PlanNumberInput from './PlanNumberInput';

type PlanFgParamsTableProps = {
  lines: FgLineForecast[];
  mode: FgForecastMode;
  n2Year: number;
  n1Year: number;
  onLine: (key: string, patch: Partial<FgForecastLineSettings>) => void;
};

const th = `px-2 py-2 text-right ${analyseLabel}`;
const td = 'px-2 py-1.5 text-right text-xs font-semibold tabular-nums text-cyan-50';
const SPREADS = Object.keys(FG_SPREAD_LABELS) as FgSpreadMode[];

// Paramètres par ligne EDG : réalisés de référence, poids, % retenu (saisi en mode Individuel), montant annuel, répartition.
export default function PlanFgParamsTable({ lines, mode, n2Year, n1Year, onLine }: PlanFgParamsTableProps) {
  const toggleMonth = (line: FgLineForecast, month: number) => {
    const months = line.months.includes(month) ? line.months.filter(m => m !== month) : [...line.months, month].sort((a, b) => a - b);
    onLine(line.key, { months });
  };

  return (
    <div className={`${analyseGlass} overflow-x-auto`}>
      <table className="w-full min-w-[1180px] border-collapse">
        <thead>
          <tr className="border-b border-white/10">
            <th className={`${th} text-left`}>Poste EDG</th>
            <th className={th}>Réalisé {n2Year}</th>
            <th className={th}>% CA {n2Year}</th>
            <th className={th}>Réalisé {n1Year}</th>
            <th className={th}>% CA {n1Year}</th>
            <th className={th}>Poids</th>
            <th className={th}>% retenu</th>
            <th className={th}>Montant annuel prévu</th>
            <th className={`${th} text-left`}>Répartition</th>
          </tr>
        </thead>
        <tbody>
          {lines.map(line => (
            <tr key={line.key} className="border-b border-white/5 align-top">
              <td className={`${td} text-left font-bold text-amber-50`}>{line.label}</td>
              <td className={td}>{formatEuroSymbol(line.amountN2)}</td>
              <td className={td}>{formatPercent(line.pctN2)}</td>
              <td className={td}>{formatEuroSymbol(line.amountN1)}</td>
              <td className={td}>{formatPercent(line.pctN1)}</td>
              <td className={td}>{formatPercent(line.weight * 100)}</td>
              <td className={td}>
                {mode === 'individuel' ? (
                  <PlanNumberInput
                    value={line.pct}
                    onCommit={value => onLine(line.key, { pct: value })}
                    allowEmpty
                    step={0.01}
                    placeholder={line.averagePct.toFixed(2)}
                    ariaLabel={`% du CA ${line.label}`}
                    className="max-w-[5.5rem]"
                  />
                ) : (line.pct === null ? '—' : formatPercent(line.pct))}
              </td>
              <td className={td}>{line.annual === null ? '—' : formatEuroSymbol(line.annual)}</td>
              <td className="px-2 py-1.5 text-left text-xs">
                <select
                  value={line.spread}
                  aria-label={`Répartition ${line.label}`}
                  onChange={event => onLine(line.key, { spread: event.target.value as FgSpreadMode })}
                  className="rounded-md border border-white/10 bg-slate-900 px-1.5 py-1 text-xs font-bold text-white outline-none focus:border-cyan-300"
                >
                  {SPREADS.map(spread => <option key={spread} value={spread}>{FG_SPREAD_LABELS[spread]}</option>)}
                </select>
                {line.spread === 'mois' && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {MONTH_NAMES_SHORT.map((name, month) => (
                      <label key={name} className="flex items-center gap-0.5 text-[10px] font-semibold text-cyan-50/80">
                        <input type="checkbox" checked={line.months.includes(month)} onChange={() => toggleMonth(line, month)} />
                        {name}
                      </label>
                    ))}
                  </div>
                )}
                {line.issue && line.pct !== null && <div className="mt-1 text-[11px] font-bold text-amber-200">{line.issue}</div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
