import { RotateCcw } from 'lucide-react';

import { formatEuroSymbol } from '@/lib/formatters';
import type { FgForecastMode } from '@/types/dataTypes';

import { analyseGlass, analyseLabel } from '../../analyse/components/analyseStyles';
import { usePreviFg } from '../hooks/usePreviFg';

import PlanFgParamsTable from './PlanFgParamsTable';
import PlanFgResultGrid from './PlanFgResultGrid';
import PlanNumberInput from './PlanNumberInput';

type PlanFgSectionProps = {
  targetYear: number;
  isLoading: boolean;
};

const MODES: [FgForecastMode, string][] = [['enveloppe', 'Enveloppe'], ['individuel', 'Individuel']];

// Onglet « Prévi FG » de la Planification : frais généraux de l'année cible, à saisir dans les EDG mensuels.
export default function PlanFgSection({ targetYear, isLoading }: PlanFgSectionProps) {
  const fg = usePreviFg(targetYear);
  const { settings, result } = fg;
  const envelopeAmount = settings.totalPct === null ? null : (settings.totalPct / 100) * fg.caAnnual;

  return (
    <div className="grid gap-4">
      <div className={`${analyseGlass} flex flex-wrap items-end gap-5 px-4 py-3`}>
        <div>
          <div className={analyseLabel}>Mode</div>
          <div className="mt-1 flex gap-1">
            {MODES.map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => fg.updateSettings({ mode })}
                className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wide ${settings.mode === mode ? 'bg-amber-300 text-slate-900' : 'bg-white/[0.07] text-cyan-100/70 hover:bg-white/15'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {settings.mode === 'enveloppe' && (
          <div className="w-32">
            <div className={analyseLabel}>% FG total</div>
            <PlanNumberInput value={settings.totalPct} onCommit={value => fg.updateSettings({ totalPct: value })} allowEmpty step={0.01} ariaLabel="% FG total" className="mt-1" />
          </div>
        )}
        {settings.mode === 'enveloppe' && (
          <div>
            <div className={analyseLabel}>Montant total FG</div>
            <div className="mt-1 text-sm font-black tabular-nums text-amber-50">{envelopeAmount === null || fg.issues.length > 0 ? '—' : formatEuroSymbol(envelopeAmount)}</div>
          </div>
        )}
        <div>
          <div className={analyseLabel}>CA prévisionnel {targetYear}</div>
          <div className="mt-1 text-sm font-black tabular-nums text-amber-50">{formatEuroSymbol(fg.caAnnual)}</div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          {fg.savedAt && (
            <span className="text-[11px] font-semibold text-emerald-200/80">
              Prévi FG enregistrée à {new Date(fg.savedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <button
            type="button"
            onClick={() => { if (window.confirm(`Réinitialiser la prévi FG ${targetYear} ?`)) fg.resetDraft(); }}
            className="flex items-center gap-2 rounded-lg border border-cyan-200/30 bg-white/[0.06] px-3 py-2 text-xs font-black uppercase tracking-wide text-cyan-50 hover:bg-white/15"
          >
            <RotateCcw size={14} />
            Réinitialiser FG
          </button>
        </div>
      </div>

      {isLoading && <div className="text-xs font-semibold text-cyan-50/60">Chargement des données {fg.n2Year}, {fg.n1Year} et {targetYear}…</div>}

      {!isLoading && fg.issues.map(issue => (
        <div key={issue} role="alert" className="rounded-xl border border-amber-300/40 bg-amber-400/10 px-4 py-2 text-xs font-bold text-amber-200">{issue}</div>
      ))}

      {!isLoading && result && (
        <>
          <PlanFgParamsTable lines={result.lines} mode={settings.mode} n2Year={fg.n2Year} n1Year={fg.n1Year} caByMonth={result.caByMonth} onLine={fg.updateLine} />
          <PlanFgResultGrid result={result} />
          <p className="text-[11px] font-semibold text-cyan-50/40">
            Montants en positif (signe moins à mettre dans l&apos;Excel). Réalisés {fg.n2Year} et {fg.n1Year} en année civile, EDG saisis ou importés, sinon valeurs automatiques de l&apos;EDG. CA prévisionnel = Prévisions {targetYear} écrites dans le suivi (VAE budget comprise).
          </p>
        </>
      )}
    </div>
  );
}
