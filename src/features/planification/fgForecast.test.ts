import { describe, expect, it } from 'vitest';

import type { FgForecastSettings } from '@/types/dataTypes';

import { computeFgForecast, computeLineReferences, FG_FORECAST_LINES, spreadLine, type FgYearActuals } from './fgForecast';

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

describe('spreadLine', () => {
  it('mois choisis : parts égales', () => {
    const { monthly } = spreadLine(1, 12_000, 'mois', [0, 6, 11], caPrevi, []);
    expect(monthly?.[0]).toBeCloseTo(4_000);
    expect(monthly?.[6]).toBeCloseTo(4_000);
    expect(monthly?.[1]).toBe(0);
  });

  it('mois choisis sans mois coché : message', () => {
    expect(spreadLine(1, 12_000, 'mois', [], caPrevi, []).monthly).toBeNull();
  });

  it('profil N-1 : poids des mois du réalisé N-1', () => {
    const { monthly } = spreadLine(1, 10_000, 'profilN1', [], caPrevi, n1Energie);
    expect(monthly?.[6]).toBeCloseTo(5_000);
    expect(monthly?.[0]).toBe(0);
    expect(spreadLine(1, 10_000, 'profilN1', [], caPrevi, []).issue).not.toBeNull();
  });
});
