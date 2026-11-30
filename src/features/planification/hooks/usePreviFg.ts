import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useData } from '@/contexts/DataContext';
import { MONTH_NAMES } from '@/lib/constants';
import { parseMoneyValue } from '@/lib/money';
import { useHasLimonade } from '@/lib/useHasLimonade';
import { createBudgetVaeLookup } from '@/features/dashboard/budgetVae';
import { buildEdgAutoContext } from '@/features/edg/edgFgMapping';
import { computeMonthDashboard, getAutoRealiseValues, getCaBudgetMonth, getCaRealiseMonth } from '@/features/edg/edgRealtimeSources';
import type { CompanySettings, EdgChargesConfig, FgForecastDraft, FgForecastLineSettings, FgForecastSettings, MonthData } from '@/types/dataTypes';

import {
  computeFgForecast,
  computeLineReferences,
  DEFAULT_FG_FORECAST_SETTINGS,
  FG_FORECAST_LINES,
  lineSettingsOf,
  type FgYearActuals,
} from '../fgForecast';

const ALL_MONTHS = Array.from({ length: 12 }, (_, month) => month);
const DRAFT_SAVE_DELAY_MS = 800;

const settingsFor = (drafts: CompanySettings['fgForecastDrafts'], year: number): FgForecastSettings => {
  const stored = drafts?.[String(year)]?.settings;
  return stored ? { ...DEFAULT_FG_FORECAST_SETTINGS(), ...stored } : DEFAULT_FG_FORECAST_SETTINGS();
};

// Réalisé EDG d'une année civile (janvier à décembre) : saisie / import du mois, sinon valeur auto (même calcul
// qu'EdgMensuel). Les charges, stockées en négatif, sont passées en positif.
const yearActuals = (
  allData: Record<number, Record<number, MonthData>>,
  year: number,
  hasLimonade: boolean,
  chargesConfig: EdgChargesConfig,
  edgSettings: Pick<CompanySettings, 'edgFgMapping' | 'fixedMonthlyCosts'>,
): FgYearActuals => {
  const caByMonth: number[] = [];
  const linesByMonth: Record<string, number[]> = Object.fromEntries(FG_FORECAST_LINES.map(({ key }) => [key, [] as number[]]));
  ALL_MONTHS.forEach(month => {
    const monthData = allData[year]?.[month];
    const dashboard = computeMonthDashboard(monthData, month, year, hasLimonade);
    caByMonth.push(getCaRealiseMonth(dashboard, month, year));
    const auto = getAutoRealiseValues(dashboard, month, year, buildEdgAutoContext(monthData, chargesConfig, edgSettings));
    FG_FORECAST_LINES.forEach(({ key }) => {
      const override = monthData?.edgMensuelRealise?.[key];
      const value = override !== undefined && override !== '' ? parseMoneyValue(override) : (auto[key] ?? 0);
      linesByMonth[key].push(Math.abs(value));
    });
  });
  return { year, caByMonth, linesByMonth };
};

const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);

// Prévi frais généraux de l'année cible de la Planification. Brouillon sauvegardé dans
// companySettings.fgForecastDrafts (par année cible), comme le brouillon de planification.
export function usePreviFg(targetYear: number) {
  const { allData, companySettings, updateCompanySettings, edgChargesConfig } = useData();
  const hasLimonade = useHasLimonade();
  const [n2Year, n1Year] = [targetYear - 2, targetYear - 1];

  const restoredRef = useRef<{ year: number; settings: FgForecastSettings }>({ year: targetYear, settings: settingsFor(companySettings.fgForecastDrafts, targetYear) });
  const [settings, setSettings] = useState<FgForecastSettings>(restoredRef.current.settings);

  // Seuls le rattachement FG et les frais fixes servent au réalisé auto : la sauvegarde du brouillon ne relance pas le calcul.
  const { edgFgMapping, fixedMonthlyCosts } = companySettings;
  const edgSettings = useMemo(() => ({ edgFgMapping, fixedMonthlyCosts }), [edgFgMapping, fixedMonthlyCosts]);
  const n2 = useMemo(() => yearActuals(allData, n2Year, hasLimonade, edgChargesConfig, edgSettings), [allData, n2Year, hasLimonade, edgChargesConfig, edgSettings]);
  const n1 = useMemo(() => yearActuals(allData, n1Year, hasLimonade, edgChargesConfig, edgSettings), [allData, n1Year, hasLimonade, edgChargesConfig, edgSettings]);

  // CA prévisionnel = Prévisions écrites dans le suivi de l'année cible (CA budget jour + VAE budget, comme l'EDG).
  const caByMonth = useMemo(() => {
    const vaeLookup = createBudgetVaeLookup(allData, targetYear);
    return ALL_MONTHS.map(month => getCaBudgetMonth(computeMonthDashboard(allData[targetYear]?.[month], month, targetYear, hasLimonade, vaeLookup), month, targetYear));
  }, [allData, targetYear, hasLimonade]);

  // Données manquantes : message au lieu d'un calcul à 0.
  const issues = useMemo(() => {
    const list: string[] = [];
    [n2, n1].forEach(({ year, caByMonth: ca, linesByMonth }) => {
      if (sum(ca) <= 0) list.push(`CA réalisé ${year} absent : importez le suivi de gestion ${year}.`);
      if (FG_FORECAST_LINES.every(({ key }) => sum(linesByMonth[key] ?? []) === 0)) list.push(`EDG réalisé ${year} absent sur les 8 lignes : importez les EDG mensuels ${year}.`);
    });
    const missingMonths = ALL_MONTHS.filter(month => caByMonth[month] <= 0);
    if (missingMonths.length > 0) {
      list.push(`CA prévisionnel ${targetYear} absent pour : ${missingMonths.map(month => MONTH_NAMES[month]).join(', ')}. Écrivez la planification dans les Prévisions ${targetYear} (bouton « Écrire dans les Prévisions »).`);
    }
    return list;
  }, [n2, n1, caByMonth, targetYear]);

  const references = useMemo(() => computeLineReferences(n2, n1), [n2, n1]);
  const result = useMemo(
    () => (issues.length > 0 ? null : computeFgForecast(references, settings, caByMonth, n1)),
    [issues, references, settings, caByMonth, n1],
  );

  // --- Brouillon (fgForecastDrafts), updater fonctionnel : ne recouvre pas le brouillon de planification ---
  const pendingRef = useRef<{ year: number; settings: FgForecastSettings } | null>(null);
  const timerRef = useRef<number | null>(null);

  const flushDraft = useCallback(() => {
    if (timerRef.current !== null) { window.clearTimeout(timerRef.current); timerRef.current = null; }
    const pending = pendingRef.current;
    pendingRef.current = null;
    if (!pending) return;
    const draft: FgForecastDraft = { settings: pending.settings, savedAt: new Date().toISOString() };
    updateCompanySettings(prev => ({ ...prev, fgForecastDrafts: { ...prev.fgForecastDrafts, [String(pending.year)]: draft } }));
  }, [updateCompanySettings]);

  useEffect(() => {
    if (settings === restoredRef.current.settings) return;
    pendingRef.current = { year: restoredRef.current.year, settings };
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(flushDraft, DRAFT_SAVE_DELAY_MS);
  }, [settings, flushDraft]);

  useEffect(() => flushDraft, [flushDraft]);

  // Changement d'année cible, ou brouillon arrivé du cloud alors que rien n'a été modifié : restauration.
  const storedDraft = companySettings.fgForecastDrafts?.[String(targetYear)];
  useEffect(() => {
    const yearChanged = restoredRef.current.year !== targetYear;
    if (!yearChanged && settings !== restoredRef.current.settings) return;
    if (yearChanged) flushDraft();
    const next = settingsFor(companySettings.fgForecastDrafts, targetYear);
    if (!yearChanged && JSON.stringify(next) === JSON.stringify(restoredRef.current.settings)) return;
    restoredRef.current = { year: targetYear, settings: next };
    setSettings(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seuls l'année cible et le brouillon stocké déclenchent la restauration
  }, [targetYear, storedDraft]);

  const updateSettings = useCallback((patch: Partial<FgForecastSettings>) => {
    setSettings(current => ({ ...current, ...patch }));
  }, []);

  const updateLine = useCallback((key: string, patch: Partial<FgForecastLineSettings>) => {
    setSettings(current => ({ ...current, lines: { ...current.lines, [key]: { ...lineSettingsOf(current, key), ...patch } } }));
  }, []);

  const resetDraft = useCallback(() => {
    if (timerRef.current !== null) { window.clearTimeout(timerRef.current); timerRef.current = null; }
    pendingRef.current = null;
    updateCompanySettings(prev => {
      const { [String(targetYear)]: _removed, ...rest } = prev.fgForecastDrafts ?? {};
      return { ...prev, fgForecastDrafts: rest };
    });
    const defaults = DEFAULT_FG_FORECAST_SETTINGS();
    restoredRef.current = { year: targetYear, settings: defaults };
    setSettings(defaults);
  }, [targetYear, updateCompanySettings]);

  return {
    settings, updateSettings, updateLine, resetDraft,
    savedAt: storedDraft?.savedAt ?? null,
    references, result, issues,
    caAnnual: sum(caByMonth),
    n2Year, n1Year,
  };
}
