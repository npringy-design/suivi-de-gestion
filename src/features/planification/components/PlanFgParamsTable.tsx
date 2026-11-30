import { formatEuroSymbol, formatPercent } from '@/lib/formatters';
import type { FgForecastLineSettings, FgForecastMode } from '@/types/dataTypes';

import { analyseGlass, analyseLabel } from '../../analyse/components/analyseStyles';
import type { FgLineForecast } from '../fgForecast';

import PlanFgSpreadEditor from './PlanFgSpreadEditor';
import PlanNumberInput from './PlanNumberInput';

type PlanFgParamsTableProps = {
  lines: FgLineForecast[];
  mode: FgForecastMode;
  n2Year: number;
  n1Year: number;
  caByMonth: number[];
  onLine: (key: string, patch: Partial<FgForecastLineSettings>) => void;
};

const th = `px-2 py-2 text-right ${analyseLabel}`;
const td = 'px-2 py-1.5 text-right text-xs font-semibold tabular-nums text-cyan-50';

// Paramètres par ligne EDG : réalisés de référence, poids, % retenu (saisi en mode Individuel), montant annuel, répartition.
export default function PlanFgParamsTable({ lines, mode, n2Year, n1Year, caByMonth, onLine }: PlanFgParamsTableProps) {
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
                <PlanFgSpreadEditor line={line} caByMonth={caByMonth} onLine={onLine} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
