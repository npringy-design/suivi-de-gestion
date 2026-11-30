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
  mois: 'Mois choisis (parts égales)',
  moisCa: 'Mois choisis au prorata du CA',
  profilN1: 'Profil N-1',
  manuel: 'Saisie par mois',
};

// Rappel court du mode sous le total de la ligne (grille de résultat).
export const spreadShortLabel = (spread: FgSpreadMode, months: readonly number[]): string => {
  if (spread === 'mois') return `${months.length} mois (parts égales)`;
  if (spread === 'moisCa') return `${months.length} mois (prorata CA)`;
  if (spread === 'profilN1') return 'profil N-1';
  return spread;
};

// Écart toléré : un demi-centime (montants arrondis au centime).
export const hasRemainder = (remainder: number | null): boolean => remainder !== null && Math.round(remainder * 100) !== 0;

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
  monthAmounts: Record<number, number>; // mode manuel
  monthly: number[] | null; // null = répartition impossible (voir issue)
  issue: string | null;
  remainder: number | null; // mode manuel : montant annuel − somme saisie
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

const validMonths = (months: readonly number[]): Set<number> => new Set(months.filter(month => month >= 0 && month < 12));
const round2 = (value: number): number => Math.round(value * 100) / 100;

// Les N mois au CA prévi le plus élevé (N borné entre 1 et 12), dans l'ordre du calendrier.
export const topCaMonths = (caByMonth: readonly number[], count: number): number[] => {
  const n = Math.min(12, Math.max(1, Math.round(count)));
  return [...MONTHS].sort((a, b) => (caByMonth[b] ?? 0) - (caByMonth[a] ?? 0) || a - b).slice(0, n).sort((a, b) => a - b);
};

// Mode manuel : reste (montant annuel − somme saisie) réparti au prorata du CA sur les mois non saisis,
// arrondi au centime (le dernier mois reçoit l'arrondi). null si aucun mois libre ou CA nul sur ces mois.
export const spreadRemainderByCa = (
  annual: number,
  monthAmounts: Readonly<Record<number, number>>,
  caByMonth: readonly number[],
): Record<number, number> | null => {
  const empty = MONTHS.filter(month => monthAmounts[month] === undefined);
  const caEmpty = sum(empty.map(month => caByMonth[month] ?? 0));
  if (empty.length === 0 || caEmpty <= 0) return null;
  const remainder = annual - sum(Object.values(monthAmounts));
  const next: Record<number, number> = { ...monthAmounts };
  let given = 0;
  empty.forEach((month, index) => {
    const amount = index === empty.length - 1 ? round2(remainder - given) : round2(remainder * ((caByMonth[month] ?? 0) / caEmpty));
    next[month] = amount;
    given += amount;
  });
  return next;
};

type SpreadResult = { monthly: number[] | null; issue: string | null; remainder: number | null };

// Répartition mensuelle du montant annuel d'une ligne.
export const spreadLine = (
  pct: number,
  annual: number,
  lineSettings: FgForecastLineSettings,
  caByMonth: readonly number[],
  n1Monthly: readonly number[],
): SpreadResult => {
  const done = (monthly: number[]): SpreadResult => ({ monthly, issue: null, remainder: null });
  const fail = (issue: string): SpreadResult => ({ monthly: null, issue, remainder: null });
  const { spread } = lineSettings;
  if (spread === 'prorata') return done(MONTHS.map(month => (pct / 100) * (caByMonth[month] ?? 0)));
  if (spread === 'fixe') return done(MONTHS.map(() => annual / 12));
  if (spread === 'mois' || spread === 'moisCa') {
    const chosen = validMonths(lineSettings.months);
    if (chosen.size === 0) return fail('Cochez au moins un mois.');
    if (spread === 'mois') return done(MONTHS.map(month => (chosen.has(month) ? annual / chosen.size : 0)));
    const caChosen = sum([...chosen].map(month => caByMonth[month] ?? 0));
    if (caChosen <= 0) return fail('CA prévi nul sur les mois cochés.');
    return done(MONTHS.map(month => (chosen.has(month) ? annual * ((caByMonth[month] ?? 0) / caChosen) : 0)));
  }
  if (spread === 'manuel') {
    const amounts = lineSettings.monthAmounts ?? {};
    const monthly = MONTHS.map(month => amounts[month] ?? 0);
    return { monthly, issue: null, remainder: annual - sum(monthly) };
  }
  const n1Total = sum(n1Monthly);
  if (n1Total <= 0) return fail('Pas de réalisé N-1 sur cette ligne : profil N-1 impossible.');
  return done(MONTHS.map(month => annual * ((n1Monthly[month] ?? 0) / n1Total)));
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
    const common = { ...reference, spread: lineSettings.spread, months: lineSettings.months, monthAmounts: lineSettings.monthAmounts ?? {} };
    if (pct === null) {
      const issue = settings.mode === 'enveloppe' ? 'Saisissez le % FG total.' : 'Saisissez le % du CA de la ligne.';
      return { ...common, pct, annual: null, monthly: null, issue, remainder: null };
    }
    const annual = (pct / 100) * caAnnual;
    return { ...common, pct, annual, ...spreadLine(pct, annual, lineSettings, caByMonth, n1.linesByMonth[reference.key] ?? []) };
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
