import { describe, expect, it } from 'vitest';

import type { FgForecastLineSettings, FgForecastSettings, FgSpreadMode } from '@/types/dataTypes';

import { computeFgForecast, computeLineReferences, FG_FORECAST_LINES, hasRemainder, spreadLine, spreadRemainderByCa, topCaMonths, type FgYearActuals } from './fgForecast';

const flat = (annual: number): number[] => Array.from({ length: 12 }, () => annual / 12);

// N-2 : CA 1 200 000 ; N-1 : CA 1 000 000. Énergie 3 % puis 5 % (moyenne 4 %), Animation 1 % puis 1 % (moyenne 1 %), autres lignes à 0.
const n2: FgYearActuals = { year: 2025, caByMonth: flat(1_200_000), linesByMonth: { energie: flat(36_000), prestation_anim: flat(12_000) } };
const n1Energie = [0, 0, 0, 0, 0, 0, 25_000, 25_000, 0, 0, 0, 0];
const n1: FgYearActuals = { year: 2026, caByMonth: flat(1_000_000), linesByMonth: { energie: n1Energie, prestation_anim: flat(10_000) } };

const caPrevi = [50_000, 50_000, 100_000, 100_000, 100_000, 100_000, 100_000, 100_000, 100_000, 100_000, 50_000, 50_000]; // 1 000 000

const settings = (patch: Partial<FgForecastSettings>): FgForecastSettings => ({ mode: 'enveloppe', totalPct: null, lines: {}, ...patch });

describe('computeLineReferences', () => {
  it('% du CA par année, moyenne et poids sur les 8 lignes', () => {
    const refs = computeLineReferences(n2, n1);
    expect(refs.map(r => r.key)).toEqual(FG_FORECAST_LINES.map(l => l.key));
    const energie = refs.find(r => r.key === 'energie');
    expect(energie?.pctN2).toBeCloseTo(3);
    expect(energie?.pctN1).toBeCloseTo(5);
    expect(energie?.averagePct).toBeCloseTo(4);
    expect(energie?.weight).toBeCloseTo(0.8);
    expect(refs.find(r => r.key === 'prestation_anim')?.weight).toBeCloseTo(0.2);
    expect(refs.reduce((t, r) => t + r.weight, 0)).toBeCloseTo(1);
  });
});

describe('computeFgForecast', () => {
  const refs = computeLineReferences(n2, n1);

  it('Enveloppe : % ligne = % total × poids, prorata du CA par défaut', () => {
    const result = computeFgForecast(refs, settings({ totalPct: 10 }), caPrevi, n1);
    const energie = result.lines.find(l => l.key === 'energie');
    expect(energie?.pct).toBeCloseTo(8);
    expect(energie?.annual).toBeCloseTo(80_000);
    expect(energie?.monthly?.[0]).toBeCloseTo(4_000);
    expect(energie?.monthly?.[2]).toBeCloseTo(8_000);
    expect(result.totalPct).toBeCloseTo(10);
    expect(result.totalAnnual).toBeCloseTo(100_000);
    expect(result.monthPcts[0]).toBeCloseTo(10);
  });

  it('Enveloppe sans % total : rien calculé', () => {
    const result = computeFgForecast(refs, settings({}), caPrevi, n1);
    expect(result.lines.every(l => l.monthly === null && l.issue !== null)).toBe(true);
    expect(result.totalPct).toBeNull();
  });

  it('Individuel : % saisi par ligne, ligne non saisie non calculée', () => {
    const result = computeFgForecast(refs, settings({ mode: 'individuel', lines: { energie: { pct: 2, spread: 'fixe', months: [] } } }), caPrevi, n1);
    const energie = result.lines.find(l => l.key === 'energie');
    expect(energie?.annual).toBeCloseTo(20_000);
    expect(energie?.monthly?.every(v => Math.abs(v - 20_000 / 12) < 1e-6)).toBe(true);
    expect(result.lines.find(l => l.key === 'pub_locale')?.monthly).toBeNull();
    expect(result.totalPct).toBeCloseTo(2);
  });
});

const line = (spread: FgSpreadMode, months: number[] = [], monthAmounts?: Record<number, number>): FgForecastLineSettings => ({ pct: null, spread, months, monthAmounts });
const total = (values: number[] | null): number => (values ?? []).reduce((t, v) => t + v, 0);

describe('spreadLine', () => {
  it('mois choisis au prorata du CA : somme = montant annuel, mois non cochés à 0', () => {
    // CA prévi : mars 100 000, novembre 50 000, décembre 50 000 → 50 % / 25 % / 25 %.
    const { monthly } = spreadLine(1, 12_000, line('moisCa', [2, 10, 11]), caPrevi, []);
    expect(monthly?.[2]).toBeCloseTo(6_000);
    expect(monthly?.[10]).toBeCloseTo(3_000);
    expect(monthly?.[0]).toBe(0);
    expect(total(monthly)).toBeCloseTo(12_000);
  });

  it('mois choisis au prorata du CA : aucun mois ou CA nul → message', () => {
    expect(spreadLine(1, 12_000, line('moisCa'), caPrevi, []).issue).not.toBeNull();
    const zeroCa = caPrevi.map((v, m) => (m === 0 ? 0 : v));
    expect(spreadLine(1, 12_000, line('moisCa', [0]), zeroCa, []).monthly).toBeNull();
  });

  it('saisie par mois : montants saisis, reste à répartir', () => {
    const result = spreadLine(1, 12_000, line('manuel', [], { 0: 1_000, 5: 2_000 }), caPrevi, []);
    expect(result.monthly?.[5]).toBe(2_000);
    expect(result.remainder).toBeCloseTo(9_000);
    expect(hasRemainder(result.remainder)).toBe(true);
    expect(spreadLine(1, 12_000, line('manuel'), caPrevi, []).remainder).toBe(12_000);
  });

  it('mois choisis : parts égales', () => {
    const { monthly } = spreadLine(1, 12_000, line('mois', [0, 6, 11]), caPrevi, []);
    expect(monthly?.[0]).toBeCloseTo(4_000);
    expect(monthly?.[6]).toBeCloseTo(4_000);
    expect(monthly?.[1]).toBe(0);
  });

  it('mois choisis sans mois coché : message', () => {
    expect(spreadLine(1, 12_000, line('mois', []), caPrevi, []).monthly).toBeNull();
  });

  it('profil N-1 : poids des mois du réalisé N-1', () => {
    const { monthly } = spreadLine(1, 10_000, line('profilN1', []), caPrevi, n1Energie);
    expect(monthly?.[6]).toBeCloseTo(5_000);
    expect(monthly?.[0]).toBe(0);
    expect(spreadLine(1, 10_000, line('profilN1', []), caPrevi, []).issue).not.toBeNull();
  });
});

describe('topCaMonths', () => {
  it('N mois au CA le plus élevé, ordre du calendrier, N borné', () => {
    const ca = [5, 9, 1, 8, 2, 7, 3, 3, 3, 3, 3, 10];
    expect(topCaMonths(ca, 3)).toEqual([1, 3, 11]);
    expect(topCaMonths(ca, 0)).toHaveLength(1);
    expect(topCaMonths(ca, 20)).toHaveLength(12);
  });
});

describe('spreadRemainderByCa', () => {
  it('reste réparti au prorata du CA sur les mois vides, au centime, somme exacte', () => {
    const filled = spreadRemainderByCa(10_000.01, { 0: 1_000, 1: 0 }, caPrevi);
    expect(filled?.[0]).toBe(1_000);
    expect(filled?.[1]).toBe(0);
    expect(filled?.[2]).toBeCloseTo(9_000.01 * (100_000 / 900_000), 2);
    expect(hasRemainder(10_000.01 - total(Object.values(filled ?? {})))).toBe(false);
  });

  it('aucun mois vide → null', () => {
    const all = Object.fromEntries(caPrevi.map((_, m) => [m, 1]));
    expect(spreadRemainderByCa(100, all, caPrevi)).toBeNull();
  });
});
