import { MONTH_NAMES_SHORT } from '@/lib/constants';
import { formatEuro, formatEuroSymbol, formatPercent } from '@/lib/formatters';

import { analyseGlass, analyseLabel } from '../../analyse/components/analyseStyles';
import { hasRemainder, spreadShortLabel, type FgForecastResult } from '../fgForecast';

type PlanFgResultGridProps = {
  result: FgForecastResult;
};

const th = `px-2 py-2 text-right ${analyseLabel}`;
const td = 'px-2 py-1.5 text-right text-xs font-semibold tabular-nums text-cyan-50';
const foot = `${td} font-black text-amber-50`;

const money = (value: number | undefined): string => (value === undefined ? '—' : formatEuro(Math.round(value)));

// Grille à reporter dans les EDG mensuels : 8 lignes × 12 mois, montants positifs.
export default function PlanFgResultGrid({ result }: PlanFgResultGridProps) {
  return (
    <div className={`${analyseGlass} overflow-x-auto`}>
      <table className="w-full min-w-[1280px] border-collapse">
        <thead>
          <tr className="border-b border-white/10">
            <th className={`${th} text-left`}>Poste EDG</th>
            {MONTH_NAMES_SHORT.map(name => <th key={name} className={th}>{name}</th>)}
            <th className={th}>Total</th>
          </tr>
        </thead>
        <tbody>
          {result.lines.map(line => (
            <tr key={line.key} className="border-b border-white/5">
              <td className={`${td} text-left font-bold text-amber-50`}>{line.label}</td>
              {line.monthly
                ? line.monthly.map((value, month) => <td key={month} className={td}>{money(value)}</td>)
                : <td colSpan={12} className={`${td} text-center text-amber-200`}>{line.issue}</td>}
              <td className={`${td} font-black`}>
                {line.monthly ? money(line.monthly.reduce((t, v) => t + v, 0)) : '—'}
                <div className="text-[10px] font-semibold text-cyan-100/50">{spreadShortLabel(line.spread, line.months)}</div>
                {hasRemainder(line.remainder) && (
                  <div className="text-[10px] font-bold text-rose-300">Écart : {formatEuroSymbol(line.remainder ?? 0)}</div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-white/20">
            <td className={`${foot} text-left`}>Total FG</td>
            {result.monthTotals.map((value, month) => <td key={month} className={foot}>{money(value)}</td>)}
            <td className={foot}>{money(result.totalAnnual)}</td>
          </tr>
          <tr>
            <td className={`${td} text-left text-cyan-100/70`}>CA prévisionnel</td>
            {result.caByMonth.map((value, month) => <td key={month} className={`${td} text-cyan-100/70`}>{money(value)}</td>)}
            <td className={`${td} text-cyan-100/70`}>{money(result.caAnnual)}</td>
          </tr>
          <tr>
            <td className={`${td} text-left text-cyan-100/70`}>% du CA</td>
            {result.monthPcts.map((value, month) => <td key={month} className={`${td} text-cyan-100/70`}>{value === null ? '—' : formatPercent(value)}</td>)}
            <td className={`${td} text-cyan-100/70`}>{result.caAnnual > 0 ? formatPercent((result.totalAnnual / result.caAnnual) * 100) : '—'}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
