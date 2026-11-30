export type DayDataTheorique = {
  total_ca: number;
  cb: number;
  amex: number;
  tr_papier: number;
  tr_carte: number;
  ancv: number;
  especes: number;
  click_collect: number;
  uber: number;
  deliveroo: number;
  sunday: number;
  commentaire: string;
};

export type DayDataNepting = {
  saisie_reel_nepting: number;
  pourboire_sunday: number;
  commentaire: string;
};

export type DayDataEspeces = {
  mis_au_coffre: number;
  pieces: number;
  commentaire: string;
};

export type DayDataConecs = {
  conecs_reel_nepting: number;
  commentaire: string;
};

export type AncvEntry = {
  valeur: number;
  nombre: string;
};

export type DayDataAncvPapiers = {
  nombre_ancv: string;
  montant_total: number;
  n_bordereaux: string;
  nbre_ancv_enveloppes: string;
  total_enveloppes_ancv: number;
  commentaire: string;
  lignes?: AncvEntry[];
};

export type TrEntry = {
  valeur: number;
  nombre: string;
};

export type DayDataSaisieTR = {
  edenred: TrEntry[];
  pluxee: TrEntry[];
  bimpli: TrEntry[];
  up: TrEntry[];
};

export type DayDataVisuTRPapiers = {
  n_bordereaux: string;
  nbre_tr_enveloppes: string;
  total_enveloppes_tr: string;
  commentaire: string;
};

export type DayDataSunday = {
  reel: number;
  commentaire: string;
};

export type DayDataUber = {
  reel: number;
  commentaire: string;
};

export type DayDataAmexAncv = {
  reel_nepting: number;
  commentaire: string;
};

export type DayDataDeliveroo = {
  reel: number;
  commentaire: string;
};

export type DayDataClickCollect = {
  reel: number;
  commentaire: string;
};

export type DayDataBilanSynthese = {
  ttc_5_5: number;
  ttc_10: number;
  ttc_20: number;
};

export type AchatEntry = {
  date: string;
  fournisseur: string;
  description: string;
  ht: number;
  tva: number;
};

export type AlimentationEntry = {
  date: string;
  montant: number;
};

export type MonthDataDepensesPetiteCaisse = {
  solde_debut_mois: number;
  achats: AchatEntry[];
  alimentations: AlimentationEntry[];
  comptabilisation: {
    c606310: string;
    c606300: string;
    c606400: string;
    c626100: string;
    c627100: string;
    c44566: string;
    c758: string;
  };
  comptage: {
    p100: number;
    p50: number;
    p20: number;
    p10: number;
    p5: number;
    p2: number;
    p1: number;
    p050: number;
    p020: number;
    p010: number;
    p005: number;
    p002: number;
    p001: number;
  };
};

export type VirementEntry = {
  fournisseur: string;
  numFacture: string;
  montantHT: number;
  montantTTC: number;
  dateEcheance: string;
  datePaiementPrevue: string;
  paiementEffectue: boolean;
};

export type MonthDataMiseEnPaiement = {
  period1: VirementEntry[];
  period2: VirementEntry[];
};

export type Config2025Data = {
  mensuel: Record<number, Record<string, string>>;
  hebdo: Record<number, Record<string, string>>;
};

export type EdgChargeMode = 'fixe' | 'pourcentage' | 'manuel';

export type EdgChargeConfig = {
  mode: EdgChargeMode;
  pourcentage?: number;
};

// Configuration globale (pas par mois/année) pilotant l'auto-remplissage du réalisé
// des lignes EDG sous Résultat Gestion — une entrée par clé de ligne EDG concernée.
export type EdgChargesConfig = Record<string, EdgChargeConfig>;

export type CustomEvent = {
  id: string;
  date: string;
  label: string;
};

export type SalarieRow = {
  nom: string;
  heures: string;
  coutGlobal: string;
  provision: string;
  coutHoraire: string;
  department?: PersonnelDepartment;
  importSourceLine?: string;
};

// Totaux « Total général » du bas de page du PDF coûts salariaux (source de vérité du brut / des charges,
// contrairement à la somme des salariés matchés qui rate les non-matchés et les écarts d'arrondi).
export type PayrollPageTotals = {
  brut: number;
  chargesPatronales: number;
  coutGlobal: number;
  heures?: number;
  // ETP exact du mois : heures de TOUTES les lignes du PDF (forfaits jour à 151,67 h, sortants inclus) ÷ 151,67.
  etp?: number;
  forfaitsJour?: number; // nombre de lignes « forfait jour » du PDF
};

// Ligne du PDF coûts salariaux conservée telle quelle (sortants et lignes ignorées compris) pour l'analyse des écarts.
// Jamais utilisée pour les taux horaires ni pour `categories`.
export type PayrollStoredLine = {
  key: string; // matricule du PDF, sinon nom normalisé (majuscules, sans accents, espaces réduits)
  nom: string;
  heures: number; // 151,67 pour un forfait jour, 0 pour une ligne à coût seul
  coutGlobal: number;
  exitDate?: string; // dd/mm/yyyy : sortant
  forfaitJour?: boolean;
  costOnly?: boolean; // ligne sans heures ni brut (absence : charges seules) : jamais dans les ETP ni les taux horaires
};

export type MonthDataSalariesConfig = {
  locked: boolean;
  categories: Record<string, SalarieRow[]>;
  tauxCibles?: Record<string, number>; // taux horaire cible €/h par catégorie (cadre, maitrise, niv12, niv3, apprenti)
  totals?: PayrollPageTotals; // totaux du PDF coûts salariaux (absent sur les imports antérieurs)
  payrollLines?: PayrollStoredLine[]; // toutes les lignes du PDF (absent sur les imports antérieurs)
};

export type PersonnelSchema = 'global' | 'cuisine_salle';

export type PersonnelCategory = 'cadre' | 'maitrise' | 'niv12' | 'niv3' | 'apprenti';
export type PersonnelDepartment = 'cuisine' | 'salle';

// Salarié d'une ligne du PDF coûts salariaux : catégorie et service proposés (dernier import ou emploi), modifiables dans l'aperçu.
export type PayrollPerson = {
  id: string; // identifiant de ligne dans l'aperçu (« ligne-N »)
  nom: string;
  category: PersonnelCategory;
  department: PersonnelDepartment;
};

// Ligne du PDF salaires dont on sait extraire heures + coût global
export type PayrollCandidateLine = {
  line: string;
  heures: number;
  coutGlobal: number;
};

// 'recognized' : nom déjà présent dans un import précédent (catégorie et service repris) ;
// 'new' : nom jamais vu, catégorie et service déduits de l'emploi (« Nouveau, à confirmer »).
export type SalaryImportRowStatus = 'recognized' | 'new' | 'manual' | 'ignored';

export type SalaryImportPreviewRow = {
  personnel: PayrollPerson;
  status: SalaryImportRowStatus;
  // Provenance de la catégorie proposée, conservée pour le tri et pour rétablir le statut après « Ignorer »
  origin: 'recognized' | 'new';
  // Statut à restaurer quand on annule un « Ignorer »
  statusBeforeIgnore?: Exclude<SalaryImportRowStatus, 'ignored'>;
  heures: number;
  coutGlobal: number;
  sourceLine: string;
  // Emploi lu dans le PDF (aide à confirmer catégorie et service d'un nouveau salarié)
  jobTitle?: string;
  // Date de sortie du PDF : salarié sortant, exclu par défaut des taux horaires (solde de tout compte)
  exitDate?: string;
};

export type SalaryImportPreview = {
  id: string;
  fileName: string;
  sourceLabel: string;
  targetLabel: string;
  targetMonth: number;
  targetYear: number; // année du mois cible (peut différer de l'année affichée)
  rows: SalaryImportPreviewRow[];
  // Totaux de bas de page du PDF (null si le format n'est pas reconnu)
  totals: PayrollPageTotals | null;
  // Toutes les lignes de la page (sortants, lignes ignorées ou réintégrées), indépendamment des statuts de l'aperçu
  payrollLines: PayrollStoredLine[];
};

// ============================================================================
// Types migrés depuis src/types.ts
// ============================================================================

export interface DebouncedInputProps {
  value: string | number;
  onChange: (value: string | number) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  className?: string;
  placeholder?: string;
  dataRow: string;
  dataCol: string;
}

export interface RowDefinition {
  type: string;
  label: string;
  key: string;
  style: string;
}

export interface EmployeeRow {
  nom: string;
  equipe: string;
  heuresPayees: string;
  coutTotalCharge: string;
}

export interface SimulationRow {
  poste: string;
  heuresHebdo: string;
  heuresMensuels: string;
  nombre: string;
  montant: string;
}

export interface RoleData {
  h: string;
  n: string;
}

export interface DepartmentEquipe {
  cadre: RoleData;
  maitrise: RoleData;
  niv12: RoleData;
  niv3: RoleData;
  apprenti: RoleData;
}

export interface EquipeStructure {
  cuisine: DepartmentEquipe;
  salle: DepartmentEquipe;
}

export interface ConfigSalarieRow {
  [key: string]: string | number;
}

export interface RouteWrapperProps {
  Component: React.ComponentType;
  backPath: string;
}

export type NumericValue = string | number | undefined;

export type FormatterFunction = (value: unknown) => string;

export interface GroupDefinition {
  type: string;
  label: string;
  key: string;
  style: string;
  rows?: GroupDefinition[];
}

export type PurchaseSupplier = {
  id: string;
  name: string;
  // Indice de colonne dans dashboardColumns pour les fournisseurs par défaut.
  // null pour les fournisseurs ajoutés par l'utilisateur.
  storeColumn: number | null;
};

export type PurchaseSection = {
  id: string;
  name: string;
  icon?: string;
  suppliers: PurchaseSupplier[];
};

export type CaisseColumnSource = 'ca_ht' | 'couverts' | 'libre';

export type CaisseColumn = {
  id: string;
  name: string;
  type: 'saisie' | 'calcule' | 'calculAuto' | 'ecartCalc' | 'commentaire';
  source?: CaisseColumnSource; // pour calculAuto
  colA?: string; // id colonne pour ecartCalc
  colB?: string; // id colonne pour ecartCalc
};

export type CaisseSysteme = {
  id: string;
  name: string;
  description?: string;
  icon: string;
  accentColor: string;
  route?: string;
  custom?: boolean;
  inputType?: 'daily' | 'reconciliation';
  columns?: CaisseColumn[];
};

// Frais fixe mensuel d'un site (contrat, abonnement...) reporté chaque mois dans l'EDG réalisé.
export type FixedMonthlyCost = {
  id: string;
  label: string;
  montant: number;
  edgKey: string;
};

export type CompanySettings = {
  companyName: string;
  locationName: string;
  // Mois de début de l'exercice fiscal (0=Janvier, 11=Décembre).
  fiscalStart: number;
  purchaseSections: PurchaseSection[];
  personnelRateMode: 'categories' | 'average' | 'import';
  personnelRates: Record<PersonnelCategory, number>;
  splitCuisineSalle: boolean;
  // Objectif frais de personnel en %.
  objectifFraisPersonnel: number;
  // Objectif de coût matière (food cost) en % du CA HT total ; absent = non renseigné.
  objectifFoodCost?: number;
  // Rattachement des catégories Frais Généraux du Suivi quotidien (« box-groupe ») aux lignes EDG ;
  // valeur vide = catégorie non reportée. Absent = rattachement par défaut (edgFgMapping.ts).
  edgFgMapping?: Record<string, string>;
  fixedMonthlyCosts?: FixedMonthlyCost[];
  // Renommage local des colonnes d'achat 45-57 du Suivi quotidien (prioritaire sur purchaseSections).
  purchaseColumnNames?: Record<string, string>;
  // Paramétrage comptable du site (lignes normalisées par normalizeAccountingMappings).
  accountingMappings?: unknown[];
  // Productivité cible (CA HT / h travaillée).
  productiviteCible: number;
  // Coordonnées géographiques pour la météo.
  weatherLat?: number;
  weatherLon?: number;
  // Zone scolaire (A/B/C) du restaurant : pilote le calendrier des vacances (défaut B).
  schoolZone?: SchoolZone;
  // Brouillon de la page Planification, par année cible (clé = année en texte).
  planDrafts?: Record<string, PlanDraft>;
  // Brouillon de la prévi frais généraux (Planification, onglet Prévi FG), par année cible.
  fgForecastDrafts?: Record<string, FgForecastDraft>;
  caisseSystemes?: CaisseSysteme[];
};

export type MonthData = {
  theorique: Record<number, DayDataTheorique>;
  nepting: Record<number, DayDataNepting>;
  especes: Record<number, DayDataEspeces>;
  conecs: Record<number, DayDataConecs>;
  ancvPapiers: Record<number, DayDataAncvPapiers>;
  saisieTR: Record<number, DayDataSaisieTR>;
  visuTRPapiers: Record<number, DayDataVisuTRPapiers>;
  sunday: Record<number, DayDataSunday>;
  uber: Record<number, DayDataUber>;
  amexAncv: Record<number, DayDataAmexAncv>;
  deliveroo: Record<number, DayDataDeliveroo>;
  clickCollect: Record<number, DayDataClickCollect>;
  bilanSynthese: Record<number, DayDataBilanSynthese>;
  depensesPetiteCaisse?: MonthDataDepensesPetiteCaisse;
  dashboard?: Record<string, string>;
  caisseDynamique?: Record<string, string>;
  edgMensuel?: Record<string, string>;
  edgMensuelRealise?: Record<string, string>;
  miseEnPaiement?: MonthDataMiseEnPaiement;
  salariesConfig?: MonthDataSalariesConfig;
  personnelSchema?: PersonnelSchema;
};

// --- Analyse des écarts réalisé vs budget (features/analyse) ---

export type SchoolHolidayPeriod = {
  name: string;
  schoolYear: string;
  start: string; // YYYY-MM-DD, premier jour de vacances
  end: string; // YYYY-MM-DD, dernier jour de vacances (inclus)
  summer?: boolean;
};

export type SchoolZone = 'A' | 'B' | 'C';

export type SchoolHolidayCalendar = {
  zone: SchoolZone;
  periods: SchoolHolidayPeriod[];
};

export type AnalyseService = 'midi' | 'soir' | 'journee';

export type AnalyseVacationMode = 'all' | 'vacances' | 'hors_vacances' | 'hors_vacances_avec_ete';

export type AnalysePeriodMode = 'plage' | 'mois';

export type AnalyseThresholds = {
  ecartPct: number; // ex. -15 : alerte si l'écart % est <= à cette valeur
  ecartEuroJour: number; // ex. -100 : alerte si l'écart moyen €/jour est <= à cette valeur
};

export type AnalyseFilters = {
  periodMode: AnalysePeriodMode;
  startDate: string;
  endDate: string;
  monthKeys: string[]; // "YYYY-M" (mois 0-11)
  weekdays: number[]; // 0 = dimanche ; vide = tous
  service: AnalyseService;
  vacationMode: AnalyseVacationMode;
};

export type AnalyseServiceValues = {
  caMidi: number;
  caSoir: number;
  caLimo: number;
  cvMidi: number;
  cvSoir: number;
  cvLimo: number;
};

export type AnalyseDaySample = {
  date: string; // YYYY-MM-DD
  weekday: number;
  budget: AnalyseServiceValues;
  reel: AnalyseServiceValues & { vae: number };
};

export type AnalyseAggregate = {
  n: number;
  cvReel: number; // moyennes par jour
  cvBudget: number;
  cvEcart: number;
  cvEcartPct: number | null;
  // Ticket moyen restaurant (CA midi + soir / couverts) ; null si aucun couvert.
  tmReel: number | null;
  tmBudget: number | null;
  tmEcart: number | null;
  tmEcartPct: number | null;
  caReel: number;
  caBudget: number;
  caEcart: number;
  caEcartPct: number | null;
  impactCa: number; // écart moyen × n
};

export type AnalyseAlertLevel = 'none' | 'warning' | 'critical';

export type AnalyseDetail = {
  n: number;
  restaurantCaReel: number; // midi + soir, moyenne par jour
  restaurantCaBudget: number;
  limoCaReel: number;
  limoCaBudget: number;
  limoCvReel: number;
  limoCvBudget: number;
  vaeReel: number; // réalisé seul, pas de budget VAE
  caJourAvecVae: number; // moyenne réalisée journée + VAE, sans budget
};

export type AnalyseWeekdayRow = {
  weekday: number;
  midi: AnalyseAggregate;
  soir: AnalyseAggregate;
  journee: AnalyseAggregate;
};

// --- Planification budgétaire (features/planification) ---

export type PlanService = 'midi' | 'soir';

export type PlanVacationStatus = 'vacances' | 'hors_vacances' | 'ete' | 'ferie';

// fiable : n >= 8 ; faible : 3 <= n < 8 (orange) ; critique : n < 3, repli ou aucune donnée (rouge).
export type PlanConfidence = 'fiable' | 'faible' | 'critique';

// groupe : moyenne du groupe exact ; repli : jour de semaine seul (statut vacances ignoré) ;
// aucune : aucun historique ; ferme : service fermé la plupart du temps dans le groupe ;
// ferie : proposition d'un jour normal corrigée par le ratio historique des jours fériés.
export type PlanSource = 'groupe' | 'repli' | 'aucune' | 'ferme' | 'ferie';

export type PlanEstimator = 'moyenne' | 'mediane';

export type PlanSettings = {
  targetYear: number;
  cvGrowthPct: number;
  tmIncreaseEur: number; // hausse du TM en € (carte), ajoutée au TM de référence ; jamais négative
  cvGrowthByMonth: Record<number, number>; // surcharge par mois (0-11)
  tmIncreaseEurByMonth: Record<number, number>;
  targetAnnualCA: number | null; // objectif de CA de l'année cible ; null = proposition purement historique
  targetMonthlyCA: Record<number, number | null>; // surcharge optionnelle du CA cible par mois (0-11)
  // VAE : CA à part, jamais divisé par les couverts ; saisie à la main par mois (0 par défaut).
  targetMonthlyVAE: Record<number, number | null>;
  // Limonade (sites Au Bureau) : CA à part, réparti en couverts × TM limonade, hors du plan restaurant.
  targetAnnualLimonade: number | null; // null = CA limonade mensuel historique moyen
  targetMonthlyLimonade: Record<number, number | null>;
  targetAnnualLimonadeTm: number | null; // TM limonade de l'année appliqué à tous les mois, avant les TM saisis par mois
  targetMonthlyLimonadeTm: Record<number, number | null>; // TM limonade imposé par mois ; le CA limonade est conservé
};

// Brouillon de planification sauvegardé par site et par année cible.
export type PlanDraft = {
  settings: PlanSettings;
  overrides: Record<string, PlanManualOverride>;
  savedAt: string;
};

// Prévi frais généraux N+1 : % du CA en points (2,5 = 2,5 %).
export type FgForecastMode = 'enveloppe' | 'individuel';
// prorata : % × CA prévi du mois ; fixe : annuel / 12 ; mois : parts égales sur les mois cochés ;
// moisCa : mois cochés au prorata du CA prévi ; profilN1 : poids des mois du réalisé N-1 ; manuel : montant saisi par mois.
export type FgSpreadMode = 'prorata' | 'fixe' | 'mois' | 'moisCa' | 'profilN1' | 'manuel';

export type FgForecastLineSettings = {
  pct: number | null; // mode Individuel uniquement
  spread: FgSpreadMode;
  months: number[]; // modes « mois » et « moisCa »
  monthAmounts?: Record<number, number>; // mode « manuel » : mois absent = non saisi
};

export type FgForecastSettings = {
  mode: FgForecastMode;
  totalPct: number | null; // mode Enveloppe
  lines: Record<string, FgForecastLineSettings>;
};

export type FgForecastDraft = {
  settings: FgForecastSettings;
  savedAt: string;
};

// Prévision limonade d'un jour (sites Au Bureau) : écrite en cols 14/15, le CA (col 2) est recalculé.
export type PlanLimonadeDay = { cv: number; tm: number; ca: number };

export type PlanServiceProposal = {
  cv: number;
  tm: number;
  ca: number;
  n: number;
  confidence: PlanConfidence;
  source: PlanSource;
  estimator: PlanEstimator;
  manual: boolean;
};

export type PlanDay = {
  date: string; // YYYY-MM-DD
  month: number;
  day: number;
  weekday: number;
  status: PlanVacationStatus;
  holiday: string | null; // nom du jour férié, sinon null
  midi: PlanServiceProposal;
  soir: PlanServiceProposal;
  limonade?: PlanLimonadeDay; // rempli seulement pour un site avec limonade
};

export type PlanManualOverride = Partial<Record<PlanService, { cv: number; tm: number }>>;

export type PlanWriteMode = 'ecraser' | 'completer';

// --- Masse salariale & charges (features/masseSalariale) ---

// Ligne par salarié : structure prévue pour une saisie/import détaillé ultérieur.
export type PayrollEmployeeLine = {
  name: string;
  hours?: number;
  gross: number;
  employerCharges: number;
};

export type PayrollMonthEntry = {
  // Brut et charges saisis : facultatifs. Le coût global (brut + charges) est repris automatiquement
  // de Config Salaires ; saisir le brut suffit alors à en déduire les charges.
  gross?: number; // masse salariale brute totale
  employerCharges?: number; // charges patronales totales
  hours?: number; // heures normales + majorées
  budgetGross?: number; // budget masse salariale brute (optionnel)
  budgetEmployerCharges?: number; // budget charges patronales (optionnel)
  note?: string; // annotation libre (absence prolongée, apprentis…)
  employees?: PayrollEmployeeLine[];
};

export type PayrollAlertThresholds = {
  grossToRevenuePct: number; // seuil masse salariale brute / CA
  totalCostToRevenuePct: number; // seuil coût global / CA
};

// Nombre de forfaits jour à compter dans l'ETP estimé (mois importés sans ETP exact) à partir du mois `from` (« AAAA-MM »).
export type PayrollForfaitsJourPeriod = {
  from: string;
  count: number;
};

// Clé des mois : "AAAA-MM" (MM de 01 à 12).
export type PayrollCostsData = {
  months: Record<string, PayrollMonthEntry>;
  alertThresholds: PayrollAlertThresholds;
  forfaitsJourPeriods: PayrollForfaitsJourPeriod[];
};

// --- Planning des shifts (features/shiftPlanning) ---

export type ShiftRoleId = string;

export type ShiftRoleDef = {
  id: ShiftRoleId;
  label: string;
  couleur: string; // #RRGGBB
};

export type ShiftStaffMember = {
  key: string; // nom normalisé (même logique que PayrollStoredLine.key)
  nom: string;
  roles: ShiftRoleId[]; // ordonnés par préférence
  contractHours: number; // heures hebdomadaires
  forfaitJour: boolean;
  preferredRestDays: number[]; // 0 (dimanche) à 6 (samedi)
  apprenti?: boolean; // catégorie apprenti de Config Salaires : reçoit les heures d'e-learning
};

export type ShiftAbsenceType = 'cp' | 'rtt' | 'maladie' | 'repos';

export type ShiftAbsence = {
  staffKey: string;
  type: ShiftAbsenceType;
  dateFrom: string; // YYYY-MM-DD
  dateTo: string; // YYYY-MM-DD
};

export type ShiftService = 'midi' | 'soir';

export type Shift = {
  id: string;
  staffKey: string;
  date: string; // YYYY-MM-DD
  start: string; // 'HHhMM'
  end: string; // 'HHhMM'
  roleId: ShiftRoleId;
  service: ShiftService;
  status: 'proposed' | 'validated';
  reinforcement?: boolean; // renfort posé par le moteur pour les heures de contrat (surplus par rapport au besoin)
};

// Ancienne règle d'effectif (minimum / maximum) : conservée pour migrer les documents déjà enregistrés vers ShiftStaffingRule.
export type ShiftGuardRule = {
  roleId: ShiftRoleId;
  service: ShiftService | 'both';
  coversPerPerson: number | null;
  min: number;
  max: number;
};

// amplitude13h : 13 h maximum entre le début du premier shift et la fin du dernier de la journée ;
// oneBreak : 2 shifts maximum par jour (une seule coupure, sans durée minimum).
export type ShiftLegalRuleId = 'rest11h' | 'max10hDay' | 'max48hWeek' | 'restDays2' | 'contractHours' | 'amplitude13h' | 'oneBreak';

// Effectif d'un rôle : besoin d'un service = ⌈couverts budgétés du service ÷ coversPerPerson⌉ (au moins 1 si service ouvert et couverts > 0).
export type ShiftStaffingRule = {
  roleId: ShiftRoleId;
  coversPerPerson: number;
};

// Horaires d'un service : le soir finit à l'heure `end` (fermeture).
export type ShiftServiceWindow = {
  service: ShiftService;
  days: number[]; // 0 (dimanche) à 6 (samedi)
  start: string; // 'HHhMM'
  end: string; // 'HHhMM'
};

// Besoin par créneau : `count` personnes d'un rôle, début entre startEarliest et startLatest,
// jusqu'à la fin du service ; untilClose = présence jusqu'à la fermeture (compte comme fermeture).
export type ShiftSlotRule = {
  id: string;
  label: string;
  roleId: ShiftRoleId;
  service: ShiftService;
  days: number[];
  count: number;
  startEarliest: string;
  startLatest: string;
  untilClose: boolean;
};

// Période de paie saisie à la main (YYYY-MM-DD, bornes incluses).
export type ShiftPayPeriod = {
  start: string;
  end: string;
};

// Modèle de shift : le moteur ne crée que des shifts issus d'un modèle compatible (rôle, service, jour).
// start = heure d'arrivée ; end = heure de fin, qui est aussi la fermeture maximum.
export type ShiftTemplate = {
  id: string;
  label: string;
  roleId: ShiftRoleId;
  service?: ShiftService; // hérité des anciens modèles, plus lu : les services couverts se déduisent des heures de référence
  order: number; // ordre d'utilisation pour un rôle et un jour (1 = d'abord)
  days: number[]; // 0 (dimanche) à 6 (samedi)
  start: string; // 'HHhMM'
  end: string; // 'HHhMM'
};

export type ShiftUnmetKind = 'repos' | 'besoin' | 'productivite' | 'contrat' | 'modele';

// Besoin non couvert ou objectif non tenu à l'issue d'une génération.
export type ShiftUnmet = {
  date: string;
  kind: ShiftUnmetKind;
  message: string;
};

export type ShiftLegalRule = {
  id: ShiftLegalRuleId;
  mode: 'alert' | 'block'; // 'block' stocké mais pas encore appliqué (étape 2)
};

// Jour de la semaine : 0 (dimanche) à 6 (samedi).
export type ShiftWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

// Créneau d'e-learning : staffKey d'un apprenti ou 'all' (tous les apprentis), jour, horaires.
export type ShiftElearningSlot = {
  staffKey: string;
  day: ShiftWeekday;
  start: string; // 'HHhMM'
  end: string; // 'HHhMM'
};

export type ShiftPlanningSettings = {
  minProductivity: number; // €/h
  targetPayrollPct: number; // % du CA
  avoidOvertime: boolean;
  autoRegenerate: boolean;
  staffingRules: ShiftStaffingRule[];
  managerCountsInSalle: boolean; // l'encadrant présent compte pour 1 dans le besoin salle du service
  midiReferenceTime: string; // stocké, non utilisé par le moteur (services couverts affichés d'après ces heures)
  soirReferenceTime: string;
  legalRules: ShiftLegalRule[];
  roles: ShiftRoleDef[];
  serviceWindows: ShiftServiceWindow[]; // horaires du restaurant
  slotRules: ShiftSlotRule[]; // stocké, non utilisé par le moteur
  payPeriods: ShiftPayPeriod[];
  managerOpenToClose: boolean; // stocké, non utilisé par le moteur
  elearningSlots: ShiftElearningSlot[];
  elearningInProductivity: boolean;
  templates: ShiftTemplate[]; // stocké, non utilisé par le moteur
  // Horaires déduits des heures d'ouverture (shiftShapes.ts), au format 'HHhMM' ou en minutes.
  salleOpenTime: string; // ouverture salle (encadrant et 1 serveur du midi)
  kitchenOpenTimes: Record<ShiftWeekday, string>; // ouverture cuisine par jour
  defaultArrival: string; // arrivée des autres collaborateurs du midi
  midiEndOffsetMin: number; // fin du midi = fin de la fenêtre midi + ce délai
  closeExtraMin: number; // fermeture = fin de la fenêtre du soir + ce délai (encadrant et 1 cuisinier)
  reliefTime: string; // relève des jours en continu
  reliefOverlapMin: number; // chevauchement de la relève
};

export type ShiftWeekDoc = { shifts: Shift[] };
export type ShiftStaffDoc = { members: ShiftStaffMember[] };
export type ShiftAbsencesDoc = { absences: ShiftAbsence[] };

// Forme de shift déduite des heures d'ouverture (shiftShapes.ts) : ouverture, « autres » (arrivée par défaut / service) ou fermeture.
export type ShiftShapeKind = 'ouverture' | 'autres' | 'fermeture';

export type ShiftShape = {
  roleId: ShiftRoleId;
  service: ShiftService;
  kind: ShiftShapeKind;
  start: string; // 'HHhMM'
  end: string; // 'HHhMM'
};

// Poste à pourvoir un jour : une forme de shift pour une personne.
export type ShiftPosition = ShiftShape & { id: string; date: string };
