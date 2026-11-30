import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef, ReactNode } from 'react';

import { useAuthSession } from '@/AuthGate';
import { DEFAULT_SITE_ID, getSiteBrand, type SiteId } from '@/lib/sites';
import { fetchCloudAppBootstrap, fetchCloudMonth, fetchCloudYearMonths, isCloudSyncConfigured, saveCloudAppState, type CloudAppState } from '@/services/supabaseAppState';
import { mergeDashboardCellsData, mergeEdgMensuelBudgetData, mergeEdgMensuelRealiseData, normalizeMonthData, updateDailyChannelData, updateMonthlyStringRecordData, type DailyChannelKey, type DailyChannelValue } from './dataContextUpdateHelpers';
import { parseMoneyValue } from '@/lib/money';
import { createDefaultEdgChargesConfig } from '@/features/edg/edgChargesConfigDefaults';
import { threeWayMerge } from '@/lib/threeWayMerge';
import { getDefaultCompanySettings, migrateAuBureauPurchaseSections, DEFAULT_CAISSE_SYSTEMS } from '@/features/parametres/companySettingsDefaults';
import { normalizePayrollCosts } from '@/features/masseSalariale/payrollDefaults';

export type {
  CompanySettings,
  PayrollCostsData,
  PurchaseSection,
  PurchaseSupplier,
  DayDataTheorique,
  DayDataNepting,
  DayDataEspeces,
  DayDataConecs,
  AncvEntry,
  DayDataAncvPapiers,
  TrEntry,
  DayDataSaisieTR,
  DayDataVisuTRPapiers,
  DayDataSunday,
  DayDataUber,
  DayDataAmexAncv,
  DayDataDeliveroo,
  DayDataClickCollect,
  DayDataBilanSynthese,
  AchatEntry,
  AlimentationEntry,
  MonthDataDepensesPetiteCaisse,
  VirementEntry,
  MonthDataMiseEnPaiement,
  Config2025Data,
  EdgChargesConfig,
  EdgChargeConfig,
  CustomEvent,
  SalarieRow,
  MonthDataSalariesConfig,
  PersonnelCategory,
  PersonnelDepartment,
  MonthData,
  PersonnelSchema,
} from '@/types/dataTypes';

import type {
  CompanySettings,
  PayrollCostsData,
  PurchaseSection,
  PurchaseSupplier,
  DayDataTheorique,
  DayDataNepting,
  DayDataEspeces,
  DayDataConecs,
  AncvEntry,
  DayDataAncvPapiers,
  TrEntry,
  DayDataSaisieTR,
  DayDataVisuTRPapiers,
  DayDataSunday,
  DayDataUber,
  DayDataAmexAncv,
  DayDataDeliveroo,
  DayDataClickCollect,
  DayDataBilanSynthese,
  AchatEntry,
  AlimentationEntry,
  MonthDataDepensesPetiteCaisse,
  VirementEntry,
  MonthDataMiseEnPaiement,
  Config2025Data,
  EdgChargesConfig,
  EdgChargeConfig,
  CustomEvent,
  SalarieRow,
  MonthDataSalariesConfig,
  PersonnelCategory,
  PersonnelDepartment,
  MonthData,
  PersonnelSchema,
} from '@/types/dataTypes';

type DataContextType = {
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  selectedMonth: number;
  setSelectedMonth: (month: number) => void;
  data: Record<number, MonthData>;
  allData: Record<number, Record<number, MonthData>>;
  updateTheorique: (month: number, day: number, field: keyof DayDataTheorique, value: string | number) => void;
  updateNepting: (month: number, day: number, field: keyof DayDataNepting, value: string | number) => void;
  updateEspeces: (month: number, day: number, field: keyof DayDataEspeces, value: string | number) => void;
  updateConecs: (month: number, day: number, field: keyof DayDataConecs, value: string | number) => void;
  updateAncvPapiers: (month: number, day: number, field: keyof DayDataAncvPapiers, value: string | number) => void;
  updateAncvLigne: (month: number, day: number, index: number, field: keyof AncvEntry, value: string) => void;
  updateSaisieTR: (month: number, day: number, provider: keyof DayDataSaisieTR, index: number, field: keyof TrEntry, value: string | number) => void;
  updateVisuTRPapiers: (month: number, day: number, field: keyof DayDataVisuTRPapiers, value: string) => void;
  updateSunday: (month: number, day: number, field: keyof DayDataSunday, value: string | number) => void;
  updateUber: (month: number, day: number, field: keyof DayDataUber, value: string | number) => void;
  updateAmexAncv: (month: number, day: number, field: keyof DayDataAmexAncv, value: string | number) => void;
  updateDeliveroo: (month: number, day: number, field: keyof DayDataDeliveroo, value: string | number) => void;
  updateClickCollect: (month: number, day: number, field: keyof DayDataClickCollect, value: string | number) => void;
  updateBilanSynthese: (month: number, day: number, field: keyof DayDataBilanSynthese, value: string | number) => void;
  updateDepensesPetiteCaisse: (month: number, field: keyof MonthDataDepensesPetiteCaisse | string, value: string | number) => void;
  updateDashboard: (month: number, cellKey: string, value: string) => void;
  updateCaisseDynamique: (month: number, systemId: string, day: number, field: 'montant' | 'commentaire', value: string) => void;
  updateEdgMensuel: (month: number, cellKey: string, value: string) => void;
  updateEdgMensuelRealise: (month: number, cellKey: string, value: string) => void;
  importEdgBudget: (valuesByMonth: Record<number, Record<string, string>>, targetYear?: number) => void;
  importBudgetPlan: (year: number, valuesByMonth: Record<number, Record<string, string>>) => void;
  importEdgRealise: (valuesByMonth: Record<number, Record<string, string>>, targetYear?: number) => void;
  updateMiseEnPaiement: (month: number, period: 'period1' | 'period2', index: number, field: keyof VirementEntry, value: string | number | boolean) => void;
  updateSalariesConfig: (month: number, data: MonthDataSalariesConfig) => void;
  // Écrit sur une année précise (import PDF d'une autre année que celle affichée) ; accepte un updater qui relit la config existante.
  updateSalariesConfigForYear: (
    year: number,
    month: number,
    config: MonthDataSalariesConfig | ((current: MonthDataSalariesConfig | undefined) => MonthDataSalariesConfig),
  ) => void;
  updatePersonnelSchema: (month: number, schema: PersonnelSchema, targetYear?: number) => void;
  markMonthsAsLoaded: (year: number, months: number[]) => void;
  // Retourne les mois qui viennent d'être chargés depuis le cloud (hors mois modifiés localement).
  loadYearFromCloud: (year: number) => Promise<Record<number, MonthData>>;
  saveNow: () => Promise<void>;
  config2025: Config2025Data;
  updateConfig2025: (type: 'mensuel' | 'hebdo', index: number, field: string, value: string) => void;
  edgChargesConfig: EdgChargesConfig;
  updateEdgChargesConfig: (key: string, config: EdgChargeConfig) => void;
  companySettings: CompanySettings;
  updateCompanySettings: (settings: CompanySettings | ((prev: CompanySettings) => CompanySettings)) => void;
  payrollCosts: PayrollCostsData;
  updatePayrollCosts: (updater: (prev: PayrollCostsData) => PayrollCostsData) => void;
  customEvents: CustomEvent[];
  addCustomEvent: (event: CustomEvent) => void;
  removeCustomEvent: (id: string) => void;
  resetLocalData: () => void;
};

// Clés de cache local (offline) suffixées par site : deux sites dans le même navigateur
// ne doivent jamais se mélanger (voir @/lib/sites). "gestion_data_v1" (legacy, non suffixé)
// n'est repris que pour hippo_thillois, seul site existant avant le multi-site.
const STORAGE_KEY_V2 = (siteId: SiteId) => `gestion_data_v2:${siteId}`;
const CONFIG_2025_STORAGE_KEY = (siteId: SiteId) => `config2025_data_v1:${siteId}`;
const CUSTOM_EVENTS_STORAGE_KEY = (siteId: SiteId) => `custom_events_v1:${siteId}`;
const EDG_CHARGES_CONFIG_STORAGE_KEY = (siteId: SiteId) => `edg_charges_config_v1:${siteId}`;
const COMPANY_SETTINGS_STORAGE_KEY = (siteId: SiteId) => `company_settings_v1:${siteId}`;
const PAYROLL_COSTS_STORAGE_KEY = (siteId: SiteId) => `payroll_costs_v1:${siteId}`;

const DEFAULT_THEORIQUE_DAY: DayDataTheorique = {
  total_ca: 0, cb: 0, amex: 0, tr_papier: 0, tr_carte: 0, ancv: 0,
  especes: 0, click_collect: 0, uber: 0, deliveroo: 0, sunday: 0, commentaire: '',
};
const DEFAULT_NEPTING_DAY: DayDataNepting = { saisie_reel_nepting: 0, pourboire_sunday: 0, commentaire: '' };
const DEFAULT_ESPECES_DAY: DayDataEspeces = { mis_au_coffre: 0, pieces: 0, commentaire: '' };
const DEFAULT_CONECS_DAY: DayDataConecs = { conecs_reel_nepting: 0, commentaire: '' };
const DEFAULT_ANCV_PAPIERS_DAY: DayDataAncvPapiers = { nombre_ancv: '', montant_total: 0, n_bordereaux: '', nbre_ancv_enveloppes: '', total_enveloppes_ancv: 0, commentaire: '' };
const DEFAULT_VISU_TR_PAPIERS_DAY: DayDataVisuTRPapiers = { n_bordereaux: '', nbre_tr_enveloppes: '', total_enveloppes_tr: '', commentaire: '' };
const DEFAULT_REEL_DAY: DayDataSunday = { reel: 0, commentaire: '' };
const DEFAULT_AMEX_ANCV_DAY: DayDataAmexAncv = { reel_nepting: 0, commentaire: '' };
const DEFAULT_BILAN_DAY: DayDataBilanSynthese = { ttc_5_5: 0, ttc_10: 0, ttc_20: 0 };

const loadJson = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) as T : fallback;
  } catch {
    return fallback;
  }
};

const saveJson = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage peut etre indisponible ou plein.
  }
};

const loadFromStorage = (siteId: SiteId): Record<number, Record<number, MonthData>> => {
  const savedV2 = loadJson<Record<number, Record<number, MonthData>> | null>(STORAGE_KEY_V2(siteId), null);
  if (savedV2) return savedV2;

  if (siteId === DEFAULT_SITE_ID) {
    const savedV1 = loadJson<Record<number, MonthData> | null>('gestion_data_v1', null);
    return savedV1 ? { 2026: savedV1 } : {};
  }
  return {};
};

const saveToStorage = (siteId: SiteId, data: Record<number, Record<number, MonthData>>) => saveJson(STORAGE_KEY_V2(siteId), data);

const EMPTY_YEAR_DATA: Record<number, MonthData> = {};

type CloudSnapshot = {
  allData: Record<number, Record<number, MonthData>>;
  config2025: Config2025Data;
  customEvents: CustomEvent[];
  edgChargesConfig: EdgChargesConfig;
  companySettings: CompanySettings;
  payrollCosts: PayrollCostsData;
};

const DataContext = createContext<DataContextType | undefined>(undefined);

// Chemins (« enregistrement.clé ») modifiés par mois « annee:mois » depuis le dernier push ; null = écriture
// non suivie (chemins inconnus : la sauvegarde garde alors le comportement par défaut pour ce mois).
type DirtyPaths = Map<string, Set<string> | null>;

const trackDirtyPaths = (tracked: DirtyPaths, monthKey: string, paths: readonly string[] | null) => {
  if (paths === null) {
    tracked.set(monthKey, null);
    return;
  }
  const current = tracked.get(monthKey);
  if (current === null) return;
  const set = current ?? new Set<string>();
  paths.forEach(path => set.add(path));
  tracked.set(monthKey, set);
};

export const DataProvider = ({ children }: { children: ReactNode }) => {
  // Site actif : résolu une fois par AuthGate (switch de site = rechargement complet de page,
  // donc cette valeur est stable pendant toute la vie du DataProvider).
  const { activeSiteId } = useAuthSession();
  const [allData, setAllData] = useState<Record<number, Record<number, MonthData>>>(() => loadFromStorage(activeSiteId));
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [config2025, setConfig2025] = useState<Config2025Data>(() => loadJson(CONFIG_2025_STORAGE_KEY(activeSiteId), { mensuel: {}, hebdo: {} }));
  const [customEvents, setCustomEvents] = useState<CustomEvent[]>(() => loadJson(CUSTOM_EVENTS_STORAGE_KEY(activeSiteId), []));
  const [edgChargesConfig, setEdgChargesConfig] = useState<EdgChargesConfig>(() => loadJson(EDG_CHARGES_CONFIG_STORAGE_KEY(activeSiteId), createDefaultEdgChargesConfig()));
  const [companySettings, setCompanySettings] = useState<CompanySettings>(() => {
    const loaded = loadJson<CompanySettings>(COMPANY_SETTINGS_STORAGE_KEY(activeSiteId), getDefaultCompanySettings(getSiteBrand(activeSiteId)));
    if (!loaded.caisseSystemes?.length) {
      return { ...loaded, caisseSystemes: DEFAULT_CAISSE_SYSTEMS };
    }
    return loaded;
  });

  const [payrollCosts, setPayrollCosts] = useState<PayrollCostsData>(() => normalizePayrollCosts(loadJson<Partial<PayrollCostsData>>(PAYROLL_COSTS_STORAGE_KEY(activeSiteId), {})));

  const data = allData[selectedYear] || EMPTY_YEAR_DATA;

  const cloudLoadedRef = useRef(!isCloudSyncConfigured);
  const cloudBootstrapDoneRef = useRef(!isCloudSyncConfigured);
  const cloudApplyingRef = useRef(false);
  const cloudSaveTimerRef = useRef<number | null>(null);
  const loadedCloudMonthKeysRef = useRef<Set<string>>(new Set());
  // Promesse résolue quand le bootstrap cloud est terminé (succès ou échec).
  const cloudReadyRef = useRef<{ promise: Promise<void>; resolve: () => void } | null>(null);
  if (!cloudReadyRef.current) {
    let resolve: () => void = () => {};
    const promise = new Promise<void>(res => { resolve = res; });
    cloudReadyRef.current = { promise, resolve };
  }
  const initialCloudYearRef = useRef(selectedYear);
  const initialCloudMonthRef = useRef(selectedMonth);
  // Snapshots "annee:mois" modifiés localement : seuls ces mois sont poussés vers Supabase,
  // pour ne jamais écraser avec des données localStorage périmées les saisies d'un autre poste.
  const dirtyMonthKeysRef = useRef<Set<string>>(new Set());
  const dirtySegmentsRef = useRef({ config2025: false, customEvents: false, edgChargesConfig: false, companySettings: false, payrollCosts: false });
  const dirtyPathsRef = useRef<DirtyPaths>(new Map());
  const latestSnapshotRef = useRef<CloudSnapshot>({ allData, config2025, customEvents, edgChargesConfig, companySettings, payrollCosts });

  // paths : chemins « enregistrement.clé » modifiés par cette écriture ; sans paths, le mois est marqué « non suivi ».
  const updateDataForYear = useCallback((month: number, updater: (prevYearData: Record<number, MonthData>) => Record<number, MonthData>, paths?: readonly string[]) => {
    dirtyMonthKeysRef.current.add(selectedYear + ':' + month);
    trackDirtyPaths(dirtyPathsRef.current, selectedYear + ':' + month, paths ?? null);
    setAllData(prev => ({
      ...prev,
      [selectedYear]: updater(prev[selectedYear] || {}),
    }));
  }, [selectedYear]);

  const cloudMonthKey = useCallback((year: number, month: number) => year + ':' + month, []);

  const rememberLoadedCloudMonths = useCallback((cloudState: CloudAppState) => {
    if (!cloudState.allData || typeof cloudState.allData !== 'object') return;

    Object.entries(cloudState.allData as Record<string, Record<string, unknown>>).forEach(([year, months]) => {
      if (!months || typeof months !== 'object') return;
      Object.keys(months).forEach(month => loadedCloudMonthKeysRef.current.add(year + ':' + month));
    });
  }, []);

  const cloudErrorMessage = useCallback((prefix: string, error: unknown) => {
    const detail = error instanceof Error ? error.message : String(error || 'erreur inconnue');
    return prefix + ' : ' + detail.slice(0, 220);
  }, []);

  const showCloudWarning = useCallback((message: string) => {
    if (typeof document === 'undefined') return;
    const id = 'suivi-gestion-cloud-warning';
    let banner = document.getElementById(id);
    if (!banner) {
      banner = document.createElement('div');
      banner.id = id;
      banner.setAttribute('role', 'alert');
      banner.style.position = 'fixed';
      banner.style.left = '50%';
      banner.style.bottom = '18px';
      banner.style.transform = 'translateX(-50%)';
      banner.style.zIndex = '99999';
      banner.style.maxWidth = 'calc(100vw - 32px)';
      banner.style.padding = '12px 16px';
      banner.style.borderRadius = '14px';
      banner.style.background = '#7f1d1d';
      banner.style.color = '#fff';
      banner.style.boxShadow = '0 18px 45px rgba(15, 23, 42, 0.35)';
      banner.style.fontFamily = 'system-ui, sans-serif';
      banner.style.fontSize = '13px';
      banner.style.fontWeight = '700';
      banner.style.textAlign = 'center';
      banner.style.whiteSpace = 'normal';
      document.body.appendChild(banner);
    }
    banner.textContent = message;
  }, []);

  const hideCloudWarning = useCallback(() => {
    if (typeof document === 'undefined') return;
    document.getElementById('suivi-gestion-cloud-warning')?.remove();
  }, []);

  const applyCloudState = useCallback((cloudState: CloudAppState) => {
    cloudApplyingRef.current = true;
    rememberLoadedCloudMonths(cloudState);

    if (cloudState.allData && typeof cloudState.allData === 'object') {
      setAllData(prev => {
        const incoming = cloudState.allData as Record<number, Record<number, MonthData>>;
        const merged: Record<number, Record<number, MonthData>> = { ...prev };
        Object.entries(incoming).forEach(([year, months]) => {
          if (!months || typeof months !== 'object') return;
          merged[Number(year)] = { ...(merged[Number(year)] || {}), ...(months as Record<number, MonthData>) };
        });
        return merged;
      });
    }
    if (cloudState.config2025 && typeof cloudState.config2025 === 'object') {
      setConfig2025(cloudState.config2025 as Config2025Data);
    }
    if (Array.isArray(cloudState.customEvents)) {
      setCustomEvents(cloudState.customEvents as CustomEvent[]);
    }
    if (cloudState.edgChargesConfig && typeof cloudState.edgChargesConfig === 'object') {
      setEdgChargesConfig(cloudState.edgChargesConfig as EdgChargesConfig);
    }
    if (cloudState.companySettings && typeof cloudState.companySettings === 'object') {
      setCompanySettings(prev => {
        const merged = { ...getDefaultCompanySettings(getSiteBrand(activeSiteId)), ...prev, ...(cloudState.companySettings as CompanySettings) };
        if (!merged.caisseSystemes?.length) {
          merged.caisseSystemes = DEFAULT_CAISSE_SYSTEMS;
        }
        // Site Au Bureau dont les fournisseurs n'ont jamais été personnalisés (ceux de Hippo) : on passe à ceux d'Au Bureau.
        const migrated = getSiteBrand(activeSiteId) === 'au_bureau' ? migrateAuBureauPurchaseSections(merged) : null;
        if (migrated) {
          dirtySegmentsRef.current.companySettings = true;
          return migrated;
        }
        return merged;
      });
    }
    if (cloudState.payrollCosts && typeof cloudState.payrollCosts === 'object') {
      setPayrollCosts(normalizePayrollCosts(cloudState.payrollCosts as Partial<PayrollCostsData>));
    }
  }, [rememberLoadedCloudMonths]);

  const applyCloudMonth = useCallback((year: number, month: number, monthData: unknown) => {
    if (!monthData || typeof monthData !== 'object') return;

    cloudApplyingRef.current = true;
    loadedCloudMonthKeysRef.current.add(cloudMonthKey(year, month));
    setAllData(prev => ({
      ...prev,
      [year]: {
        ...(prev[year] || {}),
        [month]: monthData as MonthData,
      },
    }));
  }, [cloudMonthKey]);

  useEffect(() => {
    saveToStorage(activeSiteId, allData);
  }, [activeSiteId, allData]);

  useEffect(() => {
    saveJson(CONFIG_2025_STORAGE_KEY(activeSiteId), config2025);
  }, [activeSiteId, config2025]);

  useEffect(() => {
    saveJson(CUSTOM_EVENTS_STORAGE_KEY(activeSiteId), customEvents);
  }, [activeSiteId, customEvents]);

  useEffect(() => {
    saveJson(EDG_CHARGES_CONFIG_STORAGE_KEY(activeSiteId), edgChargesConfig);
  }, [activeSiteId, edgChargesConfig]);

  useEffect(() => {
    saveJson(COMPANY_SETTINGS_STORAGE_KEY(activeSiteId), companySettings);
  }, [activeSiteId, companySettings]);

  useEffect(() => {
    saveJson(PAYROLL_COSTS_STORAGE_KEY(activeSiteId), payrollCosts);
  }, [activeSiteId, payrollCosts]);

  useEffect(() => {
    if (!isCloudSyncConfigured) {
      showCloudWarning('Sauvegarde Supabase non configuree : les donnees restent uniquement sur ce PC.');
    }
  }, [showCloudWarning]);

  useEffect(() => {
    if (!isCloudSyncConfigured) return;
    let cancelled = false;
    const bootYear = initialCloudYearRef.current;
    const bootMonth = initialCloudMonthRef.current;

    const loadCloudState = async () => {
      try {
        const remote = await fetchCloudAppBootstrap(activeSiteId, bootYear, bootMonth);
        if (cancelled) return;

        if (remote?.value) {
          applyCloudState(remote.value);
          loadedCloudMonthKeysRef.current.add(cloudMonthKey(bootYear, bootMonth));
        } else {
          loadedCloudMonthKeysRef.current.add(cloudMonthKey(bootYear, bootMonth));
          cloudBootstrapDoneRef.current = true;
          await saveCloudAppState(activeSiteId, { allData, config2025, customEvents, edgChargesConfig, companySettings, payrollCosts });
        }
        hideCloudWarning();
        if (!cloudBootstrapDoneRef.current) {
          setTimeout(() => { cloudBootstrapDoneRef.current = true; }, 0);
        }
      } catch (error) {
        console.warn('Sauvegarde Supabase indisponible au chargement :', error);
        showCloudWarning(cloudErrorMessage('Sauvegarde Supabase indisponible au chargement', error));
      } finally {
        if (!cancelled) {
          cloudLoadedRef.current = true;
          cloudReadyRef.current?.resolve();
        }
      }
    };

    loadCloudState();

    return () => {
      cancelled = true;
    };
  }, [activeSiteId, applyCloudState, cloudErrorMessage, cloudMonthKey, hideCloudWarning, showCloudWarning]);

  useEffect(() => {
    if (!isCloudSyncConfigured || !cloudLoadedRef.current) return;

    const key = cloudMonthKey(selectedYear, selectedMonth);
    if (loadedCloudMonthKeysRef.current.has(key)) return;

    let cancelled = false;

    const loadSelectedMonth = async () => {
      try {
        const row = await fetchCloudMonth(activeSiteId, selectedYear, selectedMonth);
        if (cancelled) return;

        loadedCloudMonthKeysRef.current.add(key);
        if (row?.value) {
          applyCloudMonth(selectedYear, selectedMonth, row.value);
        }
        hideCloudWarning();
      } catch (error) {
        console.warn('Chargement du mois Supabase indisponible :', error);
        showCloudWarning(cloudErrorMessage('Chargement du mois Supabase indisponible', error));
      }
    };

    loadSelectedMonth();

    return () => {
      cancelled = true;
    };
  }, [activeSiteId, applyCloudMonth, cloudErrorMessage, cloudMonthKey, hideCloudWarning, selectedMonth, selectedYear, showCloudWarning]);

  // Ne pousse vers Supabase que les snapshots (mois/segments) réellement modifiés
  // dans cette session, puis les retire de la liste des éléments à sauvegarder.
  // Retourne le nombre de cellules en conflit avec un autre poste (la saisie locale est conservée).
  const performCloudSave = useCallback(async (): Promise<number> => {
    const dirtyMonths = new Set(dirtyMonthKeysRef.current);
    const dirtySegments = { ...dirtySegmentsRef.current };
    const hasDirtySegment = dirtySegments.config2025 || dirtySegments.customEvents || dirtySegments.edgChargesConfig || dirtySegments.companySettings || dirtySegments.payrollCosts;
    if (dirtyMonths.size === 0 && !hasDirtySegment) return 0;

    const snapshot = latestSnapshotRef.current;
    // Chemins modifiés connus par mois (un mois « non suivi » en est absent : comportement par défaut).
    const dirtyPaths = new Map<string, ReadonlySet<string>>();
    dirtyMonths.forEach(key => {
      const paths = dirtyPathsRef.current.get(key);
      if (paths) dirtyPaths.set(key, new Set(paths));
    });
    const result = await saveCloudAppState(activeSiteId, snapshot, { dirtyMonths, dirtySegments, dirtyPaths });

    // Éléments modifiés pendant la sauvegarde : ils restent « sales » (repoussés à la prochaine sauvegarde)
    // et reçoivent le fusionné par-dessus leur état courant, sans passer par cloudApplyingRef.
    const latest = latestSnapshotRef.current;
    const monthRef = (key: string): [number, number] => {
      const [year, month] = key.split(':').map(Number);
      return [year, month];
    };
    const monthChanged = (key: string): boolean => {
      const [year, month] = monthRef(key);
      return latest.allData[year]?.[month] !== snapshot.allData[year]?.[month];
    };
    dirtyMonths.forEach(key => {
      if (monthChanged(key)) return;
      dirtyMonthKeysRef.current.delete(key);
      dirtyPathsRef.current.delete(key);
    });
    const segmentChanged = {
      config2025: latest.config2025 !== snapshot.config2025,
      customEvents: latest.customEvents !== snapshot.customEvents,
      edgChargesConfig: latest.edgChargesConfig !== snapshot.edgChargesConfig,
      companySettings: latest.companySettings !== snapshot.companySettings,
      payrollCosts: latest.payrollCosts !== snapshot.payrollCosts,
    };
    (['config2025', 'customEvents', 'edgChargesConfig', 'companySettings', 'payrollCosts'] as const).forEach(segment => {
      if (dirtySegments[segment] && !segmentChanged[segment]) dirtySegmentsRef.current[segment] = false;
    });

    // La sauvegarde fusionne avec la version du cloud : on réapplique le résultat fusionné pour que ce poste
    // voie les saisies des autres postes.
    const merged = result?.merged;
    if (merged) {
      const differs = (sent: unknown, mergedValue: unknown) => mergedValue !== undefined && JSON.stringify(mergedValue) !== JSON.stringify(sent);
      Object.entries(merged.months).forEach(([key, mergedValue]) => {
        const [year, month] = monthRef(key);
        const sent = snapshot.allData[year]?.[month];
        if (monthChanged(key)) {
          // Saisie en cours : fusionné (autres postes) + état courant (saisie en cours), la sauvegarde suivante est programmée.
          setAllData(prev => ({
            ...prev,
            [year]: {
              ...(prev[year] || {}),
              [month]: threeWayMerge<unknown>(sent, prev[year]?.[month], mergedValue).merged as MonthData,
            },
          }));
        } else if (differs(sent, mergedValue)) {
          applyCloudMonth(year, month, mergedValue);
        }
      });

      const seg = merged.segments;
      const applySegment = <T,>(changed: boolean, sent: unknown, mergedValue: unknown, set: (update: (current: T) => T) => void) => {
        if (!differs(sent, mergedValue)) return;
        if (changed) {
          set(current => threeWayMerge<unknown>(sent, current, mergedValue).merged as T);
        } else {
          cloudApplyingRef.current = true;
          set(() => mergedValue as T);
        }
      };
      applySegment<Config2025Data>(segmentChanged.config2025, snapshot.config2025, seg.config2025, setConfig2025);
      applySegment<CustomEvent[]>(segmentChanged.customEvents, snapshot.customEvents, Array.isArray(seg.customEvents) ? seg.customEvents : undefined, setCustomEvents);
      applySegment<EdgChargesConfig>(segmentChanged.edgChargesConfig, snapshot.edgChargesConfig, seg.edgChargesConfig, setEdgChargesConfig);
      applySegment<CompanySettings>(segmentChanged.companySettings, snapshot.companySettings, seg.companySettings, setCompanySettings);
      applySegment<PayrollCostsData>(
        segmentChanged.payrollCosts,
        snapshot.payrollCosts,
        seg.payrollCosts,
        update => setPayrollCosts(current => normalizePayrollCosts(update(current) as Partial<PayrollCostsData>)),
      );
    }

    const conflictCount = result?.conflicts?.length ?? 0;
    if (conflictCount > 0) {
      showCloudWarning(`${conflictCount} cellule(s) modifiée(s) en même temps sur un autre poste : votre saisie a été conservée.`);
    }
    return conflictCount;
  }, [activeSiteId, applyCloudMonth, showCloudWarning]);

  useEffect(() => {
    latestSnapshotRef.current = { allData, config2025, customEvents, edgChargesConfig, companySettings, payrollCosts };

    if (!isCloudSyncConfigured || !cloudLoadedRef.current || !cloudBootstrapDoneRef.current) return;
    if (cloudApplyingRef.current) {
      cloudApplyingRef.current = false;
      return;
    }

    if (cloudSaveTimerRef.current) {
      window.clearTimeout(cloudSaveTimerRef.current);
    }

    cloudSaveTimerRef.current = window.setTimeout(async () => {
      try {
        if ((await performCloudSave()) === 0) hideCloudWarning();
      } catch (error) {
        console.warn('Sauvegarde Supabase indisponible :', error);
        showCloudWarning(cloudErrorMessage('Sauvegarde Supabase echouee', error));
      }
    }, 900);

    return () => {
      if (cloudSaveTimerRef.current) {
        window.clearTimeout(cloudSaveTimerRef.current);
      }
    };
  }, [allData, config2025, customEvents, edgChargesConfig, companySettings, payrollCosts, cloudErrorMessage, hideCloudWarning, performCloudSave, showCloudWarning]);

  // Fermeture ou bascule d'onglet : flush immédiat de la sauvegarde débouncée
  // pour ne pas perdre la dernière saisie (le débounce est de 900 ms).
  useEffect(() => {
    if (!isCloudSyncConfigured) return;

    const flushPendingSave = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'hidden') return;
      if (!cloudLoadedRef.current || !cloudBootstrapDoneRef.current) return;
      if (cloudSaveTimerRef.current) {
        window.clearTimeout(cloudSaveTimerRef.current);
        cloudSaveTimerRef.current = null;
      }
      performCloudSave().catch(error => {
        console.warn('Sauvegarde Supabase a la fermeture impossible :', error);
      });
    };

    document.addEventListener('visibilitychange', flushPendingSave);
    window.addEventListener('pagehide', flushPendingSave);
    return () => {
      document.removeEventListener('visibilitychange', flushPendingSave);
      window.removeEventListener('pagehide', flushPendingSave);
    };
  }, [performCloudSave]);

  const addCustomEvent = useCallback((event: CustomEvent) => {
    dirtySegmentsRef.current.customEvents = true;
    setCustomEvents(prev => [...prev, event]);
  }, []);

  const removeCustomEvent = useCallback((id: string) => {
    dirtySegmentsRef.current.customEvents = true;
    setCustomEvents(prev => prev.filter(e => e.id !== id));
  }, []);

  const makeDailyChannelUpdater = useCallback(<K extends DailyChannelKey>(
    channelKey: K,
    defaultDayData: DailyChannelValue<K>,
  ) => (month: number, day: number, field: keyof DailyChannelValue<K>, value: string) => {
    updateDataForYear(month, prev => updateDailyChannelData(prev, month, day, channelKey, defaultDayData, field, value));
  }, [updateDataForYear]);

  const updateTheorique = useCallback((month: number, day: number, field: keyof DayDataTheorique, value: string | number) => {
    const stored = field === 'commentaire' ? String(value) : parseMoneyValue(value);
    updateDataForYear(month, prev => {
      const monthData = normalizeMonthData(prev[month]);
      const dayData = monthData.theorique[day] || DEFAULT_THEORIQUE_DAY;
      return {
        ...prev,
        [month]: {
          ...monthData,
          theorique: {
            ...monthData.theorique,
            [day]: { ...dayData, [field]: stored },
          },
        },
      };
    });
  }, [updateDataForYear]);

  const updateNepting = useCallback((month: number, day: number, field: keyof DayDataNepting, value: string | number) => {
    const NUMERIC: (keyof DayDataNepting)[] = ['saisie_reel_nepting', 'pourboire_sunday'];
    const stored = NUMERIC.includes(field) ? parseMoneyValue(value) : String(value);
    updateDataForYear(month, prev => updateDailyChannelData(prev, month, day, 'nepting', DEFAULT_NEPTING_DAY, field, stored));
  }, [updateDataForYear]);
  const updateEspeces = useCallback((month: number, day: number, field: keyof DayDataEspeces, value: string | number) => {
    const NUMERIC: (keyof DayDataEspeces)[] = ['mis_au_coffre', 'pieces'];
    const stored = NUMERIC.includes(field) ? parseMoneyValue(value) : String(value);
    updateDataForYear(month, prev => updateDailyChannelData(prev, month, day, 'especes', DEFAULT_ESPECES_DAY, field, stored));
  }, [updateDataForYear]);
  const updateConecs = useCallback((month: number, day: number, field: keyof DayDataConecs, value: string | number) => {
    const stored = field === 'conecs_reel_nepting' ? parseMoneyValue(value) : String(value);
    updateDataForYear(month, prev => updateDailyChannelData(prev, month, day, 'conecs', DEFAULT_CONECS_DAY, field, stored));
  }, [updateDataForYear]);
  const updateSunday = useCallback((month: number, day: number, field: keyof DayDataSunday, value: string | number) => {
    const stored = field === 'reel' ? parseMoneyValue(value) : String(value);
    updateDataForYear(month, prev => updateDailyChannelData(prev, month, day, 'sunday', DEFAULT_REEL_DAY, field, stored));
  }, [updateDataForYear]);
  const updateUber = useCallback((month: number, day: number, field: keyof DayDataUber, value: string | number) => {
    const stored = field === 'reel' ? parseMoneyValue(value) : String(value);
    updateDataForYear(month, prev => updateDailyChannelData(prev, month, day, 'uber', DEFAULT_REEL_DAY, field, stored));
  }, [updateDataForYear]);
  const updateAmexAncv = useCallback((month: number, day: number, field: keyof DayDataAmexAncv, value: string | number) => {
    const stored = field === 'reel_nepting' ? parseMoneyValue(value) : String(value);
    updateDataForYear(month, prev => updateDailyChannelData(prev, month, day, 'amexAncv', DEFAULT_AMEX_ANCV_DAY, field, stored));
  }, [updateDataForYear]);
  const updateDeliveroo = useCallback((month: number, day: number, field: keyof DayDataDeliveroo, value: string | number) => {
    const stored = field === 'reel' ? parseMoneyValue(value) : String(value);
    updateDataForYear(month, prev => updateDailyChannelData(prev, month, day, 'deliveroo', DEFAULT_REEL_DAY, field, stored));
  }, [updateDataForYear]);
  const updateClickCollect = useCallback((month: number, day: number, field: keyof DayDataClickCollect, value: string | number) => {
    const stored = field === 'reel' ? parseMoneyValue(value) : String(value);
    updateDataForYear(month, prev => updateDailyChannelData(prev, month, day, 'clickCollect', DEFAULT_REEL_DAY, field, stored));
  }, [updateDataForYear]);

  const updateAncvPapiers = useCallback((month: number, day: number, field: keyof DayDataAncvPapiers, value: string | number) => {
    const NUMERIC: (keyof DayDataAncvPapiers)[] = ['montant_total', 'total_enveloppes_ancv'];
    const stored = NUMERIC.includes(field) ? parseMoneyValue(value) : String(value);
    updateDataForYear(month, prev => {
      const monthData = normalizeMonthData(prev[month]);
      const dayData = monthData.ancvPapiers[day] || DEFAULT_ANCV_PAPIERS_DAY;
      return {
        ...prev,
        [month]: {
          ...monthData,
          ancvPapiers: {
            ...monthData.ancvPapiers,
            [day]: { ...dayData, [field]: stored },
          },
        },
      };
    });
  }, [updateDataForYear]);

  const updateAncvLigne = useCallback((month: number, day: number, index: number, field: keyof AncvEntry, value: string) => {
    const NUM_ROWS = 8;
    updateDataForYear(month, prev => {
      const monthData = normalizeMonthData(prev[month]);
      const existing = monthData.ancvPapiers[day] || DEFAULT_ANCV_PAPIERS_DAY;
      const lignes: AncvEntry[] = existing.lignes
        ? [...existing.lignes]
        : Array.from({ length: NUM_ROWS }, () => ({ valeur: 0, nombre: '' }));
      while (lignes.length < NUM_ROWS) lignes.push({ valeur: 0, nombre: '' });
      lignes[index] = {
        ...lignes[index],
        [field]: field === 'valeur' ? parseMoneyValue(value) : value,
      };
      let totalMontant = 0;
      let totalNombre = 0;
      lignes.forEach(l => {
        const nb = parseMoneyValue(l.nombre);
        totalMontant += l.valeur * nb;
        totalNombre += nb;
      });
      const updated: DayDataAncvPapiers = {
        ...existing,
        lignes,
        montant_total: totalMontant,
        nombre_ancv: totalNombre > 0 ? String(totalNombre) : '',
      };
      return {
        ...prev,
        [month]: {
          ...monthData,
          ancvPapiers: { ...monthData.ancvPapiers, [day]: updated },
        },
      };
    });
  }, [updateDataForYear]);

  const updateSaisieTR = useCallback((month: number, day: number, provider: keyof DayDataSaisieTR, index: number, field: keyof TrEntry, value: string | number) => {
    const stored = field === 'valeur' ? parseMoneyValue(value) : String(value);
    updateDataForYear(month, prev => {
      const monthData = normalizeMonthData(prev[month]);
      const defaultEntries = Array(8).fill({ valeur: 0, nombre: '' });
      const dayData = monthData.saisieTR[day] || {
        edenred: [...defaultEntries],
        pluxee: [...defaultEntries],
        bimpli: [...defaultEntries],
        up: [...defaultEntries],
      };
      const providerData = [...dayData[provider]];
      providerData[index] = { ...providerData[index], [field]: stored };

      return {
        ...prev,
        [month]: {
          ...monthData,
          saisieTR: {
            ...monthData.saisieTR,
            [day]: {
              ...dayData,
              [provider]: providerData,
            },
          },
        },
      };
    });
  }, [updateDataForYear]);

  const updateVisuTRPapiers = useCallback((month: number, day: number, field: keyof DayDataVisuTRPapiers, value: string) => {
    updateDataForYear(month, prev => {
      const monthData = normalizeMonthData(prev[month]);
      const dayData = monthData.visuTRPapiers[day] || DEFAULT_VISU_TR_PAPIERS_DAY;
      return {
        ...prev,
        [month]: {
          ...monthData,
          visuTRPapiers: {
            ...monthData.visuTRPapiers,
            [day]: { ...dayData, [field]: value },
          },
        },
      };
    });
  }, [updateDataForYear]);

  // Même règle de sauvegarde cloud qu'updateDataForYear : le mois year:month est marqué modifié.
  const updateSalariesConfigForYear = useCallback((
    year: number,
    month: number,
    config: MonthDataSalariesConfig | ((current: MonthDataSalariesConfig | undefined) => MonthDataSalariesConfig),
  ) => {
    dirtyMonthKeysRef.current.add(cloudMonthKey(year, month));
    trackDirtyPaths(dirtyPathsRef.current, cloudMonthKey(year, month), ['salariesConfig']);
    setAllData(prev => {
      const monthData = normalizeMonthData(prev[year]?.[month]);
      const salariesConfig = typeof config === 'function' ? config(monthData.salariesConfig) : config;
      return {
        ...prev,
        [year]: {
          ...(prev[year] || {}),
          [month]: { ...monthData, salariesConfig },
        },
      };
    });
  }, [cloudMonthKey]);

  const updateSalariesConfig = useCallback((month: number, configData: MonthDataSalariesConfig) => {
    updateSalariesConfigForYear(selectedYear, month, configData);
  }, [selectedYear, updateSalariesConfigForYear]);

  const updatePersonnelSchema = useCallback((month: number, schema: PersonnelSchema, targetYear?: number) => {
    const year = targetYear ?? selectedYear;
    dirtyMonthKeysRef.current.add(cloudMonthKey(year, month));
    trackDirtyPaths(dirtyPathsRef.current, cloudMonthKey(year, month), ['personnelSchema']);
    setAllData(prev => ({
      ...prev,
      [year]: {
        ...(prev[year] || {}),
        [month]: { ...normalizeMonthData(prev[year]?.[month]), personnelSchema: schema },
      },
    }));
  }, [selectedYear, cloudMonthKey]);

  const markMonthsAsLoaded = useCallback((targetYear: number, months: number[]) => {
    months.forEach(m => loadedCloudMonthKeysRef.current.add(cloudMonthKey(targetYear, m)));
  }, [cloudMonthKey]);

  const loadYearFromCloud = useCallback(async (year: number): Promise<Record<number, MonthData>> => {
    const loaded: Record<number, MonthData> = {};
    if (!isCloudSyncConfigured) return loaded;
    // Attendre la fin du bootstrap : un appel précoce (montage de page) ne doit pas être perdu.
    await cloudReadyRef.current?.promise;
    if (!cloudLoadedRef.current) return loaded;
    // Ne charger que si au moins un mois de l'année n'a pas encore été récupéré
    const anyMissing = Array.from({ length: 12 }, (_, m) => m)
      .some(m => !loadedCloudMonthKeysRef.current.has(cloudMonthKey(year, m)));
    if (!anyMissing) return loaded;
    try {
      // Les mois modifiés localement et non poussés ne deviennent pas la base de fusion de la prochaine sauvegarde.
      const months = await fetchCloudYearMonths(activeSiteId, year, dirtyMonthKeysRef.current);
      months
        // Un mois modifié localement et pas encore poussé ne doit pas être écrasé par la version cloud.
        .filter(({ month }) => !dirtyMonthKeysRef.current.has(cloudMonthKey(year, month)))
        .forEach(({ month, value }) => {
          applyCloudMonth(year, month, value);
          if (value && typeof value === 'object') loaded[month] = value as MonthData;
        });
      // Marquer les 12 mois comme tentés pour éviter les doubles appels
      Array.from({ length: 12 }, (_, m) => m).forEach(m => {
        loadedCloudMonthKeysRef.current.add(cloudMonthKey(year, m));
      });
      hideCloudWarning();
    } catch (error) {
      console.warn('Chargement année N-1 Supabase indisponible :', error);
    }
    return loaded;
  }, [activeSiteId, applyCloudMonth, cloudMonthKey, hideCloudWarning]);

  // Le bootstrap ne récupère que le mois sélectionné : on complète avec les 12 mois de l'année
  // affichée, pour que les vues annuelles ne dépendent jamais du cache local du poste.
  useEffect(() => {
    void loadYearFromCloud(selectedYear);
  }, [selectedYear, loadYearFromCloud]);

  const saveNow = useCallback(async () => {
    if (!isCloudSyncConfigured || !cloudLoadedRef.current || !cloudBootstrapDoneRef.current) return;
    // Laisser React appliquer les mises à jour d'état encore en attente (setState est asynchrone)
    // avant de capturer le snapshot, sinon on sauvegarderait l'état d'avant l'action en cours.
    await new Promise(resolve => setTimeout(resolve, 0));
    if (cloudSaveTimerRef.current) {
      window.clearTimeout(cloudSaveTimerRef.current);
      cloudSaveTimerRef.current = null;
    }
    try {
      if ((await performCloudSave()) === 0) hideCloudWarning();
    } catch (error) {
      showCloudWarning(cloudErrorMessage('Sauvegarde Supabase echouee', error));
    }
  }, [cloudErrorMessage, hideCloudWarning, performCloudSave, showCloudWarning]);

  const updateBilanSynthese = useCallback((month: number, day: number, field: keyof DayDataBilanSynthese, value: string | number) => {
    const stored = parseMoneyValue(value);
    updateDataForYear(month, prev => {
      const monthData = normalizeMonthData(prev[month]);
      const dayData = monthData.bilanSynthese[day] || DEFAULT_BILAN_DAY;
      return {
        ...prev,
        [month]: {
          ...monthData,
          bilanSynthese: {
            ...monthData.bilanSynthese,
            [day]: { ...dayData, [field]: stored },
          },
        },
      };
    });
  }, [updateDataForYear]);

  const updateDepensesPetiteCaisse = useCallback((month: number, field: string, value: string | number) => {
    updateDataForYear(month, prev => {
      const monthData = normalizeMonthData(prev[month]);
      const DEPENSES_NUMERIC_FIELDS = new Set(['solde_debut_mois', 'ht', 'tva', 'montant', 'p100', 'p50', 'p20', 'p10', 'p5', 'p2', 'p1', 'p050', 'p020', 'p010', 'p005', 'p002', 'p001']);
      const defaultDepenses: MonthDataDepensesPetiteCaisse = {
        solde_debut_mois: 0,
        achats: Array(30).fill({ date: '', fournisseur: '', description: '', ht: 0, tva: 0 }),
        alimentations: Array(5).fill({ date: '', montant: 0 }),
        comptabilisation: { c606310: '', c606300: '', c606400: '', c626100: '', c627100: '', c44566: '', c758: '' },
        comptage: { p100: 0, p50: 0, p20: 0, p10: 0, p5: 0, p2: 0, p1: 0, p050: 0, p020: 0, p010: 0, p005: 0, p002: 0, p001: 0 },
      };
      const currentDepenses = monthData.depensesPetiteCaisse || defaultDepenses;
      let newDepenses = { ...currentDepenses };

      const stored = (propKey: string) => DEPENSES_NUMERIC_FIELDS.has(propKey) ? parseMoneyValue(value) : String(value);

      if (field.startsWith('achats[') || field.startsWith('alimentations[')) {
        const match = field.match(/([a-z]+)\[(\d+)\]\.(.+)/);
        if (match) {
          const [, arrayName, indexStr, prop] = match;
          const index = parseInt(indexStr, 10);
          if (arrayName === 'achats') {
            const newArray = [...currentDepenses.achats];
            newArray[index] = { ...newArray[index], [prop]: stored(prop) };
            newDepenses.achats = newArray;
          } else if (arrayName === 'alimentations') {
            const newArray = [...currentDepenses.alimentations];
            newArray[index] = { ...newArray[index], [prop]: stored(prop) };
            newDepenses.alimentations = newArray;
          }
        }
      } else if (field.includes('.')) {
        const [objName, key] = field.split('.');
        if (objName === 'comptabilisation' || objName === 'comptage') {
          newDepenses[objName as 'comptabilisation' | 'comptage'] = {
            ...(currentDepenses[objName as 'comptabilisation' | 'comptage'] as Record<string, string | number>),
            [key]: stored(key),
          } as MonthDataDepensesPetiteCaisse['comptabilisation'] & MonthDataDepensesPetiteCaisse['comptage'];
        }
      } else {
        newDepenses = { ...currentDepenses, [field]: stored(field) };
      }

      return {
        ...prev,
        [month]: {
          ...monthData,
          depensesPetiteCaisse: newDepenses,
        },
      };
    });
  }, [updateDataForYear]);

  const updateDashboard = useCallback((month: number, cellKey: string, value: string) => {
    updateDataForYear(month, prev => updateMonthlyStringRecordData(prev, month, 'dashboard', cellKey, value), [`dashboard.${cellKey}`]);
  }, [updateDataForYear]);

  const updateCaisseDynamique = useCallback((month: number, systemId: string, day: number, field: 'montant' | 'commentaire', value: string) => {
    updateDataForYear(month, prev => updateMonthlyStringRecordData(prev, month, 'caisseDynamique', `${systemId}:${day}:${field}`, value), [`caisseDynamique.${systemId}:${day}:${field}`]);
  }, [updateDataForYear]);

  const updateEdgMensuel = useCallback((month: number, cellKey: string, value: string) => {
    updateDataForYear(month, prev => updateMonthlyStringRecordData(prev, month, 'edgMensuel', cellKey, value), [`edgMensuel.${cellKey}`]);
  }, [updateDataForYear]);

  const updateEdgMensuelRealise = useCallback((month: number, cellKey: string, value: string) => {
    updateDataForYear(month, prev => updateMonthlyStringRecordData(prev, month, 'edgMensuelRealise', cellKey, value), [`edgMensuelRealise.${cellKey}`]);
  }, [updateDataForYear]);

  // Import en lot du budget EDG (une valeur par mois et par clé) : une seule mise à jour
  // d'état au lieu d'une boucle sur updateEdgMensuel (jusqu'à 12 mois x ~50 clés).
  const importEdgBudget = useCallback((valuesByMonth: Record<number, Record<string, string>>, targetYear?: number) => {
    const months = Object.keys(valuesByMonth);
    if (months.length === 0) return;
    const year = targetYear ?? selectedYear;
    months.forEach(month => {
      dirtyMonthKeysRef.current.add(year + ':' + month);
      trackDirtyPaths(dirtyPathsRef.current, year + ':' + month, Object.keys(valuesByMonth[Number(month)] ?? {}).map(key => `edgMensuel.${key}`));
    });
    setAllData(prev => ({
      ...prev,
      [year]: mergeEdgMensuelBudgetData(prev[year] || {}, valuesByMonth),
    }));
  }, [selectedYear]);

  // Écriture en masse des prévisions (cellules dashboard) d'une année précisée, indépendante
  // de selectedYear : utilisée par la planification budgétaire pour une année future.
  const importBudgetPlan = useCallback((year: number, valuesByMonth: Record<number, Record<string, string>>) => {
    const months = Object.keys(valuesByMonth);
    if (months.length === 0) return;
    months.forEach(month => {
      dirtyMonthKeysRef.current.add(year + ':' + month);
      trackDirtyPaths(dirtyPathsRef.current, year + ':' + month, Object.keys(valuesByMonth[Number(month)] ?? {}).map(key => `dashboard.${key}`));
    });
    setAllData(prev => ({
      ...prev,
      [year]: mergeDashboardCellsData(prev[year] || {}, valuesByMonth),
    }));
  }, []);

  // Import en lot du Réalisé EDG (même mécanisme qu'importEdgBudget, cible edgMensuelRealise).
  const importEdgRealise = useCallback((valuesByMonth: Record<number, Record<string, string>>, targetYear?: number) => {
    const months = Object.keys(valuesByMonth);
    if (months.length === 0) return;
    const year = targetYear ?? selectedYear;
    months.forEach(month => {
      dirtyMonthKeysRef.current.add(year + ':' + month);
      trackDirtyPaths(dirtyPathsRef.current, year + ':' + month, Object.keys(valuesByMonth[Number(month)] ?? {}).map(key => `edgMensuelRealise.${key}`));
    });
    setAllData(prev => ({
      ...prev,
      [year]: mergeEdgMensuelRealiseData(prev[year] || {}, valuesByMonth),
    }));
  }, [selectedYear]);

  const updateMiseEnPaiement = useCallback((month: number, period: 'period1' | 'period2', index: number, field: keyof VirementEntry, value: string | number | boolean) => {
    const stored = (field === 'montantHT' || field === 'montantTTC') ? parseMoneyValue(value as string | number)
      : field === 'paiementEffectue' ? Boolean(value)
      : String(value);
    updateDataForYear(month, prev => {
      const monthData = normalizeMonthData(prev[month]);
      const defaultEntries = Array(10).fill({ fournisseur: '', numFacture: '', montantHT: 0, montantTTC: 0, dateEcheance: '', datePaiementPrevue: '', paiementEffectue: false });
      const currentMiseEnPaiement = monthData.miseEnPaiement || {
        period1: [...defaultEntries],
        period2: [...defaultEntries],
      };
      const periodData = [...currentMiseEnPaiement[period]];
      periodData[index] = { ...periodData[index], [field]: stored };

      return {
        ...prev,
        [month]: {
          ...monthData,
          miseEnPaiement: {
            ...currentMiseEnPaiement,
            [period]: periodData,
          },
        },
      };
    });
  }, [updateDataForYear]);

  const updateConfig2025 = useCallback((type: 'mensuel' | 'hebdo', index: number, field: string, value: string) => {
    dirtySegmentsRef.current.config2025 = true;
    setConfig2025(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [index]: {
          ...(prev[type][index] || {}),
          [field]: value,
        },
      },
    }));
  }, []);

  const updateEdgChargesConfig = useCallback((key: string, config: EdgChargeConfig) => {
    dirtySegmentsRef.current.edgChargesConfig = true;
    setEdgChargesConfig(prev => ({ ...prev, [key]: config }));
  }, []);

  const updateCompanySettings = useCallback((settings: CompanySettings | ((prev: CompanySettings) => CompanySettings)) => {
    dirtySegmentsRef.current.companySettings = true;
    setCompanySettings(settings);
  }, []);

  const updatePayrollCosts = useCallback((updater: (prev: PayrollCostsData) => PayrollCostsData) => {
    dirtySegmentsRef.current.payrollCosts = true;
    setPayrollCosts(updater);
  }, []);

  const resetLocalData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY_V2(activeSiteId));
      if (activeSiteId === DEFAULT_SITE_ID) localStorage.removeItem('gestion_data_v1');
      localStorage.removeItem(CONFIG_2025_STORAGE_KEY(activeSiteId));
      localStorage.removeItem(CUSTOM_EVENTS_STORAGE_KEY(activeSiteId));
      localStorage.removeItem(EDG_CHARGES_CONFIG_STORAGE_KEY(activeSiteId));
      localStorage.removeItem(COMPANY_SETTINGS_STORAGE_KEY(activeSiteId));
      localStorage.removeItem(PAYROLL_COSTS_STORAGE_KEY(activeSiteId));
    } catch {
      // La remise a zero reste possible en memoire meme si le stockage navigateur est indisponible.
    }
    // RAZ strictement locale : on vide les marqueurs "modifié" pour que la
    // sauvegarde automatique n'écrase pas les données Supabase avec du vide.
    // Recharger la page restaure les données depuis le cloud.
    dirtyMonthKeysRef.current.clear();
    dirtyPathsRef.current.clear();
    dirtySegmentsRef.current = { config2025: false, customEvents: false, edgChargesConfig: false, companySettings: false, payrollCosts: false };
    setAllData({});
    setConfig2025({ mensuel: {}, hebdo: {} });
    setCustomEvents([]);
    setEdgChargesConfig(createDefaultEdgChargesConfig());
    setCompanySettings(getDefaultCompanySettings(getSiteBrand(activeSiteId)));
    setPayrollCosts(normalizePayrollCosts({}));
  }, [activeSiteId]);

  const value = useMemo<DataContextType>(() => ({
    selectedYear,
    setSelectedYear,
    selectedMonth,
    setSelectedMonth,
    data,
    allData,
    updateTheorique,
    updateNepting,
    updateEspeces,
    updateConecs,
    updateAncvPapiers,
    updateAncvLigne,
    updateSaisieTR,
    updateVisuTRPapiers,
    updateSunday,
    updateUber,
    updateAmexAncv,
    updateDeliveroo,
    updateClickCollect,
    updateBilanSynthese,
    updateDepensesPetiteCaisse,
    updateDashboard,
    updateCaisseDynamique,
    updateEdgMensuel,
    updateEdgMensuelRealise,
    importEdgBudget,
    importBudgetPlan,
    importEdgRealise,
    updateMiseEnPaiement,
    updateSalariesConfig,
    updateSalariesConfigForYear,
    updatePersonnelSchema,
    markMonthsAsLoaded,
    loadYearFromCloud,
    saveNow,
    config2025,
    updateConfig2025,
    edgChargesConfig,
    updateEdgChargesConfig,
    companySettings,
    updateCompanySettings,
    payrollCosts,
    updatePayrollCosts,
    customEvents,
    addCustomEvent,
    removeCustomEvent,
    resetLocalData,
  }), [
    selectedYear,
    selectedMonth,
    data,
    allData,
    updateTheorique,
    updateNepting,
    updateEspeces,
    updateConecs,
    updateAncvPapiers,
    updateAncvLigne,
    updateSaisieTR,
    updateVisuTRPapiers,
    updateSunday,
    updateUber,
    updateAmexAncv,
    updateDeliveroo,
    updateClickCollect,
    updateBilanSynthese,
    updateDepensesPetiteCaisse,
    updateDashboard,
    updateCaisseDynamique,
    updateEdgMensuel,
    updateEdgMensuelRealise,
    importEdgBudget,
    importBudgetPlan,
    importEdgRealise,
    updateMiseEnPaiement,
    updateSalariesConfig,
    updateSalariesConfigForYear,
    updatePersonnelSchema,
    markMonthsAsLoaded,
    loadYearFromCloud,
    saveNow,
    config2025,
    updateConfig2025,
    edgChargesConfig,
    updateEdgChargesConfig,
    companySettings,
    updateCompanySettings,
    payrollCosts,
    updatePayrollCosts,
    customEvents,
    addCustomEvent,
    removeCustomEvent,
    resetLocalData,
  ]);

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
