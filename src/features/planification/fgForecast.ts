import type { FgForecastLineSettings, FgForecastSettings, FgSpreadMode } from '@/types/dataTypes';

// Prévi frais généraux de l'année cible : calculs purs, sans React.
// Tous les montants sont positifs (les charges EDG stockées en négatif sont passées en valeur absolue en amont).
// Les % du CA sont en points (2,5 = 2,5 %).

// Lignes EDG concernées, dans l'ordre de l'EDG (libellés identiques à BudgetEdgAnnuel / EdgMensuel).
export const FG_FORECAST_LINES: readonly { key: string; label: string }[] = [
  { key: 'prestation_anim', label: 'Prestation animation + décoration' },
  { key: 'pub_locale', label: 'Publicité locale + Com Agence + Annonces' },
  { key: 'produits_entretien', label: "Produits d'entretien et linge à jeter" },
  { key: 'fournitures_bureau', label: "Fournitures d'exploitation et de bureau" },
  { key: 'materiel_outillage', label: 'Matériel et outillage' },
  { key: 'vetement_pro', label: 'Vêtement professionnel' },
  { key: 'entretien_locaux', label: 'Entretien & répar. locaux.' },
  { key: 'energie', label: 'Energie' },
];

export const FG_SPREAD_LABELS: Record<FgSpreadMode, string> = {
  prorata: 'Prorata du CA',
  fixe: 'Fixe (1/12)',
  mois: 'Mois choisis',
  profilN1: 'Profil N-1',
};

const MONTHS = Array.from({ length: 12 }, (_, month) => month);

// Réalisé d'une année de référence : CA et montant de chaque ligne, mois par mois (12 valeurs).
export type FgYearActuals = {
  year: number;
  caByMonth: number[];
  linesByMonth: Record<string, number[]>;
};

export type FgLineReference = {
  key: string;
  label: string;
  amountN2: number;
  pctN2: number;
  amountN1: number;
  pctN1: number;
  averagePct: number;
  weight: number; // part de la ligne dans la somme des moyennes (0 à 1)
};

export type FgLineForecast = FgLineReference & {
  pct: number | null; // % retenu (null = non saisi)
  annual: number | null;
  spread: FgSpreadMode;
  months: number[];
  monthly: number[] | null; // null = répartition impossible (voir issue)
  issue: string | null;
};

export type FgForecastResult = {
  lines: FgLineForecast[];
  caAnnual: number;
  caByMonth: number[];
  totalPct: number | null; // % FG total retenu (somme des % de ligne)
  totalAnnual: number;
  monthTotals: number[];
  monthPcts: (number | null)[];
};

const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);

export const DEFAULT_FG_LINE_SETTINGS: FgForecastLineSettings = { pct: null, spread: 'prorata', months: [] };

export const DEFAULT_FG_FORECAST_SETTINGS = (): FgForecastSettings => ({
  mode: 'enveloppe',
  totalPct: null,
  lines: {},
});

export const lineSettingsOf = (settings: FgForecastSettings, key: string): FgForecastLineSettings =>
  ({ ...DEFAULT_FG_LINE_SETTINGS, ...settings.lines[key] });

// % du CA de chaque ligne sur N-2 et N-1, moyenne des deux, poids = moyenne / somme des moyennes des 8 lignes.
export const computeLineReferences = (n2: FgYearActuals, n1: FgYearActuals): FgLineReference[] => {
  const caN2 = sum(n2.caByMonth);
  const caN1 = sum(n1.caByMonth);
  const base = FG_FORECAST_LINES.map(({ key, label }) => {
    const amountN2 = sum(n2.linesByMonth[key] ?? []);
    const amountN1 = sum(n1.linesByMonth[key] ?? []);
    const pctN2 = caN2 > 0 ? (amountN2 / caN2) * 100 : 0;
    const pctN1 = caN1 > 0 ? (amountN1 / caN1) * 100 : 0;
    return { key, label, amountN2, pctN2, amountN1, pctN1, averagePct: (pctN2 + pctN1) / 2 };
  });
  const totalAverage = sum(base.map(line => line.averagePct));
  return base.map(line => ({ ...line, weight: totalAverage > 0 ? line.averagePct / totalAverage : 0 }));
};

// Répartition mensuelle du montant annuel d'une ligne.
export const spreadLine = (
  pct: number,
  annual: number,
  spread: FgSpreadMode,
  months: readonly number[],
  caByMonth: readonly number[],
  n1Monthly: readonly number[],
): { monthly: number[] | null; issue: string | null } => {
  if (spread === 'prorata') return { monthly: MONTHS.map(month => (pct / 100) * (caByMonth[month] ?? 0)), issue: null };
  if (spread === 'fixe') return { monthly: MONTHS.map(() => annual / 12), issue: null };
  if (spread === 'mois') {
    const chosen = new Set(months.filter(month => month >= 0 && month < 12));
    if (chosen.size === 0) return { monthly: null, issue: 'Cochez au moins un mois.' };
    return { monthly: MONTHS.map(month => (chosen.has(month) ? annual / chosen.size : 0)), issue: null };
  }
  const n1Total = sum(n1Monthly);
  if (n1Total <= 0) return { monthly: null, issue: 'Pas de réalisé N-1 sur cette ligne : profil N-1 impossible.' };
  return { monthly: MONTHS.map(month => annual * ((n1Monthly[month] ?? 0) / n1Total)), issue: null };
};

// Prévi complète : % de chaque ligne (Enveloppe ou Individuel), montant annuel, répartition, totaux.
export const computeFgForecast = (
  references: readonly FgLineReference[],
  settings: FgForecastSettings,
  caByMonth: readonly number[],
  n1: FgYearActuals,
): FgForecastResult => {
  const caAnnual = sum(caByMonth);
  const lines: FgLineForecast[] = references.map(reference => {
    const lineSettings = lineSettingsOf(settings, reference.key);
    const pct = settings.mode === 'enveloppe'
      ? (settings.totalPct === null ? null : settings.totalPct * reference.weight)
      : lineSettings.pct;
    const common = { ...reference, spread: lineSettings.spread, months: lineSettings.months };
    if (pct === null) {
      const issue = settings.mode === 'enveloppe' ? 'Saisissez le % FG total.' : 'Saisissez le % du CA de la ligne.';
      return { ...common, pct, annual: null, monthly: null, issue };
    }
    const annual = (pct / 100) * caAnnual;
    const { monthly, issue } = spreadLine(pct, annual, lineSettings.spread, lineSettings.months, caByMonth, n1.linesByMonth[reference.key] ?? []);
    return { ...common, pct, annual, monthly, issue };
  });

  const monthTotals = MONTHS.map(month => sum(lines.map(line => line.monthly?.[month] ?? 0)));
  const pcts = lines.map(line => line.pct);
  return {
    lines,
    caAnnual,
    caByMonth: [...caByMonth],
    totalPct: pcts.every(pct => pct === null) ? null : sum(pcts.map(pct => pct ?? 0)),
    totalAnnual: sum(monthTotals),
    monthTotals,
    monthPcts: MONTHS.map(month => ((caByMonth[month] ?? 0) > 0 ? (monthTotals[month] / caByMonth[month]) * 100 : null)),
  };
};
