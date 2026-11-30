# Point d'avancement — suivi-de-gestion

Lire ce fichier en premier. Il décrit l'état actuel et les règles actives.
Les détails fonctionnels sont dans les fichiers `docs/` dédiés.

---

## 30/11/2026 (Planification : prévi frais généraux N+1)

- Prévi FG, répartition : modes « Mois choisis au prorata du CA » (`moisCa` : annuel × CA prévi du mois / CA des mois cochés, message si aucun mois ou CA nul) et « Saisie par mois » (`manuel`, `monthAmounts` optionnel : reste à répartir affiché en rouge s'il n'est pas nul, bouton « Répartir le reste au prorata du CA » sur les mois vides, au centime, `spreadRemainderByCa`) ; « Mois choisis » renommé « parts égales » ; bouton « Plus gros mois » (N de 1 à 12, 4 par défaut, `topCaMonths`) et CA prévi en k€ sous chaque case. Grille : mode rappelé sous le total de ligne, écart signalé en mode manuel. Hors mode manuel, la somme des 12 mois égale le montant annuel. Brouillons existants compatibles (champ absent = défaut). Éditeur extrait dans `PlanFgSpreadEditor.tsx`. 6 tests. tsc OK, build OK. Non vérifié : écran.

- Rattachement FG du suivi vers l'EDG (`edgFgMapping.ts`) : `produits_entretien` et `fournitures_bureau` ajoutés aux lignes cibles ; défauts alignés sur les formules Réalisé des EDG Excel : Ecolab / Diversey et HACCP divers → Produits d'entretien, Matériel de bureau → Fournitures d'exploitation et de bureau, Divers → PTT (additionné aux frais fixes rattachés à PTT). Aucun `edgFgMapping` stocké en base (au-bureau, hippo_cormontreuil, hippo_thillois) : les nouveaux défauts s'appliquent partout. Une saisie ou un import EDG réalisé du mois reste prioritaire sur l'auto. Tests adaptés. tsc OK.
- Planification, onglet « Prévi FG » : prévi des 8 lignes FG de l'EDG (animation, publicité, produits d'entretien, fournitures, matériel, vêtement pro, entretien locaux, énergie) pour l'année cible, en année civile. Calculs purs dans `fgForecast.ts` : % du CA N-2 et N-1 par ligne, poids = moyenne des deux % / somme des moyennes ; mode Enveloppe (% FG total × poids, montant total affiché) ou Individuel (% saisi par ligne) ; montant annuel = % × CA prévi annuel ; répartition par ligne prorata du CA (défaut), fixe 1/12, mois cochés ou profil du réalisé N-1 ; montants positifs. Réalisé = `edgMensuelRealise` sinon valeur auto de l'EDG (`getAutoRealiseValues`), CA réalisé = `getCaRealiseMonth` ; CA prévi = Prévisions écrites de l'année cible (`getCaBudgetMonth`, VAE budget comprise). Message au lieu du calcul si CA réalisé ou EDG d'une année de référence absent, ou CA prévi d'un mois absent. Brouillon dans `companySettings.fgForecastDrafts[année]` (`usePreviFg`, auto 800 ms) ; `updateCompanySettings` accepte un updater fonctionnel pour ne pas écraser le brouillon de planification. Pas d'export. 7 tests. tsc OK, build OK. Non vérifié : écran (connexion Supabase non configurée en local).

## 28/11/2026 (Planification : TM limonade modifiable)

- Planification budgétaire (Au Bureau) : TM limonade modifiable par mois dans le tableau mensuel (`targetMonthlyLimonadeTm`, sauvegardé dans le brouillon) ; le CA limonade du mois est conservé, les couverts limonade sont recalculés (`applyLimonadeTmTargets`, appliqué après le plancher de TM N-1, la saisie prime). Champ vidé = TM calculé. tsc OK, build OK.
- Planification budgétaire (Au Bureau) : TM limonade de l'année modifiable (ligne Limonade du pied de tableau, `targetAnnualLimonadeTm`) ; appliqué à tous les mois (et remet à zéro les TM mensuels), puis les TM saisis par mois priment ; la ligne affiche toujours la moyenne réelle de l'année, CA limonade conservé. tsc OK, build OK.

## 18/11/2026 (Imports Excel : année lue dans le fichier, quelle que soit l'année affichée)

- Imports Excel budget/réalisé et V25 : l'année est lue dans les onglets mensuels du classeur (`detectWorkbookYear`, excelSheetFilter.ts : « JANV 26 » → 2026, année la plus fréquente ; repli sur l'année affichée), l'année cible est chargée depuis le cloud si besoin, puis toutes les écritures visent cette année : jours, démarques, contrats, schéma du personnel (`updatePersonnelSchema(month, schema, year)`), EDG budget et réalisé (`importEdgBudget` / `importEdgRealise(values, year)`), `importBudgetPlan`, mois marqués chargés. Le message d'état indique l'année du fichier. Reset des contrats sur toutes les lignes du mois (efface aussi les contrats écrits par erreur sur des lignes de total). Fix `findBudgetSheetName` : découpage du nom d'onglet sur les espaces (`/\s+/` au lieu de `/s+/`). tsc OK, build OK.

## 17/11/2026 (Fournisseurs Hippo : liste reprise des noms de l'Excel à l'import)

- Import Excel budget/réalisé de l'année en cours, sites Hippo : `getHistoricalCostMatterSupplierNames` (historicalBudgetImport.ts) lit les noms de fournisseurs de l'en-tête Excel par colonne de l'appli (plusieurs colonnes Excel rangées ensemble : « TERRE AZUR / POMONA F&L ») ; à la validation, `applyImportedSupplierNames` (purchaseLabels.ts) recrée les sections achats liquides (45–48) et solides (49–57) des réglages du site avec ces noms sur les colonnes où l'import écrit les montants (colonnes non utilisées : « Libre ») et retire les renommages d'en-tête 45–57. Avant : les fournisseurs des réglages pouvaient être rangés sur d'autres colonnes que l'import (Thillois : « Episaveurs 5,5 % » en 52 alors que l'import l'écrit en 53, d'où « Mammafiore » resté en 53). Récap annuel : renommages d'en-tête du Suivi pris en compte.
- Réimport V25 + V26 Thillois vérifié en base : 11 contrats (1 834 €/mois) sur 2026, Episaveur 5,5 % en col 53 et 20 % en col 52 sur 2025 et 2026. tsc OK, build OK.

## 17/11/2026 (Contrôle des imports Excel V25 / V26 Hippo Thillois)

- Contrôle des helpers d'import sur HIP THILL V25 (12 mois) et V26 (version de juin, 12 onglets) contre les lignes TOTAL de l'Excel : CA budget, CA réalisé VAE/midi/soir, couverts, achats, heures projection et réalisé, démarques identiques, sauf écarts dus à l'Excel (heures saisies en texte non additionnées par Excel en janvier 2026, formules de total qui oublient les derniers jours pour les démarques de mars 2026 / mars, juin, août 2025, facture DOMAFRAIS de 589,66 € saisie sur la ligne du 29/09 dans l'onglet OCT 25). Cloud Thillois 2026 : janvier à avril identiques à l'Excel.
- Fix contrats mensualisés (imports budget et V25) : ligne cible = jour 1, 2, 3… du mois importé (`getDashboardRowIndexForDay`), au lieu des lignes du mois affiché à l'écran (pouvaient tomber sur une ligne de total de semaine). Contrats absents du cloud Thillois : à réimporter.
- Fix V25_COST_MATTER_MAP : EPISAVEUR 5,5 % → col 53 et 20 % → col 52 comme l'import V26 (inversés) ; UNILEVER et BAR SOLUTION (sans colonne dans l'appli) comptés avec METRO / DÉPANNAGE pour garder le total achats de l'Excel. tsc OK, build OK.

## 17/11/2026 (Lot 6 — Colonnes nommées et test de cohérence entre pages)

- `features/dashboard/dashboardColumnIndex.ts` : index nommés des colonnes du Suivi quotidien (`COL.REALISE_CA_JOUR`, `COL.ACHAT_TOTAL`, `COL.COUT_REALISE`, heures par catégorie…). Utilisés par les calculs partagés entre pages : edgRealtimeSources.ts, monthlyResults.ts, personnelSchema.ts, Reporting.tsx, appairage N-1 de dashboardCalculations.ts. `dashboardColumnIndex.test.ts` vérifie chaque nom contre les en-têtes de dashboardColumns.ts : une colonne insérée ou déplacée casse le test au lieu de fausser un calcul. Règle : toute nouvelle lecture de colonne passe par `COL` ; les index en chiffres restants (dashboardCalculations.ts, composants du Suivi) se convertissent quand on les touche.
- `features/dashboard/crossPageConsistency.test.ts` : un même mois (Hippo et Au Bureau) donne le même CA, CA budget, couverts, achats, masse salariale (mois sans schéma enregistré), frais généraux et contrats sur le chemin Suivi quotidien / Accueil, EDG / Récap / Reporting et Résultats mensuels.
- tsc OK, build OK.

## 17/11/2026 (Lot 5 — Isolement entre sites : réglages, imports, droits Supabase)

- Noms de fournisseurs renommés dans l'en-tête du Suivi quotidien : stockés dans `companySettings.purchaseColumnNames` (propre au site, synchronisé) au lieu d'une clé locale commune à tous les sites et jamais envoyée au cloud (`useDashboardPurchaseSuppliers`, ancienne clé supprimée).
- Paramétrage comptable : `companySettings.accountingMappings` (propre au site, synchronisé), lu par ParametrageComptable et ExportComptable ; l'ancien réglage local unique sert une fois de point de départ puis est supprimé ; sauvegarde seulement sur modification (jamais au montage).
- Imports : `lib/siteFileMatch.ts` (`foreignSiteWarning`) reconnaît un autre restaurant dans le nom du fichier ou le texte du PDF (« HIP THILL », « BURO CORM », nom de ville, enseigne) et demande confirmation avant d'importer : Excel budget/réalisé, Excel V25, feuilles de caisse, PDF salaires (`useDashboardImportHandlers`).
- Droits Supabase par site : déjà en place en base (projet « Application commande Test ») : policies de suivi_gestion_app_state limitées par `suivi_gestion_user_access.access_scope = 'all'` ou par suivi_gestion_user_site_access ; script APP_STATE_SITE_RLS.sql retiré (redondant, basé sur le rôle au lieu d'access_scope). Les policies réelles diffèrent de APP_STATE_SETUP.sql du dépôt.
- tsc OK, build OK.

## 17/11/2026 (Lot 4 — Écarts N-1 « à date », couverts, TM de la Synthèse)

- Suivi quotidien (dashboardCalculations.ts) : écarts N-1 réalisé jour (cols 118/119 CA, 123/124 couverts) calculés seulement sur un jour ayant du réalisé ; semaine et mois comparent donc le réalisé aux mêmes jours N-1 (avant : semaine entamée de 3 jours comparée à 7 jours N-1, ex. −53 % au lieu de +10 %). Col 143 (écart budget couverts cumulé) calculée même sans données N-1. Col 122 semaine et mois : couverts restaurant + limonade (col 120) vs budget 10 + 14 sur les jours réalisés, même périmètre que le jour.
- Récap annuel, Synthèse : TM = (CA midi + soir) / couverts restaurant, hors VAE et limonade, comme la ligne TOTAL, au mois, en N-1 et en cumul.
- Vérifié sur un mois simulé : semaine de 3 jours à 1 100 € vs 1 000 € N-1 → +10 %, mois +10 %, jour futur sans écart. tsc OK, build OK.

## 17/11/2026 (Lot 3 — Schéma du personnel unique, N-1 et semaines ISO prêts pour 2027)

- Schéma du personnel : `features/dashboard/personnelSchema.ts` (`resolvePersonnelSchema` : schéma enregistré par l'import, sinon colonnes d'heures saisies, sinon `splitCuisineSalle` du site, défaut cuisine/salle). Utilisé par le Suivi quotidien (calcul et colonnes affichées), l'Accueil, `computeMonthDashboard` (EDG), le Récap annuel et le Reporting. Avant : un mois sans import était lu en cuisine/salle par le Suivi et l'Accueil, en global par l'EDG, le Récap et le Reporting (masse salariale à 0 dans les vues annuelles). Le Récap et le Reporting n'appliquent plus le schéma du premier mois à toute l'année : Reporting en global dès qu'un mois l'est, heures cuisine + salle regroupées par catégorie.
- N-1 du Suivi quotidien : `getN1TargetDate` (dashboardCalculations.ts) apparie sur l'année ISO (`getISOWeekAndYear` dans lib/utils) : le 1er janvier 2027 n'est plus comparé à lui-même, les 29-31 décembre 2025 plus à janvier 2024. `buildNMinus1Data` charge le mois N-1 avec les 7 derniers jours du mois précédent et les 7 premiers du suivant : en 2027 (appairage décalé d'une semaine car 2026 a 53 semaines), les premiers jours de chaque mois ont leur N-1 (ex. lundi 1er mars 2027 ↔ lundi 23 février 2026). Logique sortie de Dashboard.tsx.
- N-1 sites Au Bureau : CA budget et CA réalisé N-1 incluent la limonade, comme l'année N (col 3 et 21).
- Reporting hebdo : semaines de l'année ISO (52 ou 53, S53 de 2026 affichée), jours de fin décembre N-1 / début janvier N+1 rattachés à leur semaine ISO (années voisines chargées).
- tsc OK, build OK. Vérifié par calcul : 2027-01-01 ↔ 2026-01-02, 2027-03-01 ↔ 2026-02-23, 2025-12-30 ↔ 2024-12-31.

## 17/11/2026 (Lot 2b — Frais généraux → EDG, frais fixes mensuels par site)

- Paramètre EDG : nouvelles cartes « Frais généraux du Suivi quotidien → lignes EDG » (`components/EdgFgMappingSection.tsx`) et « Frais fixes mensuels » (`components/FixedMonthlyCostsSection.tsx`), stockées par site dans `companySettings.edgFgMapping` et `companySettings.fixedMonthlyCosts` (types dans dataTypes.ts, constantes et rattachement par défaut dans `features/edg/edgFgMapping.ts`). Par défaut : Entretien → Entretien & répar. locaux, Petit matériel et Matériel de bureau → Matériel et outillage, Tenue → Vêtement pro, Animation → Prestation animation, Ecolab → Nettoyage locaux, Marketing → Publicité locale, Énergie → Energie, Transport → Transport, HACCP, Autres frais et Divers → Honoraires divers.
- `getAutoRealiseValues` (edgRealtimeSources.ts) devient la source unique du réalisé EDG automatique : achats (58), coût salaires (87), totaux FG `fg-total-<box>-<groupe>` sur les lignes rattachées (l'ancienne lecture des cellules `N-97/101/105`, jamais écrites, est supprimée), frais fixes (`getMonthFixedCosts` : contrats col 107 importés pour le mois, sinon liste du site sur les mois ayant du CA réalisé), puis lignes « fixe » / « pourcentage » de Paramètre EDG. EdgMensuel, Budget EDG annuel, Vs Budget, Vs N-1 et Réalisé année fiscale l'appellent avec le même contexte (`buildEdgAutoContext`) : les vues annuelles intègrent désormais aussi les lignes « fixe » / « pourcentage », comme EDG mensuel.
- Récap annuel, Frais généraux : colonne « Autres frais » ajoutée (catégorie absente jusqu'ici), les 6 contrats Thillois codés en dur (PI Electronique, Skello…) remplacés par « Frais fixes mensuels » (montant HT et % CA par mois, total annuel).
- Tests edgRealtimeSources mis à jour (rattachement FG, priorité des contrats importés, frais fixes seulement sur mois avec CA). tsc OK, build OK.

## 17/11/2026 (Lot 2a — Résultats mensuels, objectifs du site, FG N-1 Synthèse, contrats comptés une fois)

- Bloc Résultats mensuels du Suivi quotidien : calcul sorti dans `features/dashboard/monthlyResults.ts` (`computeMonthlyResults`, appelé par `useMemo` dans `Dashboard.tsx`). Plus aucune valeur en dur (CA budget 107 967, CA N-1 159 802, ratio food 24,5 %). CA réalisé = col 21 du total mois (lisait la col 24 vide), CA budget = col 3, CA N-1 = `caN1Month`. Couverts et TM = réalisé (col 29, TM = (18+19)/29), limonade = col 34/20 (« — » pour les Hippo), moyennes sur les jours avec couverts réalisés. Stock initial = stock final du mois précédent, total achat = col 58, hors Metro = col 58 − colonne dont le libellé contient METRO, consommation = SI + achats − SF (le signe était inversé). Productivité et S/C budget sur le CA budget, comme les cols 73/74.
- Paramètres Entreprise : nouvelle carte « Objectifs » (`components/SectionObjectifs.tsx`) : productivité cible, objectif frais de personnel, nouvel objectif food cost (`companySettings.objectifFoodCost`, vide = « — »). Styles de la page extraits dans `parametresStyles.ts`. En-têtes cols 73/74/88/89 du Suivi quotidien et de ConfigurationChiffre2025 alimentés par ces objectifs (plus de 50,00 et 35,00 % en dur).
- Récap annuel, Synthèse : FG N-1 = total FG du même mois N-1 (lisait le CA midi budget N-1).
- EDG réalisé auto : `sumAnyRowColumn` ignore les lignes de totaux (semaine, box FG, mois), les contrats mensualisés (col 107) n'étaient plus comptés trois fois. Test mis à jour.
- Vérifié sur un mois simulé : CA 3 600 €, TM 25 €, consommation 150 € (SI 1 800 + achats 350 − SF 2 000), contrats 150 € (au lieu de 450 €). tsc OK, build OK. Non vérifié : écran sur données réelles.

## 22/11/2026 (Planification : VAE manuelle, brouillon sauvegardé)

- Planification : VAE saisie à la main sans proposition (suppression de `proposeAnnualVAE`, `planMonthlyVae`, `targetAnnualVAE` et du champ « VAE annuel » ; `vaeByMonth` = `targetMonthlyVAE[mois]` ou 0 ; colonne « VAE (saisie — reprendre B53 du suivi) »). Brouillon (réglages + jours modifiés) sauvegardé par site et par année cible dans `companySettings.planDrafts` (auto 800 ms après la dernière modification, écriture à la sortie de la page, restauration au montage et au changement d'année, bouton « Réinitialiser », « Brouillon enregistré à HH:MM »). DataContext inchangé. tsc OK, 44 tests planification OK, build OK. Non vérifié : parcours à l'écran (connexion Supabase non configurée en local) et captures d'écran.
- VAE dans le CA budget : le budget n'avait pas de VAE alors que le réalisé (col 17) l'inclut. `features/dashboard/budgetVae.ts` (`weekNumberMonday`, `matchingPreviousYearDate`, `getBudgetVaeDay`, `getBudgetVaeMonth`, `createBudgetVaeLookup`) : VAE budget du jour = VAE réalisée N-1 de la même semaine (WEEKNUM(date;2)) et du même jour de semaine, 0 si introuvable (semaine 53, débordement sur N-2) ; calculée à la lecture, jamais stockée. `computeDashboardData` / `computeMonthDashboard` reçoivent le lecteur : col 3 (CA budget jour), cumul col 4, écart, totaux semaine/mois en dérivent ; budget couverts et TM budget inchangés. Branché sur Suivi quotidien (Dashboard, SuiviQuotidienV2), Récap annuel, Reporting, Accueil (KPI budget, graphique) ; N-1 (et N-2 pour Reporting/Récap) chargé via `loadYearFromCloud`. Planification : colonne VAE = VAE budget N-1 par défaut, la saisie mensuelle la remplace. Non branché : EdgMensuel (`getMonthProgress`), budget N-1 des comparatifs VsN1. 5 tests budgetVae. tsc OK, build OK. Non vérifié : écran (connexion Supabase non configurée en local). Échecs préexistants : 3 tests `shiftCalculations.test.ts` (sans lien).
- Planification, prévisions mensuelles : CA du mois proposé = CA restaurant (réalisé, sinon budget) du même mois de la dernière année d'historique × facteur calendrier (poids des jours du mois cible / poids des jours du mois de cette année). Poids de type de jour (jour de semaine × statut scolaire) appris par mois puis moyennés sur les années, repli tous mois confondus, férié = poids du jour normal × `holidayRatio` (couverts × TM, moyenne midi/soir) : `proposeMonthlyCa` (`planningTargets.ts`, `CalendarModel` fourni par `planningEngine.ts`). Remplace `monthlyWeights` et la moyenne simple des 2 ans : `proposeAnnualCA` = somme des 12 mois. Sans objectif, ce CA pilote chaque mois (`applyMonthTarget`) puis croissances ; avec objectif annuel, mois au prorata des CA proposés ; CA mensuel saisi prioritaire ; planchers de TM inchangés ; un mois sans historique garde sa proposition jour par jour ; mois en cours de saisie ignoré (repli sur l'année précédente). Limonade et VAE non touchées. 5 tests (calendrier identique, moins de vacances, N-2 faible, plan, objectif annuel). tsc OK, build OK. Non vérifié : tableau 2027 Thillois à l'écran (connexion Supabase non configurée en local).
- VAE budget en colonne à part (correctif) : la VAE N-1 reprise jour par jour gonflait les dimanches (VAE saisie surtout le dimanche) et faussait le comparatif VS N-1 (budget N avec VAE contre budget N-1 sans). Nouvelle colonne calculée `COL.BUDGET_VAE` (index 147, ajoutée en fin de `dashboardColumns`, aucun index décalé, affichée après CUMUL dans le bloc Budget) ; `TOTAL JOUR` (col 3) et cumul (col 4) redeviennent midi + soir + limonade ; écarts au budget du réalisé (jour, semaine, mois), tendance, S/C budget, Récap annuel, `getCaBudgetMonth` et résultats mensuels comparent au budget VAE comprise ; VAR % VS N-1 prévision inchangée (hors VAE des deux côtés). 2 tests. tsc OK, build OK. Non vérifié : écran.
- Planification, moteur du jour comparable N-1 / N-2 : `comparableDays.ts` (logique pure) — chaque jour cible reprend le jour N-1 (date - 364 j, même jour de semaine) et N-2 (- 728 j) ; candidat valide s'il a le même statut scolaire, n'est pas férié et a des données, sinon jour valide le plus proche de la même année à ±7 / ±14 / ±21 j ; férié : même férié de l'an passé s'il tombe le même jour de semaine, sinon jour normal × `holidayRatio` ; service à 0 couvert le jour comparable N-1 : 0 conservé. Valeur = moyenne N-1 et N-2 remis au niveau de N-1 (ratios couverts et TM du mois) ; fiabilité fiable (2 exemples, écart de CA ≤ 40 %) / faible (1 exemple ou écart > 40 %) / critique (aucun exemple : repli `buildProposal` tous mois confondus). CA mensuel proposé = somme des jours, CA annuel proposé = somme des mois ; objectif annuel = même ratio sur tous les mois (`applyMonthTarget`), CA mensuel saisi prioritaire, puis croissances et planchers de TM inchangés. Supprimés : `proposeMonthlyCa`, `learnTypeWeights`, `monthWeightSum`, `CalendarModel` ; commit « répartition par mois » annulé (revert). 9 tests jour comparable, tests CA / plancher TM adaptés. tsc OK, build OK. Non vérifié : contrôle chiffré Thillois 2027 (janvier, février, nombre de jours critiques / faibles) et captures d'écran (connexion Supabase non configurée en local).
- Planification, retour au moteur du 21eb039 : `src/features/planification` remis à l'état « VAE saisie à la main et brouillon sauvegardé » (moteurs CA N-1 corrigé du calendrier, répartition par mois, jour comparable et VAE auto N-1 de la Planification abandonnés ; `comparableDays.ts` supprimé). VAE manuelle (vide = 0). VAE budget du suivi quotidien et des pages EDG conservée (`budgetVae.ts`, colonne VAE BUDGET). tsc OK, 44 tests planification OK, build OK. Non vérifié : écran (connexion Supabase non configurée en local).

## 20/11/2026 (Planification : export Excel collable dans le suivi de gestion)

- Planification, export Excel collable dans le suivi V27 : `excelPasteSheet.ts` (`excelMonthSheetName`, `excelRowForDay`, `fillExcelPasteSheet`) ajoute un onglet par mois (« JANV 27 »…) à `exportXlsx`, après « Jour par jour » : couverts / TM midi en J-K, soir en L-M, limonade en R-S (cellules déverrouillées du suivi, `locked: false`, fond jaune ; jamais B ni les formules ni les lignes de total), mode opératoire en A1:A4. Vérifié par script temporaire (supprimé) : 2026-2028, aucun jour sur une ligne de total ni après la ligne 51, contrôles 1er janv./févr./mars/mai 2027 = 14/10/10/15 ; fichier relu : rien hors A/J/K/L/M/R/S. Non vérifié : collage dans l'Excel réel. tsc OK, build OK.

## 17/11/2026 (Lot 1 bis — Sauvegarde cloud : saisie pendant la sauvegarde et base de fusion inconnue)

- Sauvegarde cloud, deux trous fermés : (a) `DataContext.performCloudSave` ne retire plus de `dirtyMonthKeysRef` / `dirtySegmentsRef` un mois ou segment modifié pendant la sauvegarde, et lui applique `threeWayMerge(envoyé, état courant, fusionné)` (saisie en cours + valeurs de l'autre poste, sans `cloudApplyingRef` : la sauvegarde suivante est programmée) ; éléments inchangés : comportement précédent ; (b) base inconnue (mois jamais lu dans la session) : `mergeAndWriteRecord` part de la version distante et n'y reporte que les chemins modifiés (`CloudSaveOptions.dirtyPaths`, `applyLocalPaths` dans `threeWayMerge.ts`) ; `DataContext` tient `dirtyPathsRef` (« enregistrement.clé » par mois, alimenté par `updateDataForYear` via un paramètre `paths` — dashboard, caisse dynamique, EDG mensuel / réalisé, schéma personnel —, `updateSalariesConfigForYear`, `importEdgBudget`, `importEdgRealise`, `importBudgetPlan`) ; toute autre écriture marque le mois « non suivi » (comportement précédent : le local gagne) ; ensemble vidé quand le mois sort de `dirtyMonthKeysRef`. tsc OK, build OK.
- Vérifié sur le faux Supabase en mémoire (aucun test conservé) : (a) A saisit pendant sa sauvegarde, B a modifié une autre cellule → après la sauvegarde suivante les trois valeurs sont dans le cloud ; (b) A importe sur un mois jamais lu avec une valeur périmée du stockage local sur une cellule modifiée par B → valeur de B conservée, cellules importées conservées ; sans chemins connus, le local gagne toujours. Non vérifié : Supabase réel et captures d'écran (connexion impossible ici), `performCloudSave` lui-même n'a pas été exécuté dans un navigateur (seul le calcul de fusion a été rejoué).

## 17/11/2026 (Lot 1 — Sauvegarde cloud : fusion à trois voies, plus de saisie écrasée entre postes)

- Sauvegarde cloud : `src/lib/threeWayMerge.ts` (`threeWayMerge(base, local, remote)`, récursif sur les objets, tableaux et primitives = feuilles, local gagne, conflits listés par chemin) ; `saveCloudAppState` avec options relit chaque mois / segment sale SANS cache, fusionne (base = dernière valeur lue ou écrite, `savedSegmentCache` réutilisé), écrit le résultat fusionné (seulement si le cloud doit changer) et met à jour la base ; manifeste relu sans cache avant écriture, union des mois (jamais de retrait), `manifestCache` mis à jour ; retour `merged` (valeurs fusionnées par mois et segment) et `conflicts` ; sauvegarde complète d'amorçage inchangée. `fetchCloudYearMonths` ne prend pas comme base les mois sales localement. `DataContext.performCloudSave` réapplique les valeurs fusionnées (`applyCloudMonth` et setters, sans re-marquer dirty, jamais sur une saisie faite pendant la sauvegarde) et affiche la bannière « X cellule(s) modifiée(s) en même temps sur un autre poste : votre saisie a été conservée. » ; `dirtyMonthKeysRef` / `dirtySegmentsRef` et debounce 900 ms inchangés. tsc OK, build OK.
- Scénario manuel à jouer (deux onglets connectés au même site) : onglet A ouvre novembre ; onglet B saisit le CA midi du 3 ; onglet A saisit les couverts du 5 → après rechargement, les deux saisies sont présentes. Même chose avec un mois neuf créé par B : il reste visible dans le Récap annuel depuis A. Vérifié seulement sur un faux Supabase en mémoire (deux postes simulés, aucun test conservé) : saisies de A et B présentes, mois de B conservé dans le manifeste, conflit détecté (cellule modifiée des deux côtés : la saisie locale gagne). Non vérifié : Supabase réel et captures d'écran (connexion impossible ici).

## 17/11/2026 (Suivi quotidien : case « CA N-1 » reliée aux données)

- Suivi quotidien, « CA N-1 » : `DashboardTableHeader` n'affiche plus « 159 802 € » en dur ; `Dashboard.tsx` calcule `caN1Month` = col 21 du même mois calendaire de l'année N-1 (`computeMonthDashboard` + `getCaRealiseMonth`, `hasLimonade` du site, `null` sans jour réalisé) et charge N-1 par `loadYearFromCloud(year - 1)` ; props `caN1` et `caN1Period` (infobulle « CA réalisé de <mois> <année N-1> », la période est passée en plus de `caN1` pour construire le libellé) ; « CA N-1 : — » si null. Vérifié sur BURO CORM V25 : octobre 2025 = 132 535,05 € (127 008,44 € sans la limonade, d'où `hasLimonade`). Non vérifié : captures d'écran (connexion Supabase requise), Hippo à l'écran. tsc OK, build OK.

## 17/11/2026 (Planification budgétaire : limonade, sites Au Bureau)

- Planification limonade, plancher de TM N-1 : `limonadeTmFloors` (`planningTargets.ts`, modèle de `tmFloors` : plancher du mois et de l'année = plus haut du TM réalisé sur les jours avec CA et couverts > 0 et du TM budget sur les jours avec couverts budget > 0 ; mois partiel exclu) et `enforceLimonadeTmFloors` appliqué en sortie de `planLimonadeDays` (TM relevé mois par mois puis sur l'année, couverts réduits avec report d'arrondi, CA du mois conservé à quelques TM près) ; version restaurant et plan restaurant non touchés (test). Vérifié sur BURO CORM (V25 + V26, cible 2027) : TM limonade de chacun des 12 mois ≥ plancher 2026 du même mois (ex. janvier 9,76 €, avril 8,85 €), CA des mois conservés, janvier saisi à 1 000 € : TM 9,79 € au plancher et 103 couverts. tsc OK.
- Planification limonade, message de données manquantes : « Couverts limonade absents dans l'appli pour AAAA (N jours avec CA limonade sans couverts)… Réimportez le suivi de gestion AAAA (bouton Historique N-1 (V25) pour 2025) pour les récupérer. », affiché seulement si N > 0 et pour les sites limonade (mention V25 seulement pour 2025). Non vérifié : réimport du V25 dans l'appli et captures d'écran (connexion Supabase requise), Hippo à l'écran.

- Planification limonade, TM faussé par les jours sans couverts (correctif) : `LimonadeGroup` sépare le poids (`ca` / `days`, tous les échantillons, inchangé) du TM (`tmCa` / `tmCv`, seulement les jours avec CA et couverts limonade > 0) ; `tmOfSamples` (repli mois puis année) applique le même filtre ; avertissement « N jour(s) de AAAA avec CA limonade mais sans couverts… » sous le panneau de réglages (sites limonade). Vérifié sur BURO CORM avec 2025 sans couverts limonade (cas du constat, 365 jours) : janvier 5 660 € → 685 cvts à 8,26 € (avant correctif : 384 cvts à 14,72 €), TM de tous les mois entre 8,2 € et 8,5 €. Écart avec les ordres de grandeur attendus (janvier ≈ 9 €, 620–650 cvts ; août ≈ 8,55 €) : mes données donnent 8,26 € et 685 cvts, à contrôler sur les données réelles de l'application. Hippo inchangé. tsc OK, build OK.

- Historique sans limonade (bug) : `usePlanification` passe `useHasLimonade()` à `collectDailySamples` (et aux dépendances du `useMemo`) ; avant, `computeMonthDashboard` effaçait les colonnes limonade et `caLimo` / `cvLimo` valaient 0 dans tous les échantillons (vérifié : 0 sans le paramètre). La règle « jour sans réalisé → budget du même jour » s'applique donc aussi à la limonade. tsc OK.
- Objectifs limonade : `proposeAnnualLimonade` et `planMonthlyLimonade` (`planningTargets.ts`, logique de la VAE factorisée dans `planMonthlySeparate`, comportement VAE inchangé) ; `PlanSettings.targetAnnualLimonade` / `targetMonthlyLimonade` (défauts null et {}, remis à zéro au changement d'année cible) ; setter `setMonthLimonade`. tsc OK.
- Répartition au jour : `planLimonadeDays` (`planningEngine.ts`) : groupes jour de semaine × statut (férié → statut scolaire → tous statuts), poids = CA limonade moyen du groupe, TM = TM limonade du groupe (repli TM du mois puis de l'année), couverts = CA / TM arrondis avec report (total du mois à moins d'un demi-TM), jour fermé côté restaurant ou CA nul = 0 ; résultat dans `PlanDay.limonade?`. La limonade n'entre jamais dans `generatePlan` (plan restaurant identique avec et sans limonade, testé). tsc OK.
- Écran : champ « CA limonade annuel » (`PlanAnnualCaField`) à côté de « VAE annuel » ; tableau mensuel avec « CA limonade (modifiable) », « Cvts limo », « TM limo », « CA total prévu » et lignes Limonade / Total prévu au pied ; tableau jour avec « Cvts limo », « TM limo », « CA limo » en lecture seule ; tout conditionné à la limonade, Hippo identique. tsc OK.
- Écriture et exports : `buildBudgetWrites` écrit `-14` / `-15` (jamais `-2`, recalculé ; cellules vides en mode « écraser » pour un jour sans limonade) ; `PlanWriteModal` mentionne « + couverts et TM limonade » ; CSV et Excel : colonnes « Cvts limo » / « TM limo » / « CA limo » (portées par la ligne du midi, une valeur par jour) et « CA limonade » / « CA total prévu » au récap mensuel ; exports Hippo inchangés. 7 tests (`planningLimonade.test.ts`). tsc OK, build OK.
- Vérifié sur BURO CORM V25 (2025) + V26 (2026), cible 2027 : proposition 92 458 € ; novembre 6 180,71 € / 7 313,60 €, décembre 7 319,64 € / 5 925,50 € ; mars saisi à 8 000 € : somme des jours 7 999,94 €, les autres mois inchangés ; écriture du 5 mars (cols 14 = 36, 15 = 8,12 €, col 2 non écrite). Non vérifié : captures d'écran (connexion Supabase requise), Hippo à l'écran.

## 17/11/2026 (Limonade intégrée aux tableaux principaux + Reporting remappé)

- Blocs séparés supprimés : `<LimonadeSection>` retiré de toutes les pages, `LimonadeSection.tsx` et `limonadeRows.ts` supprimés (test des lignes retiré) ; `getLimonadeMonthStats` / `getLimonadeTm` conservés dans `edgRealtimeSources.ts`. tsc OK.
- Récap Annuel, onglet Budget : correctif tous sites, CVTS MOY du groupe COUVERT JOUR = (g(0) + g(1)) / g(10) (sans effet pour Hippo) ; avec limonade, colonne « CA HT LIMONADE » = g(2) entre SOIR et JOUR et groupe « LIMONADE » après COUVERT JOUR (NB CVTS g(14), CVTS MOY HT g(2) / g(14), VS Réalisé N-1 sur col 34 de N-1) ; colonnes marquées `limo`, retirées pour Hippo (même index) ; ligne TOTAL en sommes, TM = CA / couverts. tsc OK.
- Récap Annuel, onglet Réalisé : avec limonade, « CA HT Limonade » g(20) et « Ecart vs Budget Limonade » `sumDayEcart(mi, 20, 2)` après Soir ; groupe « COUVERTS LIMONADE » (NB 34, MOY 20 / 34, cumul annuel, écart couverts `sumDayEcart(mi, 34, 14)`, écart moy = TM réalisé − TM budget, VAR vs N-1 sur col 34) ; totaux à date (mois avec réalisé) ; tableaux CA / couverts découpés par groupe. tsc OK.
- Reporting remappé (correctif tous sites) : l'ancienne boucle sur les cellules brutes (index hérités de l'ancien Excel : 20 = limonade affichée en SOIR, 22, 24, 33–37, 43, 92–106) est supprimée ; source = `computeMonthDashboard` sommé sur les lignes jour (mensuel et semaines ISO). Mensuel : VAE 17, MIDI 18, SOIR 19, LIMONADE 20, MOIS 21, cumul ; couverts 25 / 27 / 29 avec moyennes 18 / 25, 19 / 27, (18 + 19) / 29 ; couverts limonade 34, 20 / 34, cumul. Hebdo CA : mêmes groupes (« SEMAINE RESTAURANT (SANS VAE) », « SEMAINE LIMONADE »). Hebdo RH : heures par catégorie 77–86 ou 135–139 selon le schéma du personnel, libellés tirés de `buildDynamicColumns`, total 76, coût 87, productivité = CA / heures, FP % = coût / CA, ratio annuel = cumul coût / cumul CA. Colonnes limonade masquées pour Hippo. tsc OK.
- Ligne « dont CA limonade » (sites Au Bureau) : sous « C.A. TOTAL HT » dans EDG mensuel, Budget EDG annuel, Réalisé année fiscale, VsBudget et VsN1 (budget = Σ col 2, réalisé = Σ col 20, N-1 = Σ col 20 de N-1 ; sous-ligne en retrait et plus légère, lecture seule, hors totaux EDG, totaux « à date » comme la ligne CA) ; Accueil : ligne « dont limonade : X € · N cvts · TM Y € » dans la carte CA (même période). tsc OK, build OK.
- Vérifié sur BURO CORM V26, octobre 2026 : budget limonade 5 828,50 € / 715 cvts / TM 8,15 € ; réalisé 8 751,42 € (écart +2 922,92 €), 1 073 cvts, TM 8,16 €, écart +358 cvts ; Reporting VAE 1 898,82, midi 71 523,81, soir 63 422,76, mois 145 596,81, cvts midi 2 964 (24,13 €), soir 2 523 (25,14 €), mois 5 487 (24,59 €). Non vérifié : captures d'écran, cumul annuel de couverts limonade (10 733, demande l'année complète importée), Hippo.

## 17/11/2026 (Au Bureau : validation d'import fluide, colonnes limonade Excel, fournisseurs, contrats)

- Validation d'import en une écriture : `applyHistoricalBudgetExcelImport` et `applyHistoricalV25ExcelImport` accumulent toutes les cellules (resets, jours, FG, contrats, démarques ; la dernière écriture gagne) dans un patch `Record<mois, Record<cellKey, string>>` appliqué par un seul `importBudgetPlan(year, patch)` (`mergeDashboardCellsData` conserve bien les `''`, test ajouté), puis `markMonthsAsLoaded` et `saveNow`. tsc OK.
- Lignes au-dessus de l'en-tête : `findHistoricalDataStartRow` (ligne dont la colonne A vaut « DATE », sinon 0) utilisé par les boucles jour V25 et V26 ; la date en A5 ne crée plus de ligne « 1er du mois » (vérifié sur BURO CORM V26 et V25). tsc OK.
- Colonnes limonade Réalisé Au Bureau : en Réalisé COMPLET et SAISIE, plus de colonnes 110–115 ; CA HT = col 20 + écart budget (col 144 = 20 − 2) ; couverts = 34 / 35 / 36 + écarts couverts (145 = 34 − 14) et TM (146 = 35 − 15), ajoutés en fin de `dashboardColumns` (calculés, ni saisis ni stockés, écarts seulement si le budget existe) ; `computeDashboardData` ne remplace plus 20/34 par le détail midi/soir quand `hasLimonade`. Hippo inchangé. Vérifié sur BURO CORM V26 (01/11/2026) : CA limonade 563,34 €, écart 248,34 €, 59 couverts, TM 9,55 €, cumul 59, écart couverts 24. tsc OK.
- Import PDF caisse : pour un site avec limonade, les colonnes 20, 34, 110–115 ne sont pas écrites (tous les parseurs caisse, dont l'ancien qui écrivait 0), statut « Limonade non importée depuis la caisse pour ce site (Excel ou saisie manuelle) ». Hippo inchangé. tsc OK.
- Fournisseurs Au Bureau : `migrateAuBureauPurchaseSections` (liquides/solides strictement identiques à ceux de Hippo → `AU_BUREAU_PURCHASE_SECTIONS`, segment `companySettings` marqué modifié ; rien si personnalisés ; frais généraux intacts), appliquée à la fusion des réglages cloud ; bouton « Rétablir les fournisseurs Au Bureau » (confirmation, puis « Enregistrer ») dans Paramètres entreprise, sites Au Bureau seulement. 7 tests. tsc OK.
- Contrats mensualisés : les imports V26 et V25 écrivent le nom et le montant en 106/107 (au lieu de 112/113, colonnes limonade midi) ; la remise à zéro du mois efface 106/107 et aussi 112/113 (anciennes valeurs). `caisseRecapPeriodeParser.ts` non touché. Concerne tous les sites. Un import V25 remet à zéro les contrats des mois importés (le V25 n'en importe aucun). tsc OK.
- Non vérifié : captures d'écran et temps de validation dans le navigateur (connexion Supabase requise) ; import d'un fichier Hippo.

## 17/11/2026 (Import Excel : lecture rapide + contrôle limonade V25)

- jszip : `jszip` `^3.10.1` déclaré dans `dependencies` (déjà présent en transitif via exceljs, même version, `package-lock.json` mis à jour à la main pour l'entrée racine) ; chargé uniquement par `await import('jszip')` (chunk séparé). Aucun parsing modifié. build OK.
- Filtrage des onglets : `importHelpers/excelSheetFilter.ts` (`keepOnlyImportSheets`, `isImportSheetName`, `BUDGET_SHEET_TOKENS`, `normalizeExcelSheetName`) retire du zip les onglets inutiles (workbook.xml, rels, feuilles, calcChain, definedNames, Content_Types) ; garde les onglets mensuels, `ANNUEL BUDGET` et `01`–`12` ; `findBudgetSheetName` utilise la même source (`isImportSheetName`). Repli sur le classeur complet avec message dans le statut si le filtrage échoue. 4 tests (classeur synthétique). tsc OK.
- Imports V26 et V25 : `loadImportWorkbook` (statuts « Préparation du fichier (N onglets utiles sur M)… » puis « Lecture des onglets… »), retour au navigateur entre chaque mois (`setTimeout 0`). Mesuré sur BURO CORM V26 (250 onglets → 25) : 2,5 s au total (filtre 0,5 s + chargement 2 s) contre 44,6 s, mêmes valeurs (oct. 2026 : CA limonade 8 751,42 €, 1 073 couverts, budget 715). V25 : 1,5 s. tsc OK.
- Contrôle limonade V25 : `components/ImportLimonadePreview.tsx` (`ImportLimonadeRow`, `ImportLimonadeTotals`) utilisé par les deux aperçus de `DashboardImportModal.tsx` : ligne « Limonade : cts · TM · CA · réalisé » sous chaque jour et total limonade (budget CA / couverts, réalisé CA / couverts) dans l'en-tête ; rien pour Hippo. Vérifié sur le V25 réel : 01/10/2025 = cts 20 · TM 8,50 € · CA 170,00 € (réalisé 237,83 €, 23 couverts). build OK.
- Non vérifié : captures d'écran, temps dans le navigateur (mesures faites en Node : pas de fenêtre « attendre / quitter » observée), import d'un fichier Hippo V26 (même chemin de code, filtrage seul modifié).

## 17/11/2026 (Au Bureau : corrections limonade + fournisseurs V25/V26)

- Écart couverts : `dashboardCalculations.ts` n'écrase plus la col 33 (reste `29 − 10`, couverts restaurant) ; cols 120/121/122 inchangées. Test ajouté. tsc OK.
- Import V25 limonade : constantes `V25_LIMO_CVTS_COL` 16, `V25_LIMO_TM_COL` 17, `V25_CVTS_LIMO_COL` 52 ; `couvertsLimo` / `tmLimo` / `realiseCouvertsLimo` dans `HistoricalV25RowValues` ; preview avec `caLimo = couvertsLimo × tmLimo`, ligne vide sautée seulement si limonade absente aussi ; application : `-14` / `-15` / `-34` écrits avec limonade, `''` sinon. Hippo inchangé. Vérifié sur le fichier réel BURO CORM V25 (oct. 2025) : CA limonade 5 527 €, 714 couverts. tsc OK.
- Fournisseurs par site : `AU_BUREAU_PURCHASE_SECTIONS` et `getDefaultCompanySettings(brand)` (`companySettingsDefaults.ts`, utilisé par `DataContext` et la création de site quand aucun réglage n'est enregistré ; réglages existants jamais écrasés) ; `buildSupplierColumnMapFromSettings` (`historicalBudgetImport.ts`, en-têtes ligne 8, alias EPISAVEUR / UNILEVER / BAR SOLUTION) utilisé par les imports V26 et V25 pour un site avec limonade (Hippo : code actuel) ; fournisseur non reconnu signalé dans le statut d'import. Vérifié sur BURO CORM : V26 oct. 2026 = 32,8 k€ d'achats reconnus (10,1 k€ avec l'ancien code), C10 / Auribault / Sysco / SDV / Tête de chou non nuls, CA limonade 8 751 € et 1 073 couverts ; V25 oct. 2025 : Sysco séparé de Pomona. 4 tests. tsc OK.
- Libellés fournisseurs : `getPurchaseLabelOverrides` (`parametres/purchaseLabels.ts`) donne les libellés / groupes des cols 45–57 d'après `companySettings.purchaseSections`, seulement quand ils diffèrent des réglages Hippo par défaut (en-têtes Hippo inchangés) ; utilisé par `Dashboard.tsx` (renommage local prioritaire) et `RecapAnnuel.tsx`. tsc OK, build OK.
- Non vérifié : captures d'écran réelles (preview d'import, Suivi quotidien, Coût matière, Hippo Thillois), connexion Supabase requise. Un site Au Bureau déjà créé garde ses réglages cloud actuels (fournisseurs Hippo) : ajouter les fournisseurs dans Paramètres Entreprise, sinon l'import les signale comme non reconnus.

## 17/11/2026 (Limonade : budget + réalisé, sites Au Bureau uniquement)

- Limonade, règle d'activation : `siteHasLimonade(siteId)` dans `@/lib/sites` (`getSiteBrand === 'au_bureau'`), seule source de vérité ; hook `useHasLimonade()` (`@/lib/useHasLimonade`) pour les composants. Aucun site Hippo modifié. tsc OK.
- Limonade, calculs : `computeDashboardData(..., hasLimonade = false)` et `computeMonthDashboard(..., hasLimonade = false)` ; le vidage des colonnes limonade [2, 14, 15, 16, 20, 34, 35, 36, 110–115] n'a lieu que si `!hasLimonade`. Tous les appelants passent le site actif (Dashboard, Home, `useRecapAnnuelData`, EDG, Suivi V2 y compris N-1, Analyse des écarts). Formules inchangées. tsc OK.
- Limonade, Suivi quotidien : le filtre des colonnes limonade du Dashboard ne s'applique que sans limonade (Prévisions et Réalisé, SAISIE et COMPLET ; colonnes 14/15 déjà saisissables) ; colonne Limo de `SuiviV2TabCA` visible seulement avec limonade. tsc OK.
- Limonade, import budget Excel : `detectLimonadeBudgetColumns` (en-tête de groupe `LIMONADE`, sous-colonnes `NB CVTS` / `CVTS MOY HT`, repli colonnes 26/27), `couvertsLimo` / `tmLimo` / `caLimo` dans `HistoricalBudgetPreview` ; à la validation, `-14` / `-15` écrits pour un site avec limonade, `''` pour Hippo (`-2` reste vide, recalculé) ; aperçu avec ligne Limonade (couverts / TM / CA) seulement avec limonade. Le réalisé limonade (cols 20 / 34) n'est plus effacé pour Au Bureau. tsc OK.
- Limonade, section dans le suivi (composant `features/edg/LimonadeSection.tsx`, lignes `limonadeRows.ts`, sommes `getLimonadeMonthStats` dans `edgRealtimeSources.ts` ; rien pour Hippo ; totaux « à date » = mois clos) : pages modifiées = Récap Annuel (`RecapAnnuel.tsx`, `useRecapAnnuelData.ts`), EDG Mensuel, Budget EDG annuel, Réalisé EDG année fiscale, VsBudget, VsN1 (référence N-1), Reporting (onglet mensuel), Analyse des écarts (bloc Limonade masqué sans limonade, couverts et TM budget/réel), récap quotidien email (écart limonade vs budget), Accueil (section du mois). « Synthèse CA » (navigation caisse) n'affiche ni CA ni couverts : non modifiée. TM restaurant inchangés (sans limonade). 5 tests (`limonade.test.ts`). tsc OK, build OK.
- Limonade, non vérifié : captures d'écran réelles (Suivi quotidien Au Bureau / Hippo Thillois, Récap Annuel) non faites, connexion Supabase requise ; import budget non testé sur un vrai classeur Au Bureau (détection par en-têtes à confirmer sur `JANV 26`). 3 tests `shiftCalculations.test.ts` échouent (avant ce chantier, hors périmètre).

## 13/11/2026 (Planning shifts, étape 1/3)

- Planning shifts (étape 1/3) : page super_admin Thillois (`#/planning-shifts`, `features/shiftPlanning/`, aucun lien de menu, `canAccessShiftPlanning`), paramètres, rôles, saisie shifts, KPI productivité/MS, alertes légales, table `suivi_gestion_shift_planning` (`supabase/SHIFT_PLANNING_SETUP.sql`, SQL à exécuter ; service `supabaseShiftPlanning.ts`, hors DataContext). tsc OK.
- Planning shifts : tuile accueil super_admin Thillois, pastilles férié/vacances/événements, rôles proposés depuis Config Salaires. tsc OK.
- Planning shifts (étape 2/3) : créneaux, horaires services, périodes de paie lissées, e-learning apprentis, moteur de génération (priorités légal > minimums > productivité > contrat > repos > équilibre), mode bloquer actif. tsc OK.
- Planning shifts (étape 2 bis) : taux horaire calculé comme Config Salaires (MS % affichée), modèles de shifts (arrivée / fermeture max), moteur semaine (repos consécutifs décidés en premier, affectation par contrainte, contrôle légal final). tsc OK.
- Planning shifts (étape 2 ter) : contrat obligatoire (compteur période = 0), productivité en objectif, maximum des garde-fous dépassable pour le contrat, garde-fous clarifiés avec aperçu semaine, état d'enregistrement des paramètres. tsc OK.
- Planning shifts : contrat prioritaire sur les minimums de personnel (un collaborateur n'est pas affecté au-delà de son objectif d'heures ; les minimums manquants sont repris en premier avec les heures de contrat, sinon signalés). tsc OK.
- Planning shifts : effectif = ⌈couverts service ÷ couverts/personne⌉ par rôle, encadrant compté en salle, heures de référence midi/soir, remplissage uniquement par modèles ordonnés, garde-fous min/max supprimés. tsc OK.
- Planning shifts : bouton RAZ (supprime tous les shifts de la semaine affichée, avec confirmation). tsc OK.
- Planning shifts : horaires déduits des heures d'ouverture (ouverture salle et cuisine, arrivée 11h45, fin midi +30, fermeture +60, relève week-end), effectif = couverts ÷ ratio par équipe, contrats obligatoires avec récapitulatif du surplus, paramètres simplifiés. tsc OK.

## 01/11/2026 (fix création de site : CHECK legacy sur site_id)

- `supabase/SITES_FIX_CONSTRAINT.sql` : remplace `suivi_gestion_app_state_site_id_check` et `suivi_gestion_user_site_access_site_id_check` (liste figée des 2 sites, constatées en prod, bloquaient la création de site) par des FK vers `suivi_gestion_sites(site_id)`. À exécuter après `SITES_SETUP.sql` ; vérifié en lecture : tous les `site_id` existants (dont `au-bureau`) sont dans `suivi_gestion_sites`. Script exécuté en base le 01/11/2026 (contraintes vérifiées). Aucun changement de code.

## 01/11/2026 (Création de site dynamique, super admin)

- Sites : `SiteId` devient `string` ; registre `@/lib/sites` (`getSiteIds`, `getSiteLabel`, `getSiteBrand` avec repli explicite sur `hippo`) alimenté par la table `suivi_gestion_sites` (`supabase/SITES_SETUP.sql`, à exécuter une fois ; seed des 2 sites existants ; sans la table, repli sur les 2 sites historiques) chargée par `AuthGate` avant le profil. Page `/sites` (`features/sites/`, bouton « Sites » de l'Accueil, `canCreateSites` = super_admin actif) : nom → identifiant kebab-case unique (vérifié en base) + enseigne, insertion via `/api/suiviAccount` (`action: 'create-site'`, super_admin vérifié côté API ; `sanitizeSiteIds` lit désormais la table), bootstrap des valeurs par défaut pour ce seul `site_id` (`bootstrapSiteState`, refuse tout identifiant vide ou invalide, jamais `DEFAULT_SITE_ID`), puis attribution via `SiteAccessCheckboxList`. 9 tests dont non-régression (aucune lecture/écriture de `hippo_thillois`/`hippo_cormontreuil`), 278 tests, tsc OK, build OK. Rendu de la page non vérifié visuellement (connexion Supabase requise).

## 31/10/2026 (Multi-site : bandeau restaurant de l'Accueil + fix chevauchement bouton Utilisateurs)

- `@/lib/siteBrandTheme` : champs `heroGradient`/`heroBottomOverlay` ajoutés (grand bandeau du nom du restaurant en haut de l'Accueil, `au_bureau` = dégradé marine historique inchangé, `hippo` = dégradé rouge sombre). `Home.tsx` : le bandeau (`home-banner`) et son overlay bas ne sont plus en dégradé bleu nuit codé en dur, ils suivent désormais l'enseigne.
- Fix chevauchement visuel : le bouton flottant « Utilisateurs » de la sidebar était en `position: fixed` calé sur le viewport (`bottom-5 left-2`), indépendant du flux de la barre latérale — sur certaines hauteurs d'écran il se superposait aux derniers éléments du groupe « Outils » (Ecritures comptables, Paramètre EDG). Déplacé dans le flux flex de la `<aside>`, juste après la `<nav>` scrollable (`shrink-0`, plus de `fixed`/`z-50`) : il reste toujours visible sous la liste sans jamais la recouvrir, quelle que soit la hauteur d'écran. `pb-20` (retenue d'espace devenue inutile) retiré de la `<nav>`. tsc OK, 269 tests.

## 31/10/2026 (Multi-site : nuance de couleur par enseigne — extension à la page Tableau de bord)

- `@/lib/siteBrandTheme` (`SiteBrandTheme`) : 4 champs ajoutés pour la page Dashboard — `sidebarGradientWide`/`panelGradientHover` (variante 135° de `sidebarGradient`/`panelGradient`, valeurs `au_bureau` reprises à l'identique des dégradés historiques de `Dashboard.tsx`), `sidebarActiveAccent`/`sidebarActiveAccentShadow` (pastille du mois sélectionné dans la sidebar du Dashboard, `au_bureau` = bleu `#3b82f6` historique inchangé, `hippo` = rouge cohérent avec le reste de la nuance).
- `Dashboard.tsx` : les constantes locales `sidebarTheme`/`sidebarThemeWide`/`weatherTheme`/`weatherThemeHover`/`actionTileStyle` (bordure) ne sont plus des couleurs cyan/teal codées en dur mais lues via `useSiteBrandTheme()`. `DashboardHeader.tsx` (en-tête « Saisie journalière », boutons date/import/export) et `DashboardSidebar.tsx` (sidebar des mois) reçoivent désormais `headerBorderColor`/`buttonBorderColor`/`activeAccent`/`activeAccentShadow` en props au lieu de couleurs cyan en dur. Le bouton RAZ (rouge, alerte) et les couleurs internes des tableaux (`tint`, groupes de colonnes) ne sont pas concernés — hors périmètre « nuance par enseigne ». tsc OK, 269 tests.

## 31/10/2026 (fix CRITIQUE Multi-site : préfixe de clé cloud erroné, Hippo Thillois apparaissait vide)

- **Bug** : la fondation multi-site (`3232b4a`) a changé `segmentedPrefix` dans `src/services/supabaseAppState.ts` de la clé historiquement utilisée en production vers `'global_state_v1:segments_v2'`. Or les vraies données de production (vérifiées en base : table `suivi_gestion_app_state`, projet Supabase "Application commande Test") sont toutes stockées sous le préfixe `segments_v2:...` **sans** préfixe d'app/site supplémentaire — l'isolement entre sites est déjà assuré par la colonne `site_id` de la clé primaire `(site_id, key)`, pas par le contenu de la clé. Résultat : depuis le déploiement multi-site, l'appli ne retrouvait plus le manifest ni aucune donnée de Hippo Thillois (cherchée sous le mauvais préfixe), les traitait comme un site neuf, et recréait un état vide par-dessus (6 segments vides créés aujourd'hui par le bootstrap côté Cormontreuil et Thillois). **Aucune donnée mensuelle réelle n'a été perdue ni écrasée** (vérifié : aucune clé `allData` n'existait sous le mauvais préfixe) — seuls des segments de config vides (companySettings/config2025/customEvents/edgChargesConfig/payrollCosts/manifest) avaient été créés par erreur.
- Fix : `segmentedPrefix = 'segments_v2'` (retour au préfixe réel de production, commentaire explicite ajouté pour ne pas reproduire l'erreur). Nettoyage base : les 6 lignes parasites `global_state_v1:segments_v2:*` de `hippo_thillois` supprimées (doublons vides, les vraies données existent déjà sous `segments_v2:*`) ; celles de `hippo_cormontreuil` (site réellement neuf, aucun conflit) renommées pour retirer le mauvais préfixe et conserver ce qui y avait déjà été configuré. 42 lignes `hippo_thillois` (36 mois de données réelles 2025-2027 + segments communs), 6 lignes `hippo_cormontreuil` (site vide, légitime). tsc OK, 269 tests.
- À surveiller par le développeur après déploiement : recharger l'Accueil sur Hippo Thillois et confirmer que les vrais chiffres (CA, couverts, etc.) réapparaissent sur une date où des données ont été saisies (le 01/05/2026 affiché dans le signalement n'a probablement jamais eu de saisie, donc restera à 0 même après le fix — c'est normal, vérifier sur une date récente à la place).

## 31/10/2026 (Multi-site : nuance de couleur par enseigne — extension aux cartes de l'accueil)

- `@/lib/siteBrandTheme` (`SiteBrandTheme`) étendu avec les champs manquants pour le reste du tableau de bord : `cardGradient`/`cardBorder`/`cardBorderHover`/`cardShadowHover`/`cardGlow`/`cardLabelText` (cartes KPI + carte S/C), `panelGradient`/`panelBorder`/`panelBorderSoft`/`panelBorderFaint`/`panelTitleText`/`panelSubtleText` (tuiles météo/date + modales « Sélection de période » et « Prévision semaine »), `dateTileGradient`/`dateTileOverlay`/`dateTileAccent`/`dateTilePin` (tuile date), `pillBgDark` (pastilles sombres), `chartCardBorder`/`chartIconColor` (cartes graphiques), `kpiGradient1..4Negative` (dégradés des icônes des 4 cartes KPI). Valeurs `au_bureau` = couleurs cyan/teal historiques exactes (zéro changement visuel), `hippo` = palette rouge/marron cohérente avec le reste de la nuance.
- `Home.tsx` : `SummaryCard` (prop `accentClass` → `accentGradient: [string,string]`), ses 4 appels (CA, CA veille, TM, Budget), le bouton flottant « Utilisateurs », la tuile météo, la tuile date, la carte S/C (coût salarial), les deux `home-chart-card`, la modale « Sélection de période » et la modale « Prévision semaine » passent tous par ces nouveaux champs (styles inline, les classes Tailwind `cyan-`/`teal-` interpolées dynamiquement ne sont pas compilées par le JIT). Volontairement non touchés : éléments ambrés (pas une « tendance bleue ») et couleurs internes des séries Recharts (`stroke`/`stopColor`). Plus aucune occurrence de `cyan-`/`teal-` dans `Home.tsx`. tsc OK (erreurs restantes = `exceljs` préexistantes, non liées), 269 tests.

## 31/10/2026 (Multi-site : nuance de couleur par enseigne)

- `@/lib/sites` : nouveau `SiteBrand` ('hippo' | 'au_bureau') et `SITE_BRANDS` (les deux sites actuels sont 'hippo'). `@/lib/siteBrandTheme` (nouveau) : une palette de couleurs par enseigne, pas par site individuel — `au_bureau` reprend exactement les valeurs cyan/teal historiques (zéro changement visuel tant qu'aucun site de cette enseigne n'existe), `hippo` reprend la palette rouge déjà utilisée sur l'écran de connexion (`#4b1f14`/`#7a2f18`/`#b6461d`/`#f2a51a`). `useSiteBrandTheme()` lit le site actif via `useAuthSession()`.
- Appliqué à la sidebar (`Home.tsx` : `NavGroup`, `NavItem`, en-tête, boutons déconnexion/fermeture), au sélecteur de site (`SiteSwitcher.tsx`, pastille de couleur + fond teinté) et aux cases à cocher de sites dans la gestion des utilisateurs (`SiteAccessCheckboxList.tsx`, pastille par enseigne). Le reste du tableau de bord (cartes de synthèse, météo, graphiques) garde son thème cyan/teal actuel — hors périmètre de cette demande.
- **Écran de connexion non touché** : il est déjà dans les tons chauds (donc déjà "Hippo"), mais avant authentification on ne sait pas quel utilisateur va se connecter, donc pas d'enseigne fiable à afficher. À revoir quand une deuxième enseigne existera réellement (il faudra une autre source que le site actif pour choisir la couleur avant connexion — ex. sous-domaine, ou dernier site vu sur cet appareil). tsc OK, 269 tests.

## 31/10/2026 (Multi-site : vérification d'isolation Hippo Cormontreuil)

- Vérification côté base (SQL direct, sans passer par l'UI — hors de ma portée ici, voir note ci-dessous) : écriture d'une clé test sous `site_id='hippo_cormontreuil'` dans `suivi_gestion_app_state`, confirmée invisible en filtrant sur `hippo_thillois` (0 ligne), puis nettoyée (retour à 42 lignes, toutes `hippo_thillois`). Policies RLS relues : SELECT/INSERT/UPDATE sur `suivi_gestion_app_state` exigent `access_scope='all'` ou une ligne `(user_id, site_id)` correspondante dans `suivi_gestion_user_site_access` ; cette dernière n'autorise la lecture que de ses propres lignes. CHECK constraints des deux tables incluent bien `hippo_thillois` et `hippo_cormontreuil`.
- **Reste à faire par le développeur** (vérification visuelle, cf. règle du projet) : créer un compte réel rattaché à `hippo_cormontreuil` via la page Utilisateurs, se connecter, confirmer que le sélecteur de site apparaît, et que les premiers écrans (accueil, dashboard, paramètres entreprise) démarrent bien à vide plutôt que d'afficher les données de Thillois.

## 31/10/2026 (Multi-site : nettoyage du nom "Buro Monte" codé en dur)

- Les 6 derniers endroits où le nom du restaurant était codé en dur ("Buro Monte") lisent désormais `companySettings.companyName` (par site) : `DashboardTableHeader.tsx` (nouvelle prop `companyLabel`, fournie par `Dashboard.tsx`), `EdgAnnuelTabs.tsx`, `RecapAnnuel.tsx` (×2), `ConfigSalaires.tsx`, `VisuelVacances.tsx`. Plus aucun composant n'affiche un nom de site fixe. 269 tests, tsc OK.
- Reste à faire : test d'isolation réel avec Hippo Cormontreuil (créer le compte, vérifier qu'aucune donnée de Thillois n'apparaît).

## 31/10/2026 (Multi-site : attribution de site aux utilisateurs)

- `api/suiviAccount.ts` : les comptes de rôle `user` sont désormais rattachés à un ou plusieurs sites (table `suivi_gestion_user_site_access`, remplacement complet à chaque écriture via `replaceSiteIds` — delete puis insert, pas de demi-mesure). `GET` renvoie `site_ids` par utilisateur ; `POST` exige `siteIds` (au moins un) pour un compte `user`, ignoré pour `super_admin`/`global_admin` (déjà tous sites par rôle) ; nouvelle action `PATCH { action: 'set-sites', siteIds }`. Liste des sites dupliquée dans ce fichier serverless (commentaire renvoyant à `@/lib/sites` et au CHECK SQL, pas de build partagé avec `src/`).
- `UserManagementPage.tsx` : formulaire de création avec cases à cocher des sites (si rôle `user`), colonne « Sites » dans le tableau (cases à cocher par utilisateur, « Tous les sites » affiché pour les comptes admin via `hasAllSiteAccess`). Composant partagé `SiteAccessCheckboxList` extrait pour éviter la duplication entre le formulaire et le tableau (fichier repassé sous le seuil de 500 lignes après extraction). 269 tests, tsc OK.
- Reste à faire : nettoyage des libellés codés en dur ("Buro Monte"/Thillois), test d'isolation réel avec Hippo Cormontreuil.

## 31/10/2026 (Multi-site : sélecteur de site)

- `SiteSwitcher` (`src/components/SiteSwitcher.tsx`) : masqué si le compte n'a accès qu'à un seul site, sinon liste déroulante des sites autorisés (`accessProfile.siteIds`), affiché dans la barre latérale de `Home.tsx` près du bouton de déconnexion. Changer de site persiste le choix puis **recharge la page** (`AuthGate.handleChangeSite`) plutôt que de basculer l'état React à chaud : le cache local et les abonnements cloud de `DataContext` supposent un site stable pendant toute la vie du composant. 269 tests, tsc OK.
- Reste à faire : attribution de site dans la gestion des utilisateurs, nettoyage des libellés codés en dur ("Buro Monte"/Thillois), test d'isolation réel avec Hippo Cormontreuil.

## 31/10/2026 (Multi-site : fondations)

- Multi-site (modèle repris de Gestion Commandes Doquet) : table `suivi_gestion_app_state` dotée d'un `site_id` (clé composite `site_id,key`, RLS restreinte aux utilisateurs authentifiés et scopée par site — l'accès `anon` ouvert précédent est supprimé), nouvelle table `suivi_gestion_user_site_access` (sites autorisés par utilisateur), rôles existants conservés (`super_admin`/`global_admin` = accès à tous les sites, `user` = sites explicitement attribués). Sites déclarés dans `@/lib/sites` (`hippo_thillois`, `hippo_cormontreuil`). `supabaseAppState.ts` : toutes les fonctions cloud prennent désormais `siteId` en premier paramètre (plus de site fixé par variable d'env au build). `AuthGate` expose `accessProfile`/`activeSiteId`/`setActiveSiteId` (site actif mémorisé par utilisateur en local, changement de site = à faire recharger la page par l'appelant). `DataContext` branché sur `activeSiteId` : tous les appels cloud et les clés de cache local (localStorage) sont désormais suffixés par site, pour qu'un même navigateur ne mélange jamais les données de deux sites (y compris `companySettings`, donc le nom d'entreprise/ville/etc. est bien par site). Migration appliquée en prod : les données existantes sont rattachées à `hippo_thillois`. 269 tests, tsc OK.

## 01/11/2026 (fix Récap annuel : N-1 propre au restaurant)

- `RecapAnnuel.tsx` : « CA N-1 » de l'en-tête et colonnes « VAR VS N-1 » (CA, couverts, TM, ratios) utilisaient des tableaux codés en dur (CA et couverts de Hippopotamus Thillois 2025), identiques quels que soient le restaurant et l'année. Ils sont désormais calculés depuis les données réalisées de l'année `selectedYear - 1` du restaurant actif (CA col 21, couverts col 29 du total mois, via `useRecapAnnuelData(dataN1)`). Mois N-1 absent ou non importé : N-1 à 0, variation non calculée. tsc OK.

## 13/10/2026 (Planification : croissances par-dessus le CA cible)

- Planification : avec un CA annuel/mensuel cible, le plan est d'abord calé sur la cible sans croissance (`withoutGrowth`), puis la croissance couverts (%) et la hausse de TM (€) s'ajoutent (`applyGrowth`) : CA du mois = cible × (1 + croissance), TM + hausse à couverts constants ; les totaux du bas suivent. Tableau mensuel : « CA cible avant croissance (modifiable) » + « CA restaurant prévu » (le message « sans effet sur les mois pilotés » est caduc). Planchers de TM inchangés. 269 tests, tsc OK.

## 13/10/2026 (Planification : hausse de TM en euros)

- Planification : « Croissance TM (%) » remplacée par « Hausse TM (€) » (`tmIncreaseEur`, `tmIncreaseEurByMonth`, jamais négative) : TM proposé = max(TM historique, TM N-1 du groupe) + hausse ; les planchers mensuel et annuel reçoivent la même hausse pour ne pas l'absorber. Message sous la croissance couverts quand un CA cible est actif (le CA fixe alors les couverts, la croissance couverts n'a plus d'effet sur ces mois). 268 tests, tsc OK.

## 13/10/2026 (Planification : VAE annuel à part du TM)

- Planification : champ « VAE annuel » (`targetAnnualVAE`, `targetMonthlyVAE`) construit comme le CA annuel (proposition = moyenne des VAE réalisés, `proposeAnnualVAE`) ; VAE mensuel = saisie, sinon VAE annuel × poids historique du mois, sinon VAE historique moyen (`planMonthlyVae`). Tableau mensuel : colonnes « TM restaurant » (jamais de VAE) et « VAE (modifiable) » / « TM avec VAE », pied en trois lignes (Restaurant, VAE, Total avec VAE). Le VAE n'influence ni le plan restaurant ni le plancher de TM, et n'est pas écrit dans les Prévisions (pas de colonne budget VAE). 267 tests, tsc OK.

## 12/10/2026 (Récap annuel : TM de la ligne TOTAL sans VAE ni limonade)

- `RecapAnnuel.tsx`, tableaux Budget et Réalisé : le TM du jour de la ligne TOTAL = (CA midi + CA soir) / couverts restaurant (il divisait le CA total, VAE et limonade compris, par les seuls couverts restaurant). Les CA totaux restent inchangés. Mêmes divisions `CA total / couverts` encore présentes dans les lignes mensuelles de synthèse et dans les totaux « résultats » / « synthèse » (non modifiées). tsc OK.

## 12/10/2026 (Planification : plancher de TM)

- Planification : plancher aussi sur les agrégats (`enforceTmFloors`) : TM mensuel puis annuel ≥ le plus haut du TM réalisé et du TM budgété de N-1 (jours réalisés, mois complets ; CA midi + soir, VAE et limonade exclus), en baissant les couverts à CA constant. Plancher par groupe : le TM proposé ne descend jamais sous le TM de N-1 du groupe (jour × statut × service, × ratio férié ; `latestYearTm`), quels que soient l'objectif de CA ou la croissance TM ; un objectif plus bas fait baisser les couverts. Saisir le CA d'un jour redéduit les couverts (TM conservé) ; la saisie directe du TM reste libre. 264 tests, tsc OK.

## 12/10/2026 (Planification : fériés, moyenne simple, pilotage par CA)

- Planification : `@/lib/publicHolidays` (fériés français, Pâques) ; statut `'ferie'` prioritaire sur les vacances, jour férié = proposition du jour normal × `holidayRatio` (source `'ferie'`, fériés exclus du groupe « tous statuts ») ; slider « Poids » et `recentWeightPct` supprimés (années à parts égales, médiane si < 5 échantillons ou outlier) ; `targetAnnualCA` / `targetMonthlyCA` : CA annuel (proposition `proposeAnnualCA` modifiable) → mois (`monthlyWeights`) → jours (`dailyWeights`), TM historique inchangé, seuls les couverts bougent (calculs purs dans `planningTargets.ts`) ; CA mensuel éditable dans `PlanMonthTable`, badge/nom du férié dans `PlanDayTable`. Un CA mensuel saisi pilote son mois même sans CA annuel. Mois partiel en cours exclu des poids. 258 tests, tsc OK, build OK (rendu vérifié sur composants réels via page de test temporaire : la page `/planification` exige une connexion Supabase).

## 05/10/2026 (Masse Salariale : lignes sans heures, cause « Absences », libellé « Réductions de charges »)

- Import PDF salaires : les lignes d'un salarié identifié (matricule + nom) sans heures ni forfait jour, au coût global non nul (absent tout le mois, charges seules), sont stockées dans `payrollLines` avec `heures: 0` et `costOnly: true` (`extractCostOnlyCandidateLines` ; coût = valeur présente deux fois, sinon avant-dernière valeur : format réel non vérifié faute de PDF dans le dépôt). Jamais dans `categories`, les taux horaires, les lignes d'aperçu ni les ETP ; l'aperçu affiche seulement « n ligne(s) sans heures (charges seules) lue(s) : noms ». Les mois déjà importés sont à réimporter pour en bénéficier.
- Analyse des écarts : 4e cause « Absences (charges sans heures) » (non forfait jour, heures nulles des deux côtés, coûtN − coûtN-1), qui sort ces personnes de « Taux horaire / rémunération » ; résiduel inchangé.
- Détail Coût : ligne « Réductions de charges » (infobulle sans mention de la loi Fillon), formule inchangée (coût global − brut − charges), clé `otherAdjustments`, hors bloc des causes. 245 tests, tsc OK.

## 04/10/2026 (Suivi Quotidien V2, onglet CA : séparations de semaine, fériés et vacances)

- Onglet CA : première ligne jour de chaque semaine avec `border-t-4 border-t-teal-500` sur toutes les cellules ; lignes « Total Semaine » en `bg-teal-50` + `border-b-2 border-b-teal-400` (constantes locales à `SuiviV2TabCA.tsx`, `TD_WEEK` partagé inchangé) ; séparation `border-l-2 border-l-slate-300` avant le groupe Couverts (en-têtes, jours, totaux semaine et mois) et en tête du groupe CA. Cellule « Jour » colorée comme `DashboardTableBody` : férié `bg-red-100 text-red-800`, vacances scolaires `bg-blue-200 text-blue-900` (le fond ambre des jours non saisis reste sur les cellules de données, la cellule « Jour » garde le code férié/vacances). `SuiviQuotidienV2.tsx` calcule `publicHolidays` (Pâques, mêmes règles que `Dashboard.tsx`) et `schoolHolidays` (`getSchoolHolidayCalendar(companySettings.schoolZone)`) et les transmet à `TabCA` → `buildMonthRows`. tsc OK, build OK (rendu non vérifié visuellement : connexion Supabase requise).

## 04/10/2026 (Suivi Quotidien V2, onglet CA : décimales au repos sur les cellules saisies)

- `EditCell` (`SuiviV2Shared.tsx`) : prop optionnelle `decimals` (défaut `false`) qui affiche la valeur hors édition avec `formatEuroDecimal` au lieu de `fmtNum` ; saisie brute inchangée. Activée sur les cellules CA Midi/Soir/Limo/VAE de `SuiviV2TabCA.tsx` (pas sur les couverts). tsc OK, build OK (rendu non vérifié visuellement : connexion Supabase requise).

## 04/10/2026 (Suivi Quotidien V2, onglet CA : centimes et alternance par semaine)

- Onglet CA du Suivi Quotidien V2 : `formatEuroDecimal(v, digits = 2)` ajouté à `@/lib/formatters` (`formatEuro` inchangé) et utilisé pour tous les montants CA et moyennes TM (jours, totaux semaine, total mois) ; couverts (`fmtNum`) inchangés. Lignes jour : fond `bg-teal-50/40` une semaine sur deux (`weekIndex % 2 === 1`, ambre des jours non saisis prioritaire), bordure haute `border-t-2 border-t-teal-300` sur la cellule « Jour » de la première ligne de chaque nouvelle semaine. tsc OK, build OK (rendu non vérifié visuellement : connexion Supabase requise).

## 04/10/2026 (Masse Salariale : bloc causes d'écart sans barres)

- `PayrollVarianceCauses` : barres de la cascade supprimées (départ, arrivée, causes, lignes non détaillées), ainsi que l'échelle (`payrollVarianceCascade.ts` et son test) et la note « Les barres démarrent à … € ». Reste : titre, synthèse, ligne `{mois} {année-1}`, une ligne par cause (▲/▼, libellé, sous-titre, montant coloré, chevron, rétractable), alerte des lignes non détaillées, ligne `{mois} {année}`, séparées par un trait fin. Les mentions « cascade / barres flottantes » de l'entrée du 04/10 ci-dessous sont caduques. `payrollVarianceAnalysis.ts` inchangé. tsc OK.

## 04/10/2026 (Masse Salariale : causes d'écart rétractables)

- `PayrollVarianceCauses` : chaque cause avec personnes est un `<button aria-expanded>` (chevron pivotant, focus visible, `stopPropagation`) qui déplie la liste des personnes ; tout est replié par défaut, bouton « Tout déplier / Tout replier » à droite du titre ; état local (`useState`), remis à zéro au changement de mois (`key`) ou d'onglet. Résiduel « Lignes du PDF non détaillées » : ni chevron ni liste. Synthèse, départ, arrivée et note d'échelle toujours visibles. tsc OK.

## 04/10/2026 (Masse Salariale : analyse des écarts refondue, cascade lisible)

- Masse Salariale, détail d'un mois (onglet Coût) : `analyzePayrollVariance` passe à 3 causes + résiduel, chaque personne dans une seule : (1) Entrées / sorties, montant net avec tag par personne (Arrivée, Départ, STC {année} ; sortants de N en plus, de N-1 en moins) ; (2) Heures travaillées `(hN − hN-1) × tauxN-1` (heures nulles d'un seul côté : tout l'écart ici) ; (3) Taux horaire / rémunération `(tauxN − tauxN-1) × hN`, forfaits jour (flag `forfaitJour` ou pas d'heures) : tout l'écart de coût. Le résiduel (écart des totaux PDF − causes, affiché si ≥ 1 €) est une alerte « lignes du PDF non détaillées », pas une cause ; somme exacte au centime. Bloc `PayrollVarianceCauses` : titre « Comment on passe de X à Y », phrase de synthèse + principales causes, cascade (départ N-1, barres flottantes `buildPayrollCascade` à échelle démarrant au cumul minimum − 5 % arrondi à 500 €, arrivée N), personnes toujours visibles (`PayrollCausePeople`, une phrase par personne). Tableau de gauche : « Autres ajustements (Supp. coût) » avec infobulle, jamais une cause. Sources des lignes, décalage M/M+1 et repli inchangés. Les lignes forfait jour sont bien stockées dans `payrollLines` (test sur le format réel d'une ligne) ; l'égalité avec le Total général de septembre 2026 (45 521,82 €) n'a pas pu être vérifiée faute du PDF dans le dépôt : le résiduel la signalera. 243 tests, tsc OK.

## 03/10/2026 (import PDF salaires : stockage de toutes les lignes, sortants inclus)

- Import PDF salaires : `MonthDataSalariesConfig.payrollLines?` (`PayrollStoredLine` : clé matricule ou nom normalisé, nom, heures, coût global, `exitDate`, `forfaitJour`) conserve toutes les lignes de la page (`buildPayrollStoredLines`, `SalaryImportPreview.payrollLines`, écrit à la validation sur le mois cible M+1 via `updateSalariesConfigForYear`, donc marqué dirty ; les snapshots mensuels sont poussés en bloc, champ optionnel rétrocompatible). Indépendant des statuts de l'aperçu ; n'entre ni dans `categories` ni dans les taux horaires. `parsePayrollLine` expose le `matricule`. Les mois importés avant ce stockage n'ont pas de `payrollLines` (réimport nécessaire). tsc OK.

## 03/10/2026 (Masse Salariale : tableau mensuel simplifié, détail séparé coût / ETP)

- Masse Salariale : tableau mensuel réduit à `Mois | {Coût salarial ou ETP} N | N-1 | Écart` (colonne « vs mois précédent » retirée, pied « Mois comparables » aligné, moyenne en ETP, note provisions/aides apprentis seulement en Coût). Détail d'un mois = petit tableau `Ligne | mois N-1 | mois N | Écart` (`PayrollMonthComparison`, lignes définies par grandeur dans `PAYROLL_MEASURES[measure].detailRows`) : Coût → coût global, brut, charges, % charges (écart en points), autres ajustements (coût − brut − charges, masqué si nul/indisponible) ; ETP → ETP (« ~ » si estimé), coût par ETP, heures. `PayrollVariation` partagé (hausse rose, baisse verte) ; `PayrollMetrics` expose `hours`. Formules et calcul des ETP inchangés. 233 tests, tsc OK.

## 03/10/2026 (Masse Salariale : ETP, coût par ETP, retrait du coût horaire moyen)

- Masse Salariale : coût horaire moyen retiré (`hourlyCost` de `PayrollMetrics`, volet N-1, formulaire de correction ; il divisait le coût de tous, forfaits jour compris, par les seules heures des salariés « avec heures »). ETP exact à l'import : `extractPayrollPageTotals` ajoute `etp` (heures de TOUTES les lignes du PDF ÷ 151,67, forfaits jour à 151,67 h, sortants inclus) et `forfaitsJour` à `PayrollPageTotals` (`FULL_TIME_MONTHLY_HOURS` dans `@/lib/constants`). Mois déjà importés sans `totals.etp` : ETP estimé = `totals.heures` ÷ 151,67 + forfaits jour du réglage `PayrollCostsData.forfaitsJourPeriods` (défaut `2000-01` → 1, `2025-09` → 2 ; dernière période dont `from` ≤ mois réel ; éditable dans « Corriger ou compléter un mois », `PayrollForfaitsJourSettings`, sauvegarde cloud via `updatePayrollCosts`), marqué `etpEstimated` (affiché « ~ » avec infobulle) ; ni ETP ni heures : « — ». `getRealPayrollFromConfig` expose `etp`/`etpEstimated`, `PayrollMetrics` `etp`/`costPerEtp`. Volet N-1 : lignes ETP et Coût par ETP avec pastilles de variation. Sélecteur Coût | ETP (`PayrollMeasureToggle`, `payrollMeasures.ts`) commun aux graphiques et au tableau mensuel (mêmes composants, grandeur en paramètre ; mois comparables en ETP = moyenne). Formules de coût et décalage de mois inchangés. 228 tests, tsc OK.

## 03/10/2026 (masse salariale & charges)

- Masse salariale & charges : page `/masse-salariale` (`features/masseSalariale/`, sidebar Analyse, accès non restreint pour l'instant — gestion des habilitations à décider plus tard). Données reprises automatiquement de Config Salaires (`salariesConfig`, somme `coutGlobal` + heures des salariés du mois = coût global brut + charges) : la page est renseignée dès que Config Salaires l'est ; saisir le brut suffit à déduire les charges (`resolvePayroll`, saisie manuelle prioritaire). Mois par défaut = mois précédent. Saisie mensuelle optionnelle (brut, charges, heures, budget brut/charges, note), valeurs calculées en direct (% charges, coût global, brut/CA, coût global/CA, coût horaire). CA réel lu depuis le Suivi Quotidien (`getCaRealiseMonth`), jamais ressaisi. Cartes avec variations vs mois précédent, vs N-1 et vs budget (écarts de ratio en points, sans jugement de couleur), alerte au-dessus de seuils configurables, courbes 12 mois glissants (montants et ratios). Stockage : segment cloud `payrollCosts` (`PayrollCostsData`, mois clés `AAAA-MM`, `employees?` prévu pour le détail par salarié) sur le modèle `companySettings`, marqué dirty via `updatePayrollCosts`. Pas de migration SQL : si l'accès est restreint plus tard, déplacer le segment vers une table à RLS dédiée. Vérifié sur sept. 2025/2026 (brut 35 676,92 → 38 091,35 ; charges 8 296,73 → 9 244,53). 19 tests, tsc OK, build OK.

## 03/10/2026 (fix Config Salaires : un clic ne crée plus de taux manuel)

- Config Salaires, tableau des taux : cliquer dans une case puis la quitter enregistrait la valeur affichée (le taux calculé) comme taux manuel, ce qui passait la case en jaune. `TauxHorairesTable` mémorise la valeur affichée au clic (`initial`) et n'enregistre à la sortie que si elle a été modifiée (vider la case supprime toujours le taux manuel). Les cases déjà devenues jaunes par ce défaut restent des taux manuels : les vider (ou réimporter le PDF du mois) les remet au calculé. tsc OK.

## 03/10/2026 (Config Salaires : taux calculé visible, import qui remplace les taux manuels)

- Config Salaires, tableau des taux horaires (extrait dans `TauxHorairesTable.tsx`, `ConfigSalaires.tsx` 408 → 306 lignes) : un taux manuel (case jaune) affiche en petit « calculé : X € » (taux issu des salariés importés du mois, `getAverageForCategory`) quand il existe et diffère. Boutons « Appliquer à tous les mois », « Revenir au calculé », « Tout recalculer », colonne « Taux manuels » et texte d'aide retirés (`propagateTauxCibles` supprimé). L'import PDF salaires supprime désormais les `tauxCibles` du mois cible (les nouveaux montants remplacent les anciens, y compris les taux manuels) ; saisir un taux à la main reste possible après l'import. Règle de priorité manuel > calculé et `getDisplayTaux` inchangés. tsc OK.

## 03/10/2026 (fix import PDF salaires : année cible du PDF)

- Import PDF salaires : `applySalaryImportPreview` écrivait via `updateSalariesConfig`, donc toujours sur `selectedYear` (un PDF de septembre 2025 importé depuis la vue 2026 écrasait octobre 2026 ; un PDF de décembre tombait sur janvier de l'année affichée). Nouvelle `updateSalariesConfigForYear(year, month, config | updater)` (`DataContext`) : écrit dans `allData[year][month]` et marque `year:month` modifié (règle de sauvegarde cloud) ; l'updater relit la config existante au moment de l'écriture (champs conservés, mois verrouillé respecté) ; `updateSalariesConfig` délègue avec `selectedYear`. `SalaryImportPreview.targetYear` ajouté ; verrouillage et référence de catégories lus sur l'année cible ; `loadYearFromCloud` retourne désormais les mois chargés et l'année cible (et N-1 pour la référence) est chargée avant lecture/écriture, pour ne pas écraser des mois en base absents de la mémoire locale ; après import on se place sur l'année et le mois cibles. Décalage M → M+1 et `getPayrollTargetPeriodFromText` inchangés. 4 tests, tsc OK.

## 03/10/2026 (Config Salaires : calendrier année + mois)

- Config Salaires : le menu déroulant « Mois en cours » est remplacé par un calendrier (`SalaryPeriodCalendar`) : flèches ‹ › pour changer d'année (via `setSelectedYear`, donc l'année affichée dans toute l'appli ; les 12 mois sont chargés depuis le cloud par `DataContext`) et grille des 12 mois, avec repères « salariés renseignés » (point vert) et « verrouillé » (cadenas). Le tableau des taux horaires et les sections par catégorie suivent l'année choisie. tsc OK.

## 03/10/2026 (Config Salaires : changement de catégorie par clic maintenu)

- Config Salaires : un clic maintenu (500 ms, souris et doigt via événements pointer, annulé si le pointeur bouge de plus de 8 px, boutons ignorés) sur la ligne d'un salarié ouvre « Déplacer vers » (`MoveCategoryMenu`, fermé au clic extérieur ou Échap) avec les 4 autres catégories ; `moveSalarieRow` (`salaryCategoryMove.ts`) déplace la ligne complète en dernier dans la cible, remplace une cible réduite à la ligne vide et remet la ligne vide dans une origine devenue vide. Désactivé sur un mois verrouillé ; mise à jour via `updateSalariesConfig` (sauvegarde cloud existante). Provision (1,18 cadre / 1,10 autres), coût horaire et moyennes inchangés, recalculés au rendu. `ConfigSalaires.tsx` allégé (508 → 407 lignes) : section par catégorie extraite dans `SalarieCategorySection.tsx`, styles/format dans `salaryTableShared.ts`, hook `useLongPress`. 6 tests, tsc OK.

## 03/10/2026 (suppression de Info personnel)

- Info personnel supprimé : page `CalculetteSalaires`, route `/calculette-salaires`, entrée de menu, état `personnelInfos`/`updatePersonnelInfos` (`DataContext`), clé localStorage, segment cloud `personnelInfos` (`supabaseAppState`, un ancien enregistrement en base est ignoré sans erreur ; `dirtySegmentsRef` sans `personnelInfos`), type `PersonnelInfo` (remplacé par `PayrollPerson`, id de ligne d'aperçu), alias (`mergePersonnelAlias`, `saveAlias`, `salaryImportApply.ts`). L'import PDF propose catégorie et service de chaque ligne : repris du dernier import où le nom figure (`buildCategoryReference` : mois cible puis mois précédents, nom comparé via `payrollNameKey`, ordre prénom/nom ignoré ; statut « Reconnu ») sinon déduits de l'emploi (« Nouveau, à confirmer »), modifiables par liste déroulante sur toutes les lignes. Plus de blocage « renseigne d'abord Info personnel ». `averagePayrollRate`, `buildPayrollCategories`, décalage de mois et `extractPayrollPageTotals` inchangés. Le nom d'un salarié n'est mémorisé que via `salariesConfig.categories` : un salarié absent de tous les imports redevient « Nouveau ». tsc OK.

## 03/10/2026 (import PDF salaires : lignes du PDF comme point de départ, sortants exclus)

- Import PDF salaires : l'aperçu part désormais des lignes du PDF (`buildPayrollRowsFromText`, `parsePayrollLine` : matricule, nom, Entrée, [Sortie], emploi, période) et les rapproche des fiches Info personnel (nom/alias, prénom-nom inversés ; `buildPayrollImportFromText` et le rapprochement fiche→PDF supprimés). Fiche absente du PDF = hors période, plus d'erreur « non matché ». Ligne sans fiche = statut « Nouveau, à confirmer » avec catégorie/service déduits de l'emploi (table modifiable `payrollJobCategories.ts`, modifiables dans l'aperçu) ou association à une fiche existante ; à la validation la fiche est créée dans Info personnel (alias = nom du PDF, `salaryImportApply.ts`). Salarié avec date de sortie = « ignoré » par défaut (mention « Sortant : exclu des taux horaires », « Rétablir » pour le réintégrer) ; il reste dans `salariesConfig.totals` (bas de page), seul `categories` (taux horaires) l'exclut. Plusieurs lignes d'une même personne sont cumulées. Décalage de mois, `averagePayrollRate` et forfait jour (151,67 h) inchangés. Aperçu extrait dans `SalaryImportPreviewCard.tsx` (`DashboardImportModal` 770 → 512 lignes). Le fallback texte libre (« heures … coût global … » hors tableau) est abandonné. 26 tests, tsc OK.

## 03/10/2026 (import PDF salaires : totaux de bas de page, brut/charges séparés)

- Import PDF salaires : `extractPayrollPageTotals` (`personnelSalaryImport.ts`) lit la ligne « Total général » (hors « Total général - … ») → Brut, Charges patronales, Coût global (1re, 2e, dernière valeur) et le total heures (3e valeur de « Total général - périodes avec heures ») ; null si le format diffère. Persisté dans `salariesConfig.totals` (`PayrollPageTotals`) à la validation de l'aperçu (`SalaryImportPreview.totals`) ; matching par salarié inchangé. Masse Salariale : `AutoPayroll` porte `gross`/`employerCharges` ; `getAutoPayrollFromConfig` utilise `totals` en priorité (repli sur la somme des salariés pour les imports antérieurs) ; `resolvePayroll` reprend brut/charges du PDF sans saisie manuelle (saisie prioritaire). **Les mois importés avant ce correctif n'ont pas de totaux : brut/charges/% restent « — » tant que le PDF n'est pas réimporté** (pas de rétro-calcul). Le coût global du PDF (ex. 45 521,82) tient compte du « Supp. coût » et peut différer de brut + charges (47 335,88). 12 tests, tsc OK.

## 03/10/2026 (fix masse salariale : décalage de mois de l'import Config Salaires)

- Masse salariale : l'import PDF « coûts salariaux » du mois M est rangé sur `salariesConfig` du mois M+1 (volontaire, projections de taux horaires — `getPayrollTargetPeriodFromText`, inchangé). La page lisait pourtant le `salariesConfig` du même mois, donc le réel de septembre apparaissait sous octobre. Nouvelle `getRealPayrollFromConfig(allData, year, month)` (`payrollSources.ts`) : le réel du mois M se lit dans `salariesConfig` de M+1 (décembre → janvier N+1) ; `getAutoPayrollFromConfig` inchangée pour Dashboard/ConfigSalaires. `usePayrollCosts` l'utilise et charge aussi l'année N+1 depuis le cloud. 3 tests, tsc OK.

## 03/10/2026 (masse salariale : retrait du CA et des ratios)

- Masse salariale : suppression du rapprochement au CA (le coût importé ne contient ni reprise des provisions de congés payés, ni aides apprentis, ni autres frais de personnel : coût/CA non représentatif). La page se concentre sur l'évolution du coût salarial : 4 KPI (cumul, mêmes mois N-1, évolution vs N-1 sur les mois comparables, dernier mois vs précédent — `payrollCostEvolution.ts`), graphiques coût N vs N-1 et écart % vs N-1 par mois, tableau mensuel (coût, vs mois précédent, même mois N-1, écart) avec ligne « mois comparables » (seuls les mois renseignés les deux années) et détail dépliable brut/charges/% charges/coût horaire N-1 vs N. Seuils d'alerte coût/CA, panneau de seuils et lecture du CA retirés de l'UI (champ `alertThresholds` conservé dans les données, inutilisé) ; formules de `payrollCalculations.ts` inchangées. tsc OK.

## 03/10/2026 (masse salariale : refonte selon maquette, cartes blanches)

- Masse salariale : page `/masse-salariale` refondue selon la maquette validée. Ordre : 4 KPI (`PayrollYearKpis` : CA cumulé, coût importé cumulé, ratio moyen coût/CA avec écart en pt vs N-1 sur les mêmes mois, mois au-dessus du seuil — `payrollYearSummary.ts`), graphiques (`PayrollCharts` : barres coût + courbe CA, ratio avec seuil et points verts/rose), tableau mensuel cliquable (`PayrollMonthlyTable` : CA / coût / ratio / statut ok-au-dessus-à venir, ligne dépliée `PayrollMonthComparison` = même mois N-1 avec deltas verts/rose calculés pour n'importe quel mois via `monthDetails`), puis section repliable fermée « Corriger ou compléter un mois » (sélecteur de mois, cartes de comparaison, formulaire). Série annuelle via `buildYearSeries` (le point de série porte désormais `revenue`). Cartes blanches sur fond dégradé sombre. Formules (`resolvePayroll`, `computePayrollMetrics`, `compareMetrics`) et `payrollSources` inchangées. tsc OK.

## 03/10/2026 (masse salariale : page d'analyse annuelle)

- Masse salariale : la page est désormais une analyse, sans saisie requise. Vue par défaut = janvier→décembre de l'année choisie (`buildRollingSeries(year, 11, …)`), graphiques (`PayrollCharts`) puis tableau mensuel coût global / brut / CA / ratio avec total (`PayrollMonthlyTable`, ratio annuel sur les seuls mois ayant coût et CA ; clic sur un mois = détail). Cartes de comparaison (vs mois précédent / N-1 / budget) sur le mois sélectionné. Saisie, budget et note déplacés dans une section repliable `PayrollCorrectionSection` (sélecteur de mois inclus) ; blocage « aucun coût salarial » supprimé (mois vide = vide). Formules et `payrollSources` inchangés. tsc OK.

## 29/09/2026 (fix mois à 0 sur postes sans cache local)

- Chargement cloud : le bootstrap ne récupère que le mois sélectionné et `RecapAnnuel` ne demandait que N-1, donc les autres mois de l'année (ex. oct/nov/déc-26) restaient vides sans localStorage. `DataContext` charge désormais les 12 mois de `selectedYear` via `loadYearFromCloud` ; celui-ci attend la fin du bootstrap (`cloudReadyRef`, l'appel précoce n'est plus perdu) et n'écrase pas un mois modifié localement non poussé (`dirtyMonthKeysRef`). tsc OK.

## 29/09/2026 (planification budgétaire)

- Planification budgétaire : page `/planification` (`features/planification/`, sidebar Analyse) qui propose les prévisions d'une année cible (2027 par défaut) jour par jour à partir des réalisés N-2/N-1 (couverts et TM réels par jour de semaine × statut vacances vacances/hors/été × service, zone du restaurant, moyenne pondérée réglable 40/60, médiane pondérée si n<5 ou outlier MAD, repli jour de semaine seul). Croissance couverts et TM séparées, surcharge par mois, édition manuelle par jour, badge de confiance par service en vue jour (rouge n<3 ou repli, orange n<8), export CSV. Simulation en mémoire ; écriture explicite via `importBudgetPlan(year, …)` (`DataContext`, cols 6-9 du dashboard, mois marqués dirty) avec modale compléter/écraser si des prévisions existent. Calendrier vacances : 2027-2028 ajouté (3 zones). tsc OK, build OK.

## 29/09/2026 (Analyse des écarts : couverts arrondis + ticket moyen)

- Analyse des écarts : couverts affichés en entiers (moyennes et écarts) ; ticket moyen (TM = CA midi+soir / couverts, hors limonade et VAE) réel vs budget avec écart € et %, en carte de synthèse et dans chaque cellule du tableau croisé. tsc OK, build OK.

## 29/09/2026 (calendrier des vacances multi-zone, source unique)

- Vacances scolaires : `src/lib/schoolHolidays.json` (zones A/B/C × 2024-2025 à 2026-2027, dates officielles) + `src/lib/schoolHolidays.ts` (`getSchoolHolidayCalendar(zone)`) = source unique, à compléter chaque rentrée (`end` = dernier jour de vacances inclus). Zone du restaurant : `CompanySettings.schoolZone` (défaut B), liste déroulante dans Paramètres Entreprise > Identité du site ; `companySettings` étant un segment cloud par site (`VITE_SITE_ID`), le réglage est bien par restaurant. Utilisée par la Vue Complète du Suivi Quotidien (liste en dur « Zone C » de `Dashboard.tsx` supprimée, « Pont Ascension » retiré) et par l'Analyse des écarts. `isDateInRange` corrigé (comparaison en dates calendaires : le premier jour de chaque période était exclu). tsc OK, build OK.

## 29/09/2026 (analyse des écarts réalisé vs budget)

- Analyse des écarts : page `/analyse-ecarts` (`features/analyse/`, entrée sidebar Analyse + lien depuis l'onglet Analyse du Suivi Quotidien). Moyennes couverts/CA réel vs budget par jour de semaine × service (midi/soir/journée), filtres période (plage ou mois multiples) / jours / vacances (4 modes, été inclus ou non) et seuils d'alerte (défaut -15 % ou -100 €/jour, orange au seuil, rouge à 2×, stockés en localStorage). Calcul 100 % client via `computeMonthDashboard` : seuls les jours réalisés (col 21 > 0) et antérieurs à aujourd'hui comptent, budget et réel sur la même base ; un service fermé (0/0) ne dilue pas la moyenne. Limonade comprise dans le CA journée (détail séparé), VAE en réalisé seul + total « CA jour incluant VAE ». Calendrier des vacances : voir l'entrée ci-dessus (source unique multi-zone). 18 tests, tsc OK, build OK.

## 28/09/2026 (import PDF salaires avec aperçu)

- Import PDF salaires : aperçu matchés/non-matchés, correction manuelle, association ligne PDF + alias, validation explicite. tsc OK.

## 18/09/2026 (fix crash onglet Caisse après import feuille de caisse)

- `DashboardCaisseView.tsx` : crash "x.replace is not a function" — les appels à `renderRealCaisseControl` passaient `theorique?.<champ> || ''` (number brut si non nul) à un paramètre `string` que `parseCaisseNumber` traite avec `.replace()`. Remplacé par `reelStr(theorique?.<champ>)` pour les 10 canaux (cb, especes, amex, tr_carte, ancv, tr_papier, sunday, uber, deliveroo, click_collect). tsc OK, build OK.

## 15/09/2026 (refonte calendrier sélection de période Home)

- **HomePeriodCalendar.tsx** (NOUVEAU, `src/components/`) : calendrier custom grille 7×N (Lun–Dim), navigation mois précédent/suivant, style ambre/teal repris de `DashboardDatePicker` (sélection dégradé ambre, "aujourd'hui" bordure ambre, jours normaux fond translucide teal). Props `rangeStart`/`rangeEnd` optionnelles pour surligner une plage (fond teal `rgba(45,212,191,.15)`).
- **HomePeriodMonthPicker.tsx** (NOUVEAU) : grille 3×4 des 12 mois abrégés + navigation année, même style.
- **HomePeriodYearPicker.tsx** (NOUVEAU) : grille 3×4 années 2024–2035, même style.
- **Home.tsx** : modal "Sélection de période" — les `<input type="date">`/`type="month">`/`type="number">` sont remplacés par ces 3 composants (mode Jour → 1 calendrier, Période → 2 calendriers Début/Fin avec surbrillance de plage, Mois entier → month picker, Année entière → year picker). Modal élargie à `max-w-2xl` pour accueillir les deux calendriers du mode Période. Logique de calcul de période (`applyPeriodSelection`) inchangée. build OK.

## 15/09/2026 (redesign modale d'import Dashboard)

- **DashboardImportModal.tsx** : grille de 5 cartes colorées remplacée par un layout liste en 2 sections ("Imports quotidiens" / "Imports historiques"), lignes cliquables avec icône carrée pastel, titre/sous-titre et badge format. Largeur modale réduite à `min(680px, 100%)`. Suppression du texte d'intro obsolète et des deux blocs de code mort (`display: 'none'`). Aucun changement de logique/handlers/previews. build OK.

## 20/07/2026 (sélecteur d'icônes visuel + modale création système + SaisieCaisseDynamique enrichie)

- **T1 — IconPicker visuel** : `ParametresEntreprise.tsx` — sélecteur `<select>` remplacé par grille cliquable 5×N (23 icônes Lucide). Composant `IconPicker` réutilisé dans `SystemeRow` (expand/collapse) et `SectionAchatsCard` (clic sur l'icône de section → picker inline). `ColorPicker` : 8 swatches couleur.
- **T2 — Modale création système** : clic "Nouveau système personnalisé" → modale overlay (nom, description, IconPicker, ColorPicker, radio `daily`/`reconciliation`, colonnes configurables pour rapprochement). Colonnes par défaut : Théorique (saisie) / Réel (saisie) / Écart (calculé). `CaisseColumn` et champs `description`, `inputType`, `columns` ajoutés à `CaisseSysteme` dans `dataTypes.ts`.
- **T3 — SaisieCaisseDynamique enrichie** : icône + couleur d'accent du système dans le header, total mensuel en header, 3 KPI cards (Total / Jours renseignés / Moy. jour). Mode `daily` (inchangé, montant+commentaire). Mode `reconciliation` : colonnes configurables, cellules saisie fond jaune, cellule calculée (Écart = saisie[0] − saisie[1]) fond blanc avec couleur verte/rouge, footer totaux par colonne. build OK.

## 20/07/2026 (fix pré-chargement systèmes d'encaissement)

- **DataContext** : au bootstrap localStorage et au merge cloud, si `caisseSystemes` est vide ou absent, injection de `DEFAULT_CAISSE_SYSTEMS` — corrige l'affichage vide de la section quand un ancien localStorage avec `caisseSystemes: []` était présent. build OK.

## 20/07/2026 (refonte visuelle + renommage CompanySettings + colonnes TabCA V2)

- **T1 — Fond blanc** : `BG_PAGE = '#f8fafc'` dans `SuiviV2Shared.tsx` (cascade sur SuiviQuotidienV2 et TabCA). Même fond sur `ParametresEntreprise` et `SaisieCaisseDynamique`. Cartes blanches + ombres légères. En-têtes de section : dégradé teal sombre. Bandeau principal reste sombre. `SuiviQuotidienV2` : barre de progression, KPIs, onglets, TabPersonnel/Frais tous mis en styles clairs. tsc OK.
- **T2 — Renommage CompanySettings** : `enseigne→companyName`, `localisation→locationName`, `exerciceFiscalStart→fiscalStart` dans `dataTypes.ts`, `companySettingsDefaults.ts`, `ParametresEntreprise.tsx`, `Home.tsx`, `SuiviQuotidienV2.tsx`. Geocoding utilise `locationName`. tsc OK.
- **T3 — Sections achats** : icône affichée (`icon?` sur `PurchaseSection`, icônes Wine/Beef/Sparkles sur les 3 sections par défaut). Nom de section éditable inline (click→input). `window.confirm` pour toutes les suppressions. tsc OK.
- **T4 — Systèmes d'encaissement unifiés** : `CaisseSysteme` : `builtin` supprimé, `route?` et `custom?` ajoutés. `DEFAULT_CAISSE_SYSTEMS` (12 systèmes avec routes) remplace `BUILTIN_CAISSE_SYSTEMS` dans `companySettingsDefaults.ts`. Liste unifiée dans `ParametresEntreprise`, badge "personnalisé" sur les customs. `SyntheseCA` : filtre `!s.route || s.custom`. tsc OK.
- **T6 — Colonnes TabCA** : CA réduit = Midi+Soir (2 cols), CA développé = Midi/Soir/Limo/VAE/Total/Cumul/Écart€ (7 cols). Couverts réduit = Total+Moy.HT (2 cols), développé = Midi nb/Midi moy/Soir nb/Soir moy/Total/Moy.jour/Cumul (7 cols). Groupe Budget supprimé. Clé localStorage `sqv2_col_prefs`. Chevrons teal/slate. build OK.

## 19/07/2026 (évolutions Paramètres Entreprise + Suivi Quotidien V2)

- **T1 — Identité Home** : `Home.tsx` consomme `companySettings` (enseigne, localisation, lat/lon météo) au lieu des valeurs en dur. URL Open-Meteo construite dynamiquement avec `weatherLat`/`weatherLon` (défauts 49.2567/3.955). `loadWeather` s'actualise quand les coordonnées changent.
- **T1 — Géocodage** : `ParametresEntreprise.tsx` / `SectionIdentite` : debounce 800 ms sur le champ Localisation → appel `geocoding-api.open-meteo.com`, stocke lat/lon dans `CompanySettings`, affiche ville résolue ou message d'erreur sans bloquer la sauvegarde.
- **T2 — Confirmations suppression** : `ParametresEntreprise.tsx` : confirmation inline (message + boutons Annuler/Confirmer) avant chaque suppression de fournisseur ou de section (données masquées, non supprimées).
- **T3 — Grille salariale masquée** : `SectionGrilleSalariale` retirée du rendu de `ParametresEntreprise.tsx` (types et persistance conservés).
- **T4 — Systèmes d'encaissement** : type `CaisseSysteme` + champ `caisseSystemes` dans `CompanySettings` + `weatherLat`/`weatherLon`. `caisseDynamique?: Record<string,string>` ajouté à `MonthData` (même pattern que `dashboard`). `updateCaisseDynamique` dans `DataContext`. Carte "Systèmes d'encaissement" dans `ParametresEntreprise` (12 systèmes intégrés read-only + ajout/suppression/renommage/icône/couleur personnalisés). Page `/caisse-dynamique/:systemId/:month?` via `SaisieCaisseDynamique.tsx` (tableau mensuel jour/montant/commentaire). `SyntheseCA.tsx` : boutons dynamiques pour les systèmes personnalisés. Route ajoutée dans `router.tsx`.
- **T5 — Colonnes extensibles TabCA** : `SuiviV2TabCA.tsx` (nouveau composant extrait) : 3 groupes en-tête avec chevron (CA HT, Couverts, vs Budget), état réduit par défaut mémorisé en localStorage. CA étendu : VAE/Midi/Soir/Limo/Total/Cumul. Couverts étendu : Midi/Soir/Total/Moy/Cumul. Budget étendu : Écart€/%/Var%N-1. `SuiviV2Shared.tsx` extrait (EditCell, VarBadge, styles). `SuiviQuotidienV2.tsx` refactoré en orchestrateur. build OK, eslint --quiet 0 erreur.

## 19/07/2026 (nouvelles pages : Paramètres Entreprise + Suivi Quotidien V2)

- `src/types/dataTypes.ts` : ajout types `PurchaseSupplier`, `PurchaseSection`, `CompanySettings`.
- `src/features/parametres/companySettingsDefaults.ts` (NOUVEAU) : valeurs par défaut fournisseurs + personnel, mappage colonnes dashboard.
- `src/services/supabaseAppState.ts` : segment cloud `companySettings` ajouté (fetch + save, pattern identique à `config2025`).
- `src/contexts/DataContext.tsx` : état `companySettings` + `updateCompanySettings`, merge safe sur `applyCloudState`, reset local.
- `src/features/parametres/ParametresEntreprise.tsx` (NOUVEAU) : page `/parametres-entreprise` — 3 sections (Identité, Achats dynamiques, Grille salariale), sauvegarde explicite.
- `src/features/dashboard/SuiviQuotidienV2.tsx` (NOUVEAU) : page `/suivi-quotidien-v2` — pills mois, KPIs N-1, 4 onglets (CA éditable, Achats éditable, Personnel RO, Frais RO), écriture via `updateDashboard` (mêmes clés que Dashboard existant).
- `src/router.tsx` + `src/pages/Home.tsx` : routes et entrées sidebar ajoutées (100% additif, aucune page existante modifiée). eslint 0 erreur, build OK.

## 18/07/2026 (fix écart budget Total Mois : budget à date au lieu du budget complet)

- `dashboardCalculations.ts` (Third pass Month Total) : même correction que le Total Semaine — l'écart CA (`-22`/`-117`) et le ratio écart couverts (`-122`) de la ligne Total Mois en bas du tableau comparaient désormais le réalisé partiel au budget des seuls jours ayant du réalisé CA (col `-21` > 0) : `budgetCaAtDateM` (col `-3`) et `budgetCvtsAtDateM` (cols `-10` + `-14`). `budgetCaM` (budget mois complet) conservé pour les ratios Frais Personnel Projection (cols 73/74/75). tsc OK, 104 tests OK, build OK.

## 18/07/2026 (fix écart budget Total Semaine : budget à date au lieu du budget complet)

- `dashboardCalculations.ts` (Second pass Week Totals) : l'écart CA (`-22`/`-117`) et le ratio écart couverts (`-122`) des lignes Total Semaine comparaient le réalisé partiel au budget de la semaine complète (jours futurs inclus), produisant des écarts non exploitables en cours de semaine. Désormais le budget de comparaison est sommé uniquement sur les jours ayant du réalisé CA (col `-21` > 0) : `budgetCaAtDateW` (col `-3`) pour le CA, `budgetCvtsAtDate` (cols `-10` + `-14`) pour les couverts. `budgetCaW` (budget semaine complet) est conservé pour les ratios Frais Personnel Projection (cols 73/74/75) qui l'utilisent à bon droit. Total Mois (month_total) non touché. tsc OK, 104 tests OK, build OK.

## 17/07/2026 (bandeaux de section EDG : libellé sticky au scroll horizontal)

- Le symptôme persistait après le `translateZ(0)` ci-dessous — le diagnostic était erroné : ce sont les **bandeaux de section** (COÛT MATIÈRE, MARGE, PERSONNEL...) qui n'étaient pas figés, pas les en-têtes de colonnes. Le `<td colSpan={999}>` du bandeau s'étale sur toute la largeur du tableau et défile avec lui : au scroll horizontal, le titre sortait de l'écran ("IATIÈRE", "NEL"...).
- Fix : dans `renderSectionBanner` des 5 vues EDG, le libellé (icône + titre) est enveloppé dans un `<span style={{ position: 'sticky', left: 16 }}>` (12px mobile dans EdgMensuel) — le fond du bandeau continue de couvrir toute la largeur, seul le texte reste calé au bord gauche visible. tsc OK, eslint OK, 104 tests OK, build OK. `translateZ(0)` conservé (inoffensif).

## 17/07/2026 (en-têtes sticky EDG annuels qui disparaissent au scroll horizontal)

- Signalé sur "Budget EDG annuel" (probablement les 5 vues EDG, même implémentation copiée) : les bandeaux d'en-tête sticky (mois JANV/FÉVR..., BUDGET/Ratio/RÉALISÉ...) se vidaient visuellement pendant un scroll horizontal, alors que le scroll vertical restait à 0 — symptôme d'un défaut de repaint connu de Chromium sur les cellules `position: sticky` dans un tableau scrollable horizontalement (l'élément sticky n'est pas recomposé correctement tant qu'aucun scroll vertical ne force un repaint).
- Fix : ajout de `transform: 'translateZ(0)'` sur toutes les cellules sticky (en-têtes haut + colonne libellés gauche) des 5 vues EDG (`EdgMensuel.tsx`, `BudgetEdgAnnuel.tsx`, `RealiseEdgAnneeFiscale.tsx`, `VsBudget.tsx`, `VsN1.tsx`) — force chaque cellule sur sa propre couche de composition GPU, correctif standard pour ce type de défaut de rendu, sans effet sur le positionnement (translation nulle) ni sur les calculs/données. tsc OK, eslint OK, 104 tests OK, build OK. Correctif appliqué par déduction (bug de rendu non reproductible dans cet environnement de dev local sans session Supabase) — à confirmer après déploiement, remonter si le symptôme persiste.

## 17/07/2026 (bouton Déconnexion retiré du global, déplacé sur l'Accueil)

- `AuthGate.tsx` : le bouton "Deconnexion" flottant (`fixed bottom-4 right-4`) était affiché par-dessus **toutes** les pages de l'appli. Remplacé par un contexte React `AuthSessionContext`/hook `useAuthSession()` exposant `session`/`signOut`, consommé uniquement par la page qui en a besoin — plus aucun bouton global.
- `Home.tsx` : petit bouton icône (LogOut, 32×32px) ajouté dans l'en-tête de la sidebar, à côté du bouton fermer mobile — discret, uniquement sur la page d'Accueil.
- `App.test.tsx` : mis à jour pour fournir `AuthSessionContext.Provider` (Home consomme désormais `useAuthSession`). tsc OK, eslint OK, 104 tests OK, build OK.

## 17/07/2026 (import EDG mensuel 2025 depuis les onglets 01-12 du V25)

- Nouveau parseur `src/features/dashboard/importHelpers/edgMonthlySheetsImport.ts` : `parseEdgMonthlySheets(workbook)` lit les onglets mensuels du classeur V25 nommés `01` à `12` (un onglet par mois, contrairement au V26 où les 12 mois sont des blocs colonnes d'une seule feuille "ANNUEL BUDGET") et recopie tel quel — sans aucun calcul — le Budget (colonne C) et le Réalisé (colonne F) de chaque ligne EDG reconnue via `findEdgKeyForLabel` (exportée depuis `edgBudgetImport.ts`, réutilisée sans duplication : mêmes clés et lignes de total ignorées que l'import V26). Retourne `null` si aucun onglet `01`-`12` n'est trouvé ; une cellule vide n'ajoute pas de clé.
- `DataContext` : ajout d'`importEdgRealise(valuesByMonth)` sur le modèle exact d'`importEdgBudget` (import en lot, une seule mise à jour d'état, mois marqués dirty pour la sync Supabase) + helper `mergeEdgMensuelRealiseData` (`dataContextUpdateHelpers.ts`, cible `edgMensuelRealise`).
- Branché dans `handleHistoricalV25ExcelImport` (`useDashboardImportHandlers.ts`) uniquement (flux V26 non touché) : après le traitement existant, `parseEdgMonthlySheets(workbook)` est appelé et, si non-null, `importEdgBudget`/`importEdgRealise` importent directement (pas de preview/validation, comme le Budget EDG V26). Message de statut complété avec le nombre de mois EDG importés.
- 5 tests unitaires (`edgMonthlySheetsImport.test.ts`, modèle `edgBudgetImport.test.ts`) : onglets absents, recopie Budget/Réalisé par mois, lignes de total ignorées, cellule vide → pas de clé, cellules formule ExcelJS. tsc OK, eslint OK, 104 tests OK, build OK.

## 17/07/2026 (fix CI GitHub Actions : erreur ESLint no-irregular-whitespace)

- La CI GitHub Actions (`.github/workflows/ci.yml`) échouait sur `npm run lint` : `EdgMensuel.tsx` contenait une regex avec des caractères espace insécable/fine (U+00A0/U+202F) tapés en dur dans la classe de caractères (`replace(/[  ]/g, ' ')`), déclenchant `no-irregular-whitespace`. Remplacés par leurs échappements Unicode explicites (` `/` `), comportement identique. `npm run lint`, tsc, build et 99 tests passent tous.

## 17/07/2026 (fix VsN1 : les données N-1 étaient structurellement toujours vides)

- Bug racine : `VsN1.tsx` lisait le "N-1" via un champ `edgMensuelN1` (saisie manuelle censée exister par mois) qui n'avait **aucun producteur** dans toute l'appli — ni UI de saisie, ni import Excel (l'import "Suivi 2025" écrit dans `edgMensuel`/le réalisé de l'année **courante affichée**, jamais dans un champ N-1). Résultat : la comparaison N-1 affichait 0 partout, quel que soit l'import fait.
- Fix : `VsN1.tsx` va désormais chercher les **vraies données réalisées de l'année précédente** (`allData[YEAR - 1]`), avec le même mécanisme que `RecapAnnuel.tsx` (`loadYearFromCloud(YEAR - 1)` au montage pour récupérer l'année N-1 depuis Supabase si absente en local). Le réalisé N-1 par ligne EDG est calculé exactement comme le réalisé de l'année courante (saisie manuelle `edgMensuelRealise` de l'année N-1 si présente, sinon auto-calcul depuis le Suivi Quotidien N-1 via `computeMonthDashboard`/`getAutoRealiseValues`/`getCaRealiseMonth`). Le champ `edgMensuelN1` (mort, jamais alimenté) est supprimé : `updateEdgMensuelN1` (`DataContext.tsx`), le type `edgMensuelN1?` (`dataTypes.ts`), et son entrée dans l'union de `updateMonthlyStringRecordData` (`dataContextUpdateHelpers.ts`).
- Aucune formule métier changée pour l'année courante ; seule la source de comparaison N-1 est corrigée. tsc OK, build OK, 99 tests OK.

## 17/07/2026 (EDG annuel : cartes KPI en colonne latérale sur les 4 autres onglets)

- Même restructuration qu'`EdgMensuel.tsx` appliquée à `BudgetEdgAnnuel.tsx`, `RealiseEdgAnneeFiscale.tsx`, `VsBudget.tsx` et `VsN1.tsx` : cartes KPI déplacées du bandeau horizontal au-dessus du tableau vers une colonne latérale gauche fixe (260px, fond `#f8fafc`, scroll indépendant) — le tableau (12 mois) récupère toute la hauteur disponible à droite. Ces 4 vues n'ont pas de mode mobile (`isMobile` inexistant), la colonne latérale s'applique donc systématiquement. Aucun calcul ni donnée touché, uniquement la disposition JSX. tsc OK, build OK.

## 17/07/2026 (EdgMensuel : cartes KPI encore élargies desktop)

- `EdgMensuel.tsx` : colonne KPI gauche (desktop) élargie de 220px à 260px. Aucun calcul ni donnée touché. tsc OK, build OK.

## 17/07/2026 (EdgMensuel : cartes KPI élargies desktop)

- `EdgMensuel.tsx` : le premier essai (largeur fixe sur la colonne libellés du tableau) ne répondait pas à la demande — objectif réel : utiliser l'espace visuellement excédentaire pour élargir les cartes KPI de la colonne latérale gauche, pas retoucher les colonnes du tableau. Retour à l'état d'origine des colonnes libellés (`minWidth` seul, comme avant). Colonne KPI gauche (desktop) élargie de 176px à 220px, tailles de police des cartes augmentées en conséquence (libellé 10→11px, valeurs 12→13px, ratio écart 11→12px). Aucun calcul ni donnée touché. tsc OK, build OK.

## 17/07/2026 (AGENTS.md : validation limitée à tsc + build)

- AGENTS.md : vérification visuelle retirée, validation limitée à tsc + build.

## 17/07/2026 (AGENTS.md : règle push automatique)

- AGENTS.md : ajout règle push automatique vers main après chaque commit.

## 17/07/2026 (EdgMensuel : cartes KPI en colonne latérale desktop)

- `EdgMensuel.tsx` : sur desktop (`!isMobile`), les 5 cartes KPI passent d'un bandeau horizontal au-dessus du tableau à une colonne latérale gauche fixe (176px, fond `#f8fafc`, scroll indépendant) — le tableau récupère toute la hauteur disponible à droite. Mobile inchangé (bandeau horizontal wrap au-dessus du tableau). Le tableau (thead + tbody, ~50 lignes détail) est désormais extrait dans une variable `edgTable` réutilisée dans les deux branches mobile/desktop pour éviter la duplication du JSX. Aucun calcul ni donnée touché. tsc OK, build OK. Vérification visuelle non faite (Supabase non configuré en dev local — page de connexion bloquante) — à valider après déploiement.

## 13/07/2026 (Lisibilité cellules + agrégats "à date" EDG annuels)

- `BudgetEdgAnnuel.tsx` : les cellules Budget/Réalisé/Écart empilaient montant + ratio dans une même `<td>` via une div flex (illisible sur 80px) — découpées en colonnes séparées Montant/Ratio (comme `VsBudget.tsx`, déjà correct), pour les colonnes mensuelles et pour la colonne Total. `<thead>` adapté en conséquence (`colSpan` 3→6 par mois/total, sous-en-tête "Ratio" ajouté pour Budget et Réalisé, dupliqué pour Écart qui n'en avait pas). Aucune valeur ni logique de calcul touchée, uniquement le découpage des `<td>` et l'ajout d'un ratio d'écart affiché en plus (non calculé auparavant).
- `BudgetEdgAnnuel.tsx`, `VsBudget.tsx`, `VsN1.tsx` : les cartes KPI et la colonne "Total Année" additionnaient les 12 mois pour Budget/Réalisé (ou N-1/Réalisé), comparant un budget annuel complet à un réalisé partiel sur le mois en cours/futurs — écart faussé. Ajout de `isMonthComplete(m)` (mois strictement antérieur au mois courant, ou année strictement antérieure) dans les 3 fichiers ; `getTotalCalc`, `getRowData.totalB/totalR/totalN1` et `caTotal`/`caN1Total` n'agrègent désormais que les mois clos des deux côtés de la comparaison. Colonnes mensuelles individuelles inchangées. En-tête "ANNÉE {YEAR}" → "À DATE {YEAR}" (VsN1 : "TOTAL {YEAR-1}"/"TOTAL {YEAR}" → "À DATE {YEAR-1}"/"À DATE {YEAR}") ; sous-titre "Cumul à date (X mois clos)" ajouté sous le libellé de chaque carte KPI.
- Aucune modification de `getMonthCalculations`/`ecart()`/logique de calcul métier. tsc OK, eslint OK (0 erreur), `npm run build` OK. Vérification visuelle non faite (Supabase non configuré dans cet environnement de dev local — page de connexion bloquante) — à valider après déploiement.

## 13/07/2026 (Bandeaux de section EDG sur les onglets annuels)

- Ajout de la fonction `renderSectionBanner` (reprise à l'identique d'`EdgMensuel.tsx` : fond `#1e293b`, texte blanc `#f8fafc`, icône + titre en majuscules) dans `BudgetEdgAnnuel.tsx`, `VsBudget.tsx`, `VsN1.tsx` et `RealiseEdgAnneeFiscale.tsx` — `colSpan={999}` (au lieu de `10` dans EdgMensuel) pour couvrir le nombre de colonnes propre à chaque vue (12 mois × 3-4 colonnes + total). 8 bandeaux insérés aux mêmes endroits que dans EdgMensuel : 🍽️ Coût Matière, 📈 Marge, 👥 Personnel, 📣 Publicité, 🏢 Frais Généraux d'Exploitation, 🔧 Frais Généraux d'Occupation, 🏗️ Coût des Immeubles, 📊 Résultats et Trésorerie.
- Aucune modification de la logique de calcul, des cartes KPI ni du code couleur d'écart déjà en place. `<thead>` non touché. tsc OK, `npm run build` OK. Vérification visuelle non faite (Supabase non configuré dans cet environnement de dev local — page de connexion bloquante) — à valider après déploiement.

## 13/07/2026 (Harmonisation visuelle des onglets EDG annuels)

- Cartes KPI et code couleur d'écart d'`EdgMensuel.tsx` (vert `#166534` favorable / rouge `#b91c1c` défavorable, inversion de signe pour les lignes de charges sauf `refacturation`/`aides_subventions`/`retraitement_daa`) repris à l'identique dans `BudgetEdgAnnuel.tsx`, `VsBudget.tsx` et `VsN1.tsx` : bandeau de 5 cartes KPI (C.A. Total HT, Marge Brute, Total Salaires et Charges, Résultat Gestion, E.B.E.) avec totaux annuels via `getTotalCalc`, et `ecartColor`/`ecartText`/`ecartRatioText` appliqués aux cellules d'écart existantes (remplace l'ancien `eVal < 0 ? rouge : défaut` sans vert ni inversion). `VsN1.tsx` compare contre N-1 (labels adaptés) au lieu du Budget.
- `RealiseEdgAnneeFiscale.tsx` (vue Réalisé seul, sans Budget ni écart dans le code existant) : cartes KPI adaptées affichant uniquement le total Réalisé annuel fiscal par indicateur, sans ligne Écart ni code couleur (rien à comparer) — décision utilisateur.
- Aucune modification de logique de calcul (`getMonthCalculations`, `getRowData`, `getTotalCalc`, `ecart()` inchangés). tsc OK, eslint OK (0 erreur, warnings préexistantes uniquement).

## 12/07/2026 (EdgMensuel : suppression header/sidebar dupliqués)

- EdgMensuel : suppression du header/sidebar dupliqués via prop `hideHeader` (défaut `false`, même pattern que `BudgetEdgAnnuel`/`RealiseEdgAnneeFiscale`/`VsBudget`/`VsN1`) — désormais toujours monté avec `hideHeader={true}` depuis `EdgAnnuelTabs.tsx` (route `/edg-mensuel/:month`), qui fournit déjà son propre header/onglets. Sidebar sombre 260px et header interne (titre, nom du mois, badge redondant) supprimés dans ce mode, remplacés par une ligne compacte : sélecteur de mois horizontal (pastilles scrollables) + badge "Avancement". Padding du conteneur tableau réduit 32px→16px et padding vertical des cartes KPI réduit, uniquement en mode `hideHeader` (mode complet `hideHeader=false` inchangé pour compatibilité). Mobile : comportement overlay conservé en mode complet ; en mode `hideHeader`, plus de sidebar donc plus de hamburger, sélecteur de mois horizontal scrollable à la place. Aucun calcul/donnée touché. tsc OK, build OK. Vérification visuelle non faite (Supabase non configuré dans cet environnement de dev local, pas de session) — à valider après déploiement.

## 12/07/2026 (EDG : nouvelle page Paramètre EDG)

- EDG : nouvelle page Paramètre EDG (`/parametrage-edg`, lien Accueil dans "Outils") pour piloter l'auto-remplissage réalisé des 17 lignes EDG sous Résultat Gestion (loyer, amortissements, redevances...) : mode Fixe (recopie du budget saisi ce mois-ci), Pourcentage (% du CA réalisé du mois), ou Manuel (comportement actuel inchangé, aucune auto-valeur). Configuration globale (pas par mois/année), nouveau segment `edgChargesConfig` répliquant exactement le mécanisme `config2025` existant dans `DataContext.tsx` (storage localStorage dédié, `CloudSnapshot`/`CloudAppState`/segment cloud Supabase/`dirtySegmentsRef`/reset applicatif — `supabaseAppState.ts` et `DataContext.tsx` étendus en parallèle). `EdgMensuel.tsx` fusionne ces valeurs auto avec celles déjà calculées depuis le Suivi Quotidien (mêmes mécanismes `isAutoRealise`/point vert/saisie manuelle prioritaire, aucune clé en commun) ; les 4 autres vues EDG (BudgetEdgAnnuel, RealiseEdgAnneeFiscale, VsBudget, VsN1) non touchées. Clés/labels/valeurs par défaut centralisés dans `src/features/edg/edgChargesConfigDefaults.ts` (partagé par `DataContext` et la nouvelle page). tsc OK, build OK. Vérification visuelle non faite (Supabase non configuré dans cet environnement de dev local, pas de session) — à valider après déploiement.

## 12/07/2026 (EdgMensuel : écart contre budget complet)

- EdgMensuel : la colonne Écart comparait le réalisé à un budget proraté par l'avancement du mois (`réalisé − budget × monthProgress`), ce qui affichait des écarts verts trompeurs en cours de mois (ex. 112k€ réalisés vs 114k€ budgétés lu comme favorable car en avance sur le prorata). Décision produit : `ecart(r, b) = r − b` (budget complet, `monthProgress` conservé uniquement pour le badge "Avancement" du header). '—' affiché : par ligne détail si aucune donnée réalisée (ni saisie manuelle ni auto-calcul) n'existe pour cette clé ; pour les lignes calculées et les cartes KPI si le mois n'a aucune donnée réalisée du tout (aucun jour Suivi Quotidien renseigné et aucune saisie manuelle). Convention de signe/couleur (favorable = vert, défavorable = rouge, `invert` pour les lignes de charges) auditée ligne par ligne, inchangée car déjà correcte. En-tête "ECART BUDGET À DATE" → "ÉCART BUDGET", carte KPI "Écart à date" → "Écart". tsc OK, build OK.

## 12/07/2026 (EdgMensuel : lisibilité visuelle)

- EdgMensuel : ajout d'un bandeau de 5 cartes KPI (C.A. Total HT, Marge Brute, Total Salaires et Charges, Résultat Gestion, E.B.E. — Budget/Réalisé/Écart à date) sous le header, et de 8 bandeaux de section (Coût Matière, Marge, Personnel, Publicité, Frais Généraux d'Exploitation, Frais Généraux d'Occupation, Coût des Immeubles, Résultats et Trésorerie) scindant le mur de ~50 lignes détail en blocs identifiables. Présentation uniquement (JSX/CSS dans EdgMensuel.tsx), aucune donnée/calcul/clé touchés, colonnes Budget/Réalisé/Écart inchangées. Autres vues EDG non concernées. tsc OK, build OK. Vérification visuelle non faite (Supabase non configuré dans cet environnement de dev local, pas de session) — à valider après déploiement.

## 06/07/2026 (fix import Budget EDG : ratio importé au lieu du montant)

- Bug : `detectMonthColumns()` (`edgBudgetImport.ts`) scannait la ligne 5 de gauche à droite et écrasait `columns[month]` à chaque cellule date rencontrée. Or l'en-tête de chaque mois est fusionné sur 2 colonnes (montant € à gauche, ratio % à droite) et ExcelJS renvoie la même date fusionnée pour les deux colonnes — la boucle retenait donc en dernier la colonne ratio au lieu de la colonne montant. Toutes les valeurs de Budget EDG Annuel/Mensuel importées étaient en conséquence des ratios (ex. C.A. TOTAL HT affiché "1" au lieu de "111 825").
- Fix : `columns[month]` n'est plus écrasé une fois trouvé — seule la première colonne (la plus à gauche) portant la date d'un mois est retenue, toute colonne suivante portant la même date fusionnée est ignorée. Un test de non-régression simule la fusion réelle (`sheet.mergeCells`) et vérifie que le montant de la colonne de gauche est bien retourné. 7 tests OK (edgBudgetImport.test.ts), tsc OK, eslint OK, 99 tests OK, build OK.
- **Action requise** : toute donnée de Budget EDG déjà importée avant ce correctif est corrompue (stockée en ratios et non en euros, ex. `edgMensuel.ca_total_ht = "0.42"` au lieu de `"111825.00"`). Un ré-import du classeur Excel (feuille "ANNUEL BUDGET") est nécessaire après déploiement pour purger ces valeurs — l'import réécrit les clés présentes dans la feuille, donc un nouvel import suffit à corriger les mois déjà importés.

## 06/07/2026 (import auto du budget EDG depuis la feuille "ANNUEL BUDGET")

- Nouveau parseur `src/features/dashboard/importHelpers/edgBudgetImport.ts` : `parseEdgBudgetSheet(workbook)` lit la feuille `ANNUEL BUDGET` du classeur V26 (libellés en colonne A, 12 blocs mensuels de 3 colonnes, colonnes détectées dynamiquement via les dates en ligne 5 — aucun pas de colonne hardcodé), mappe les libellés vers les ~52 clés EDG existantes (`ca_total_ht`, `achats_food`, ... `remboursement_capital`) par correspondance de fragment normalisé (accents/casse/ponctuation ignorés, fragment le plus long prioritaire en cas d'ambiguïté), ignore les lignes de total recalculées par l'app. Réutilise `parseHistoricalBudgetCellNumber`/`parseHistoricalBudgetCellDate`/`getHistoricalBudgetCell` de `historicalBudgetImport.ts` sans duplication. Retourne `null` si la feuille est absente ou si aucune colonne mensuelle n'est détectée ; une cellule vide n'ajoute pas de clé (pas de `0` par défaut).
- `DataContext` : ajout de `importEdgBudget(valuesByMonth)` + helper `mergeEdgMensuelBudgetData` (`dataContextUpdateHelpers.ts`) — une seule mise à jour d'état fusionnant `edgMensuel` de chaque mois concerné (clés importées écrasent, saisie manuelle existante sur les autres clés préservée), au lieu d'une boucle `updateEdgMensuel` par cellule.
- Branché dans `handleHistoricalBudgetExcelImport` (`useDashboardImportHandlers.ts`) : après le traitement existant du Suivi Quotidien, `parseEdgBudgetSheet(workbook)` est appelé sur le classeur déjà chargé et, si non-null, importé immédiatement via `importEdgBudget` (pas de preview/validation, contrairement aux jours du Suivi Quotidien — le budget EDG annuel est une donnée indépendante). Feuille absente → import du Suivi Quotidien inchangé, sans erreur.
- 6 tests unitaires (`edgBudgetImport.test.ts`, workbook ExcelJS réel construit en mémoire) : détection feuille absente/insensible casse-espaces, mapping libellé→clé, colonnes par dates, cellules formule `{ result }`, lignes de total ignorées, cellule vide → clé absente. tsc OK, eslint OK (0 erreur), 98 tests OK, build OK.

## 06/07/2026 (fix EDG temps réel à zéro : colonnes dérivées non calculées)

- Les 5 vues EDG (`EdgMensuel`, `BudgetEdgAnnuel`, `RealiseEdgAnneeFiscale`, `VsBudget`, `VsN1`) lisaient `data[m]?.dashboard` brut, qui ne contient que les cellules de saisie — les colonnes dérivées (CA réalisé jour col 21, coûts matière/personnel jour col 58/87, etc.) ne sont calculées que par `computeDashboardData()`, appelé jusqu'ici uniquement dans `Dashboard.tsx` sur une copie jamais persistée. Toutes les agrégations EDG (CA réalisé, avancement, valeurs auto) retournaient donc 0.
- Ajout de `computeMonthDashboard(monthData, month, year)` dans `src/features/edg/edgRealtimeSources.ts` (même pattern que `useRecapAnnuelData`) : reconstruit `buildMonthRows`/`buildDynamicColumns` et appelle `computeDashboardData`, retourne `{}` si le mois n'a pas de dashboard saisi. Les 5 vues passent désormais par cette fonction avant d'agréger.
- Aligné le fallback réalisé auto : les 4 vues annuelles (`BudgetEdgAnnuel`, `RealiseEdgAnneeFiscale`, `VsBudget`, `VsN1`) utilisaient uniquement la saisie manuelle `edgMensuelRealise`, contrairement à `EdgMensuel` qui retombe sur `getAutoRealiseValues` (Suivi Quotidien) si aucune saisie. Les 4 vues appliquent maintenant la même priorité saisie manuelle > auto.
- 2 tests ajoutés à `edgRealtimeSources.test.ts` (calcul des colonnes dérivées, retour `{}` sur mois vide). tsc OK, eslint OK, 92 tests OK, build OK.

## 05/07/2026 (fix navigation mois EDG/Dashboard figée sur l'URL)

- `DashboardRoute` et `EdgMensuelRoute` (`src/router.tsx`) resynchronisaient `selectedMonth` depuis le paramètre d'URL à chaque changement de `selectedMonth` (effet avec `month`/`selectedMonth` en dépendances) — tout clic sur un autre mois dans une sidebar (EDG Mensuel, Dashboard) était immédiatement annulé par cet effet. Corrigé : synchronisation URL → state une seule fois au montage, via une ref capturant le mois initial (`initialMonthRef`), effet dépendant uniquement de `setSelectedMonth` (référence stable). `MonthParamRoute`/`MonthRouteWithSetMonth` n'avaient pas ce défaut (pas d'effet de resynchronisation) — vérifié, rien à corriger dessus.
- tsc OK, eslint OK, build OK. Vérification en direct impossible dans cet environnement (Supabase non configuré, pas de session) — câblage `dashboardData`/clés EDG (`achats_food`, `cout_salaires`, etc.) revérifié par lecture de code, cohérent avec `getAutoRealiseValues`.

## 05/07/2026 (EDG temps réel : fix CA col 21, réalisé auto + hub unifié)

- Fix bug CA réalisé EDG : 5 vues (`EdgMensuel`, `BudgetEdgAnnuel`, `RealiseEdgAnneeFiscale`, `VsBudget`, `VsN1`) sommaient la colonne 24 (VAR % VS N-1, hachurée, jamais remplie) au lieu de la colonne 21 (CA réalisé TOTAL JOUR). Centralisé dans `getCaRealiseMonth` (`src/features/edg/edgRealtimeSources.ts`), importé par les 5 vues — plus de duplication.
- Nouveau module `edgRealtimeSources.ts` (pur, sans React) : agrège le Suivi Quotidien pour l'EDG Mensuel — `getCaRealiseMonth`/`getCaBudgetMonth` (somme jour col 21/3), `getMonthProgress` (avancement du mois pondéré par le budget CA des jours renseignés, fallback ratio jours/mois si budget=0), `getAutoRealiseValues` (achats_food, cout_salaires, entretien_locaux, produits_entretien, pub_locale, contrats_maintenance déduits automatiquement du Suivi Quotidien, en négatif). 8 tests unitaires dédiés.
- EDG Mensuel : la colonne Réalisé se remplit désormais automatiquement depuis le Suivi Quotidien (cellule teintée + pastille "Calculé depuis le Suivi Quotidien"), reste modifiable manuellement (la saisie prime sur l'auto, effacer revient à l'auto) ; badge "Avancement : XX %" à côté du titre du mois ; colonne renommée "ECART BUDGET À DATE" = réalisé − budget × avancement (tiret si avancement nul). Colonne Budget non touchée.
- Navigation fusionnée : `EdgAnnuelTabs` devient le hub unique avec un premier onglet "Mensuel" (EdgMensuel) ; le raccourci Accueil "EdG Mensuel"/"Budget EdG" devient un seul "EDG" ; les routes `/edg-mensuel/:month` et `/budget-edg-annuel` pointent désormais vers ce hub (onglets Mensuel/Budget pré-sélectionnés), `/edg-annuel-tabs` reste la route principale du hub.
- tsc OK, build OK, 90 tests OK.

## 04/07/2026 (fix Frais de Personnel : import historique + ratio semaine)

- Import historique personnel (`getBestHistoricalPayrollValues`) : le fallback de compensation de décalage d'en-tête (offsets `dateRow±1` à `±4`) traversait les lignes "Total Semaine" et retombait sur les valeurs du dernier jour réel, les dupliquant sur les 3 jours suivants quand l'import s'arrêtait avant la fin d'une semaine. `collectHistoricalPayrollOffsetCandidates` s'arrête désormais dès qu'une ligne total (`isHistoricalBudgetTotalRow`) est rencontrée, dans chaque direction. tsc OK, build OK, 81 tests OK.
- Purge des duplications personnel déjà persistées : le reset des colonnes personnel à l'application de l'import ne couvrait que les jours présents dans les previews — un jour sans donnée source (skippé en amont) conservait indéfiniment les valeurs dupliquées d'un ancien import. `resetHistoricalPayrollForMonths` (useDashboardImportHandlers) vide désormais les colonnes personnel de tous les jours des mois importés avant réécriture, dans les deux flux V26 et V25. **Nécessite un ré-import du fichier Excel pour purger les mois touchés.** tsc OK, build OK, 81 tests OK.
- Remise en logique de la section Frais de Personnel (vue complète, lignes semaine/mois) : (1) la ligne TOTAL mois somme désormais les colonnes d'heures par catégorie via `parsePayrollHourForCalculation` comme les lignes semaine (avant : `parseMoneyValue` → 0 ou vide) ; (2) ratios mois Productivité/Frais Personnel % projection (cols 73/74/75) basés sur le CA budgété mois au lieu du CA réalisé, aligné jour/semaine ; (3) écarts au budget NB d'heures et S/C % (cols 91/92, semaine et mois) calculés "à date" via `computeMatchedPayrollEcarts` — seuls les jours avec du réalisé sont comparés à leur projection, plus d'écart type -1232h (réalisé 3 jours vs projection mois complet) ni de 0 parasites sur les semaines vides. Colonne VAR % VS N-1 personnel : non calculable (pas d'heures N-1), reste hachurée. tsc OK, build OK, 82 tests OK.
- Détection ligne "Total Semaine" à libellé formule en erreur : dans les feuilles V26 réelles, le libellé de la ligne total est la formule `"Total Semaine "&WEEKNUM(A16,2)` dont le résultat est en erreur — le texte lu est "Invalid Date" et `isHistoricalBudgetTotalRow` ne détectait pas la ligne, laissant le fallback personnel la traverser et re-dupliquer le dernier jour à chaque import. La détection cherche désormais aussi TOTAL/SEMAINE/CUMUL dans les littéraux entre guillemets des formules des cols 0-5. Vérifié par simulation sur le fichier HIP THILL réel (jours 6-8 juillet n'atteignent plus le 5) + test unitaire. tsc OK, build OK, 82 tests OK.
- Total semaine Frais Personnel Projection : `data[rIdx-73]` (Productivité) et `data[rIdx-74]`/`data[rIdx-75]` (Frais Personnel %) divisaient par `realiseCAW` (CA réalisé semaine, partiel en cours de semaine) au lieu de `budgetCaW` (CA budgété semaine) — incohérent avec le niveau jour qui utilise déjà le budget. Colonnes 76-92 (bloc réalisé/écarts) inchangées, elles utilisent `realiseCAW` à bon droit. tsc OK, build OK, 81 tests OK.

## 03/07/2026 (correctifs reskin vue complète — couleurs par section + transparence scroll)

- Retour utilisateur sur le reskin du jour : le code couleur par section (Frais de Personnel en violet, etc., comme le Récap Annuel) avait disparu — remplacé par un accent unique par onglet — et le scroll vertical laissait voir à travers les en-têtes sticky. Deux correctifs, toujours vue complète uniquement :
  - `src/lib/tableChrome.ts` : ajout de `GROUP_ACCENTS`/`accentForGroup` — palette par groupe alignée sur `SECTIONS` du Récap Annuel (COUT MATIERE #166534, FRAIS DE PERSONNEL PROJECTION/REALISE #9333ea violet, FRAIS GENERAUX #78350f, CONTRAT MENSUALISES/RESULTATS MENSUEL HT #1e3a5f). `DashboardTableHeader.tsx` calcule désormais un `sectionChrome` par groupe/sous-groupe/colonne (au lieu d'un `chrome` unique pour toute la table) ; les groupes Prévisions/Réalisé/Événements gardent l'accent d'onglet via le fallback. Bandeau TOTAL FRAIS GÉNÉRAUX dans `DashboardTableBody.tsx` recoloré avec l'accent Frais Généraux au lieu de l'accent global.
  - `headerBg`/`subHeaderBg`/`totalBg` dans `sectionChrome()` et `strongGradient()` portent maintenant une couche `#ffffff` opaque en second plan (fonds sticky) — le dégradé rgba seul laissait transparaître le contenu qui défile dessous ; bénéficie aussi à RecapAnnuel qui partage le même chrome.
- tsc OK, eslint OK, 81 tests OK, build OK.

## 03/07/2026 (reskin vue complète suivi quotidien)

- Vue complète du suivi quotidien alignée sur l'habillage du Récap Annuel (visuel uniquement, aucun calcul touché) : `tint`/`sectionChrome`/`strongGradient` extraits dans `src/lib/tableChrome.ts` (RecapAnnuel et Dashboard importent désormais le même habillage) ; en-tête 4 niveaux en dégradés teintés par onglet (Prévisions #d97706, Réalisé #1e40af — même palette que le récap), super-sections en dégradé plein, bloc DATE #1C1917 ; colonne DATE sticky en dégradé teinté avec base blanche opaque (anti-transparence au scroll), codes couleur métier conservés (férié/événement/vacances/week-end) ; jour courant et ligne TOTAL mois en accent plein texte blanc ; totaux semaine en tint léger ; bandeau TOTAL FRAIS GÉNÉRAUX en accent. Vues Saisie et Analyse inchangées, récap mail non touché. tsc OK, eslint OK, 81 tests OK, build OK.

## 03/07/2026 (fiabilisation sync Supabase — commit 1e98b67)

- Audit complet puis fiabilisation de la synchronisation Supabase : (1) `saveCloudAppState` ne pousse plus que les snapshots modifiés dans la session (`dirtyMonths` + `dirtySegments`) — un mois localStorage jamais resynchronisé ne peut plus écraser les saisies d'un autre poste ; (2) token de session utilisateur envoyé sur toutes les requêtes `app_state` (policies RLS `to authenticated`) ; (3) RAZ locale provisoire strictement locale (ne vide plus les segments cloud, recharger restaure depuis Supabase) ; (4) flush de la sauvegarde débouncée sur `visibilitychange`/`pagehide` ; (5) `saveNow` attend le flush React avant de capturer le snapshot (imports Excel). tsc OK, eslint OK, 81 tests OK, build OK.
- **À contrôler au prochain déploiement** : la synchro doit répondre avec le token de session — si les policies Supabase en prod diffèrent de `supabase/APP_STATE_SETUP.sql`, rejouer ce script puis supprimer toute policy `anon` restante.
- Dettes connues assumées (à traiter uniquement au fil de l'eau) : chunk `Dashboard` 1,5 Mo (passer exceljs en `import()` dynamique), deps `html2canvas` et `motion` probablement inutilisées, localStorage réécrit en entier à chaque frappe, `ARCHITECTURE.md` racine référence encore `src/types.ts`/`src/utils.ts` disparus.

## 03/07/2026 (fix Ratio Perso/Cuisine Coût Matière)

- RecapAnnuel Coût Matière : Ratio Perso/Ratio Cuisine affichaient toujours +0,00% — `fp(g(40))`/`fp(g(42))` lisaient des colonnes déjà formatées en `"xx%"` que `parseMoneyValue` ne sait pas parser. Remplacé par calcul local `g(39)/ca*100` et `g(41)/ca*100` (mois), sur le modèle de `ratioHT` ; ligne TOTAL idem avec `s(39)/totalCA*100` et `s(41)/totalCA*100` (auparavant `'—'` codé en dur). Seuils couleur ajoutés dans COLS_COUT_MATIERE : `threshold: 1` sur Ratio Perso, `threshold: 0.5` sur Ratio Cuisine (rouge au-dessus, vert en-dessous — mécanisme `threshold` existant, s'applique aussi à la ligne TOTAL). tsc OK, 81 tests OK.

## 30/06/2026 (signColor écarts + tirets Coût Matière)

- RecapAnnuel : (1) ajout `signColor?: boolean` sur ColDef, appliqué aux 6 colonnes écart valeur brute (CA HT + Couverts) — les positifs s'affichent en vert avec badge comme les négatifs ; (2) `getSectionValues` cout_matiere : toutes les valeurs à zéro retournent `—` au lieu de `0,00 €` / `+0.00%`. tsc OK, 81 tests OK.

## 30/06/2026 (isNeg sans unité + accent Frais Personnel violet)

- RecapAnnuel : (1) détection `isNeg` simplifiée en `v.startsWith('-') && v !== '—'` (suppression contrainte `%`/`€`/`h`) dans tbody et tfoot — les écarts numériques bruts de Couverts Restaurant passent en rouge comme CA HT ; (2) `accentBg` de `frais_personnel` changé de `#7c2d12` à `#9333ea`. tsc OK, 81 tests OK.

## 30/06/2026 (Pastille tfoot + fe(coutProj))

- RecapAnnuel : (1) `needsTotalSignal` dans le tfoot déclenche désormais la pastille sur toutes les valeurs rouges/vertes (threshold, invertSign, signe textuel) — `isNeg`/`isPos` remplacés par `color === '#dc2626' || color === '#16a34a'` ; (2) `fe(coutProj)` conditionné par `ca > 0` comme `fmtRatio(ratioProj)` — affiche `—` pour les mois sans données. tsc OK, 81 tests OK.

## 30/06/2026 (Unification style tous onglets)

- RecapAnnuel : suppression de la branche `isBudgetTable` et des 7 constantes `BUDGET_*` — tous les onglets utilisent désormais le même chrome générique basé sur `accentBg`. Pastilles signées conservées. tsc OK, 81 tests OK.

## 30/06/2026 (DATE tbody Budget neutre)

- RecapAnnuel : correction du reskin des tableaux — cellule d'en-tête isolée fusionnée visuellement avec le premier groupe, Budget réaligné sur la même taille/titre que les autres onglets, palette jaune-orangé, totaux +/- en pastilles contrastées ; colonnes et calculs inchangés. tsc OK.

- RecapAnnuel Budget : cellule DATE sticky tbody passe de BUDGET_HEADER_GRADIENT (brun) à fond neutre — blanc/#faf8f5 zebrée, jaune #fef3c7 sur mois courant ; texte #0f172a, borderRight #e7e5e4 ; thead et tfoot inchangés. tsc OK. build OK. 81 tests OK.

## 30/06/2026 (palette dégradé Budget)

- RecapAnnuel Budget : palette dédiée BUDGET_HEADER_GRADIENT (#B8763A→#9A5E28), BUDGET_SUBHEADER_BG (#C98848), BUDGET_TOTAL_GRADIENT (#6B3C14→#B8763A) ; appliqués conditionnellement via activeTab==='budget' sur thead ligne 1, libellés colonnes, DATE sticky tbody et tfoot ; toutes les autres sections inchangées. tsc OK. build OK. 81 tests OK.

## 30/06/2026 (couleur Budget + thead uniforme)

- RecapAnnuel : accentBg Budget #92400e → #d97706 (jaune-orangé) ; ligne 1 thead (DATE + groupes) passe de linear-gradient à accentBg plein uni, bordures rgba(0,0,0,0.15) ; reste du dégradé doux (ligne libellés tint 0.16, DATE sticky, tfoot) inchangé. tsc OK. build OK. 81 tests OK.

## 30/06/2026 (dégradé doux RecapAnnuel)

- RecapAnnuel : fonction tint() locale (hex→rgba) ; thead ligne 1 (DATE + groupes) en linear-gradient 135° tint(accentBg, 0.85→0.65→0.45), texte #0f172a ; ligne libellés en tint(accentBg, 0.16), texte #334155 ; DATE sticky tbody même dégradé (0.30→0.16→#f8fafc, 0.45→0.28→#f1f5f9 mois courant) ; bordures internes via tint ; ACCENT_PALE et paleBg supprimés (inutilisés) ; tfoot conserve accentBg plein. tsc OK. build OK. 81 tests OK.

## 29/06/2026 (palette section RecapAnnuel)

- RecapAnnuel : map ACCENT_PALE par accentBg (6 sections) ; ligne groupes reste accentBg plein ; ligne libellés passe à paleBg + texte #374151 (plus de filter:brightness) ; DATE sticky accentBg uniforme, fontWeight 800 + boxShadow inset blanc sur mois courant ; cellules données blanc/#f8f8f7 zebrées (#f8fafc mois courant) sans aucune couleur colDef.bg. tsc OK. build OK. 81 tests OK.

## 29/06/2026 (couleurs accentBg RecapAnnuel)

- RecapAnnuel : header tableau (DATE th, groupes th, libellés th, tfoot) utilise désormais accentBg/accentColor propre à chaque section au lieu du noir fixe #1C1917 ; libellés colonnes assombris via filter:brightness(0.75) ; cellules tbody uniformisées blanc/#f8f8f7 zebrées (bleu pâle #f0f4ff sur mois courant) sans colDef.bg ; DATE sticky accentBg avec opacity 0.82 sur mois courant ; bordures intérieures en rgba pour s'adapter à toutes les couleurs d'accent. tsc OK. build OK. 81 tests OK.

## 29/06/2026 (corrections visuelles RecapAnnuel)

- RecapAnnuel : (1) fond des cellules de données onglet Budget — alternance blanc/#f4f4f3 par groupe au lieu de BG_BUDG jaune ; (2) hover .rr passe de jaune (#FEF3C7) à indigo (#EEF2FF) ; (3) borderRadius 8 sur le wrapper card + borderCollapse:separate/borderSpacing:0 + coins manuels sur DATE th (top-left), dernier groupe th (top-right), TOTAL td (bottom-left), dernière td tfoot (bottom-right). tsc OK. build OK. 81 tests OK.

## 29/06/2026 (reskin RecapAnnuel maquette stone)

- RecapAnnuel reskin visuel maquette : header fond #1C1917, tabs déplacés en barre blanche séparée (border-bottom amber actif, texte only sans icônes SVG), sélecteur années amber dans le header, bloc droite "Buro Monte" deux lignes ; thead fond #1C1917/#292524 uniforme (plus d'alternance bleue), colonne DATE sticky #1C1917 fond white, données zebra #fff/#FAFAF9 jaune très clair sur mois courant, tfoot #1C1917 avec fallback couleur #D6D3D1 ; footer texte #A8A29E. tsc OK. build OK. 81 tests OK.

## 29/06/2026 (sync N-1 RecapAnnuel)

- RecapAnnuel Frais Personnel VS N-1 : correction tirets chez les autres utilisateurs — le bootstrap Supabase ne chargeait que l'année/mois courant, laissant allData[YEAR-1] vide ; ajout de fetchCloudYearMonths (supabaseAppState) + loadYearFromCloud (DataContext) + useEffect dans RecapAnnuel qui charge les 12 mois N-1 au montage si manquants. tsc OK.

## 29/06/2026 (rendu final RecapAnnuel)

- RecapAnnuel : suppression du donut camembert et de l'import recharts ; bloc budget simplifié en renderTable direct ; conteneur overflow:hidden ; wrapper table overflowX:auto + borderRadius 12 + ombre ; table borderCollapse:separate/width:max-content pour scroll horizontal propre sans compression des colonnes. tsc OK.

## 29/06/2026 (nettoyage RecapAnnuel)

- RecapAnnuel : suppression du LineChart (lineData, CartesianGrid, XAxis, YAxis, Tooltip) ; import recharts réduit à Cell/Pie/PieChart/ResponsiveContainer ; tableau pleine largeur (borderCollapse collapse, width 100%, wrapper width 100%) ; conteneur principal flex-column. tsc OK.

## 29/06/2026 (graphiques Budget)

- RecapAnnuel Budget : deux graphiques recharts ajoutés sous le tableau — LineChart "Évolution du CA cumulé" (cumul + CA mensuel en pointillés) et PieChart donut "Répartition des couverts" (Midi/Soir) avec tuiles % + nb couverts. Affiché uniquement sur l'onglet Budget. tsc OK.

## 29/06/2026

- RecapAnnuel reskin visuel : tabs intégrés dans le header (icônes SVG checkbox, actif #1e40af), pill blanche droite avec CA N-1 ; header tableau — ligne 1 #1e40af, groupes alternance #b4c6e7/#dbeafe, libellés #dbeafe/#1e40af ; colonne DATE sombre (#1e3a5f/#1e40af mois courant) ; tfoot #1e40af fond blanc texte ; AMBER et BG_YELL supprimées. tsc OK.

## 28/06/2026 (import coût matière)

- Import historique V25/V26 coût matière : correction de montants aberrants après import — `parseHistoricalBudgetCellNumber` et `parseHistoricalCostMatterCellNumber` ignorent désormais les cellules de type date (valeur `instanceof Date` ou `{formula, result: Date}`) avant le fallback `cell.text` qui pouvait convertir "01/12/2026 00:00:00.100" en ~10^14 ; garde-fou MAX_SUPPLIER_DAILY_AMOUNT = 500 000 € ajouté sur les deux parseurs. tsc OK.

## 28/06/2026

- RecapAnnuel Coût Matière : 3 bugs corrigés — (1) données fantômes sur mois/semaines vides : week_total et month_total effacent maintenant les cellules quand hasData=false au lieu de conserver les valeurs stales ; (2) CUMUL HT calculé en progressif dans getSectionValues au lieu de lire col 59 (toujours 0) ; (3) Ratio calculé inline (totalHT/caRéalisé) au lieu de lire col 60 (parseMoneyValue échoue sur "xx%"). TOTAL row CUMUL = s(58). tsc OK.

## 27/06/2026

- Écart VS N-1 : appairage des jours par semaine ISO + jour de semaine (au lieu de Nième occurrence dans le mois) ; total semaine calculé par différence des totaux réel/budget vs somme N-1 appairée (au lieu de déduction algébrique) — s'applique aux 4 colonnes : CA réalisé 118/119, couverts réalisés 123/124, CA budget 128/5, couverts budget 129/13. tsc OK.

## 26/06/2026

- RecapAnnuel Réalisé : colonne "VAR vs Budget %" ajoutée après Tendance Annuel dans CA HT et COUVERTS (= cumul écarts / budget annuel, dynamique) — COLS_REALISE passe à 22 colonnes, getSectionValues et getTotalValues à 22 valeurs. tsc OK.
- RecapAnnuel Réalisé CVTS : même disposition que CA HT — 10 colonnes (NB Midi / Écart Midi / NB Soir / Écart Soir / NB Jour / Moy Jour / Écart Jour NB / Écart Jour % / Cumul / Tendance progressive) ; getSectionValues et getTotalValues passent à 20 valeurs. tsc OK.
- RecapAnnuel Réalisé Tendance : logique corrigée — budgetAnnuel + cumul progressif des écarts réalisés (col 22 / col 29-10) jusqu'au mois courant ; mois vides maintiennent le dernier cumul figé ; TOTAL = budget + somme de tous les écarts réalisés. tsc OK.
- RecapAnnuel Réalisé : affichage '—' sur mois vides (ca=0) ; tendanceCA/tendanceCvts calculées (réalisé jan→lastReal + budget pour les mois restants) ; COLS_REALISE passe à 18 colonnes (Tendance Cvts ajoutée en couverts) ; cumul CA corrigé sur caByMonth. tsc OK.
- RecapAnnuel Réalisé : COLS_REALISE restructuré à 17 colonnes (VAE/Midi/Écart Midi/Soir/Écart Soir/Jour/Écart Valeur/Écart %/Cumul/Tendance + 7 couverts) ; getSectionValues et getTotalValues mis à jour (écarts vs budget Midi/Soir/Jour calculés, ecartJourPct protégé si g(3)=0, cumul = somme col 21/29 jan→mois, moyennes pondérées TOTAL). tsc OK.

- RecapAnnuel Réalisé précédent : COLS_REALISE réduit de 25 à 15 colonnes (colonnes vides/redondantes supprimées, ordre Midi/Soir/VAE/Mois) ; getSectionValues et getTotalValues recalculés (cumul = somme col 21 jan→mois, cumul couverts = somme col 29, VAR N-1 protégée si ca=0, moyennes pondérées TOTAL) ; sCvtsMidi/Soir/Jour hors scope supprimées. tsc OK.

## 26/06/2026 (Budget précédent)

- RecapAnnuel Budget : CA_N1_BY_MONTH remplacé par les réalisés 2025 (source feuille "Variation 2025") ; cumul CA et CVTS calculés par somme jan→mois courant (au lieu de getLastDayVal) ; VAR VS N-1 basé sur le CA budget du mois vs CA réalisé N-1 ; ligne TOTAL avec moyennes CVTS pondérées et cumul annuel = totalCaJour. tsc OK.

## 15/06/2026

- Détection des dates journalières import historique : correction de `parseHistoricalBudgetDate` (cellules formule ExcelJS `{formula, result}` non gérées + regex `d`→`\d` cassées). tsc OK.
- Erreur "Failed to fetch dynamically imported module" après redéploiement : `src/main.tsx` recharge la page une fois automatiquement si un chunk obsolète échoue à se charger. tsc OK.
- Correctif duplication du 1er janvier : `useDashboardImportHandlers.ts` ne retient désormais que les cellules de date issues d'une formule Excel (ligne journalière), écartant la date statique d'en-tête de feuille. tsc OK.
- Correctif décalage des données importées : suppression du fallback `rowNumber - 1` / `rowNumber - 2` (couverts/TM/réalisé/personnel) devenu obsolète, lecture directe sur `rowNumber`. tsc OK.
- Import budget historique Excel : lecture de tous les mois du classeur en un seul import. tsc OK.
- Correctif démarques : application sur tous les mois lors de l'import multi-mois. tsc OK.
- Correctif import multi-mois : mois importés marqués comme chargés pour éviter l'écrasement Supabase à la navigation. tsc OK.
- Correctif persistance import : `saveNow` déclenche une sauvegarde Supabase immédiate après confirmation de l'import (le debounce 900ms était annulé si l'utilisateur quittait avant qu'il ne se déclenche). tsc OK.
- Fix bootstrap cloud : `applyCloudState` passe en merger (setAllData fonctionnel) + `cloudBootstrapDoneRef` bloque la sauvegarde auto pendant le bootstrap → données des mois importés conservées au rechargement. tsc OK.
- Import historique Excel format V25 : parseur dédié `historicalV25Import.ts`, handler `handleHistoricalV25ExcelImport`, détection automatique schéma personnel, bouton distinct dans DashboardImportModal. tsc OK.
- Correctif import V25 : suppression filtre isFormulaCell inadapté (dates directes dans V25) + reset complet des colonnes avant récriture pour garantir l'idempotence. tsc OK.
- Correctif parsing V25 : parseHistoricalBudgetNumber extrait désormais le résultat des formules ExcelJS ({ result: number }) avant de tomber sur String(). Corrige CA midi/soir et couverts vides à l'import. tsc OK.
- Correction colonnes import V25 : budget (8/9/10/11), réalisé CA (20/23/27/29), couverts réalisés (42/44), coût matière mapping fixe (cols 67-79), contrats V25 désactivés (montants tous à 0), diagnostic temporaire supprimé. tsc OK.
- FG V25+V26 : remplacement boucle while par itération sur plages de rows fixes [9-15, 18-26, 29-37, 41-48] — suppression de la détection textuelle de fin de box. tsc OK.
- Reset complet des cellules FG avant import (box 0-3, colGroup 0-2, dIdx 0-6) pour éliminer les données corrompues des anciens imports. tsc OK.
- Fix reset FG : borne dIdx corrigée de 6 à 9 pour correspondre au calcul des totaux. tsc OK.
- FG V26 : détection dynamique des offsets de colonnes par recherche de 'DATE' en row 8 (suppression des offsets hardcodés [123,128,133] invalides pour FEV-DEC 26). tsc OK.
- FG : déplacement du reset+écriture dans apply (atomique avec saveNow) — suppression du reset dans handle qui ne persistait pas en base. tsc OK.
- Calcul ECART VS N-1 : correspondance par semaine ISO + jour de semaine, cols 5/13 (budget) et 118/119/123/124 (réalisé CA/couverts). tsc OK.
- Correctif indices cols N-1 prévision : écart CA écrit en col 128 (CA ECART VS N-1 VALEUR) et écart CVTS en col 129 (RESTAURANTS ECART VS N-1 VALEUR) — les deux étaient décalés d'un cran, causant l'affichage de couverts au lieu d'euros. Exclusion et copy-from-last-day mis à jour avec le col 129. Third pass mois total aligné (128/129). Overflow débordement fin de mois : les 6 premiers jours du mois suivant en N-1 sont fusionnés dans nMinus1Data (Dashboard.tsx), avec calcul exact du srcRIdx tenant compte des total-semaine intercalés. tsc OK.
- Matching N-1 : remplacement de l'index "semaine ISO + jour de semaine" par "Nième occurrence du même jour de semaine dans le mois en N-1". Calcul mathématique de la date cible (getN1TargetDate) : 1er jeudi de janvier 2026 → 1er jeudi de janvier 2025 ; 5ème samedi de janvier 2026 → 1er février 2025 (débordement naturel). Index par clé YYYY-M-D. S'applique aux prévisions (budget) et réalisé (CA/couverts). tsc OK.
- Correction lint prefer-const Dashboard.tsx L365 (mergedCellData let → const). lint + build OK.
- Correction test sentinelle dashboardModel.test.ts : toHaveLength 140→144 (4 colonnes écart ajoutées). 81 tests passent.
- Refactor colonnes ECART section réalisée + fix doublon + écarts € prévision : dashboardColumns = 144 entrées (indices 0–143). Doublon APPRENTI supprimé (ex-index 139). Indices finaux : 139 = ECART BUDGET CUMUL €, 140 = ECART N-1 JOUR €, 141 = ECART N-1 JOUR % (hatched), 142 = ECART BUDGET CVTS CUMUL NB ; fantômes 143/144 = cumulN1CA/Cvts. First pass : cols 127 (CA ECART € budget vs N-1) et 128 (CVTS ECART € budget vs N-1) désormais calculés ; cols 5/13 recalculés aussi. Second/third pass : exclusion [139,140,142] + copie forEach depuis dernier jour [118,119,121,123,124,127,128,139,140,141,142]. Third pass : cols 127/128/5/13 du mois calculés depuis fantômes 143/144 du dernier jour. tsc OK.
- Capture mail : supersampling ×2 + downsample → PNG 620px net (texte antialiasé).
- Capture mail : HTML clipboard testé et abandonné (Outlook dépouille les styles). PNG supersampling ×2 conservé comme solution finale.
- RecapAnnuel : lecture des totaux depuis la ligne `month_total` calculée par `computeDashboardData` (via `useRecapAnnuelData`) au lieu de la somme brute jour/jour ; `buildMonthRows` extrait dans `dashboardRows.ts` et réutilisé par Dashboard.tsx. tsc OK.
- RecapAnnuel refonte complète : sélecteur d'année (YEAR-1/YEAR/YEAR+1) dans le header via `setSelectedYear` ; colonnes limonade supprimées (budget 18→14 cols, réalisé sans COUVERTS LIMONADE) ; `getSectionValues`/`getTotalValues` rebranchés sur indices réels de `dashboardColumns.ts` ; `getFgTotal(mi)` branché pour le total FG hors contrat ; sous-catégories FG marquées `'—'` (TODO brancher par catégorie). tsc OK.
- RecapAnnuel correctifs mapping : réalisé 27→25 cols (CA HT Limo + Ecart Budget Limo supprimés) ; mapping `getSectionValues` réalisé corrigé (col 21 = CA total jour, col 22 = écart budget, varP calc local) ; couverts arrondis via `Math.round` ; `fmtHeures` (HH:MM) pour les colonnes heures FP/FG ; `getRaw` ajouté à `useRecapAnnuelData` pour lire les valeurs brutes string (%, ratios) sans passage par `parseMoneyValue` ; FP section dynamique selon schéma personnel (`global` 22 cols avec indices 130-134/135-139 vs `cuisine_salle` 32 cols 62-71/77-86). tsc OK.
- RecapAnnuel budget : VAE supprimée (donnée réalisée, hors Budget) → 14→13 cols ; `getLastDayVal` ajouté à `useRecapAnnuelData` (lit le dernier jour-type pour les cumuls progressifs cols 4 et 12) ; moyennes CVTS calculées CA÷NB au lieu d'être lues depuis `month_total` ; VAR N-1 branché sur `varP` local (CA_N1_BY_MONTH) au lieu de col 5/13 qui sont nulles sur `month_total` ; ligne TOTAL recalculée CA annuel÷couverts annuels. tsc OK.
- Modale ANCV Papier multi-lignes : `AncvEntry` ajouté dans `dataTypes.ts` + champ `lignes?: AncvEntry[]` dans `DayDataAncvPapiers` ; `updateAncvLigne` dans DataContext (recalcule `montant_total`/`nombre_ancv` automatiquement) ; `AncvPapierModal.tsx` refaite avec 8 lignes valeur+nombre (même pattern que TrPapierModal) ; chaîne de props Dashboard→DashboardDailyEntry→DashboardCaisseView mise à jour. lint + 81 tests + build OK.
- Correctif crash "x.replace is not a function" ANCV papier : `ancv?.montant_total` (number) passé en string brut à `parseCaisseNumber` → enveloppé dans `reelStr()` dans l'appel `renderRealCaisseControl`. tsc OK.
- Fix CurrencyInput décimal SaisieTR + modales TR/ANCV papier (saisie quotidienne) : draft local dans CurrencyInput préserve "5." en cours de frappe (SaisieTR.tsx et TrPapierModal.tsx) ; AncvPapierModal.tsx créée (montant + nombre ANCV) ; clic label "ANCV papier" et "TR papier" dans DashboardCaisseView ouvre la modale correspondante. lint + 81 tests + build OK.
- Modale TR Papier (saisie quotidienne) : clic sur le label "TR papier" dans DashboardCaisseView ouvre TrPapierModal — 4 colonnes (Edenred/Bimpli/Pluxee/Up), 8 lignes valeur+nombre par colonne, total en temps réel, persistance immédiate via updateSaisieTR, bouton Valider/✕. Le champ réel affiche le montant calculé. lint + 81 tests + build OK.
- Nettoyage structurel : `src/types.ts` fusionné dans `src/types/dataTypes.ts` ; `src/utils.ts` → `src/lib/utils.ts` ; `src/personnelSalaryImport.ts` → `src/features/dashboard/importHelpers/personnelSalaryImport.ts` ; `src/accountingConfig.ts` → `src/features/comptabilite/accountingConfig.ts` ; `src/caisseRecapPeriodeParser.ts` → `src/features/caisse/caisseRecapPeriodeParser.ts`. Tous les imports mis à jour. lint + 81 tests + build OK.

---

## État technique au 09/06/2026

- Build Vercel : READY sur `main`. `tsc --noEmit` sans erreur. 68 tests Vitest passent.
- ESLint `no-explicit-any` : `warn` (actif). Zéro `any` dans le code actuel.
- Sécurité : voir `docs/SECURITE_DEPENDANCES.md`. CVEs résiduelles sans correctif disponible (vite, dompurify transitif) — aucune action immédiate requise.
- `Dashboard.tsx` : 1 139 lignes. Orchestrateur pur — voir règle Dashboard dans `AGENTS.md` et `src/features/dashboard/ARCHITECTURE.md`.

---

## Architecture en place

```
src/
  features/
    dashboard/      ← hooks/, components/, importHelpers/
                       dashboardCalculations.ts, dashboardColumns.ts
                       dashboardStaticConfig.ts, dashboardTypes.ts
    caisse/         ← CbNepting, Especes, Conecs, AncvPapiers, SaisieTR,
                       VisuTRPapiers, Sunday, Uber, AmexAncv, Deliveroo,
                       ClickCollect, RemiseTR, SaisieTheorique
    edg/            ← EdgMensuel, BudgetEdgAnnuel, EdgAnnuelTabs,
                       RealiseEdgAnneeFiscale, VsBudget, VsN1,
                       RecapAnnuel, SyntheseCA, Reporting
    salaires/       ← ConfigSalaires, CalculetteSalaires,
                       ConfigurationChiffre2025, VisuelVacances
    comptabilite/   ← ExportComptable, ParametrageComptable, BilanSynthese
    facturation/    ← FactureDevis, MiseEnPaiement, DepensesPetiteCaisse
  pages/            ← Home, DashboardAnalysisView
  components/       ← CanalSaisie, CurrencyInput
  contexts/         ← DataContext (provider + useData)
  types/            ← dataTypes.ts (tous les types métier)
  lib/              ← money, formatters, constants, browserStorage, suiviPermissions
  services/         ← supabaseAppState, supabaseAuth
```

---

## Règles actives

**Monnaie** : stocker en `number`, parser avec `parseMoneyValue()`, afficher avec `formatEuro()`.
**Types** : nouveaux types métier → `src/types/dataTypes.ts` uniquement.
**Utilitaires** : importer depuis `src/lib/`, ne jamais redéfinir localement.
**Dashboard** : pas de logique ajoutée directement — hooks ou sous-composants uniquement.
**Doc** : supprimer les sections qui ne décrivent que de l'historique terminé.
**Anti-gonflement** : factoriser au moment où on touche le code concerné, jamais en chantier isolé ; nouvelle page = modèle existant (`CanalSaisie` pour les canaux de caisse) ; fichier > ~500 lignes lors d'une modif → extraire dans le même commit. Détails dans `AGENTS.md`.
**Sync cloud** : toute nouvelle donnée persistée passe par `updateDataForYear(month, ...)` ou marque son segment dirty, sinon elle ne sera jamais poussée vers Supabase. Ne jamais réintroduire de sauvegarde de l'état complet. Détails dans `AGENTS.md` et `docs/SUPABASE_SYNC.md`.

---

## Fonctionnalités en place

- Auth Supabase globale via `AuthGate.tsx`. Détails : `docs/AUTHENTIFICATION.md`.
- Sync Supabase par segments mensuels. Détails : `docs/SUPABASE_SYNC.md`.
- Import caisse PDF. Détails : `docs/IMPORT_CAISSE.md`.
- Import historique Excel (budget, réalisé, coût matière). Détails : `docs/IMPORT_HISTORIQUE_EXCEL.md`.
- Export comptable CSV. Détails : `docs/ECRITURES_COMPTABLES.md`.
- Gestion utilisateurs (`/#/utilisateurs`). Détails : `docs/AUTHENTIFICATION.md`.
- Accueil avec KPIs, météo Thillois, sélection de période. Détails : `docs/ACCUEIL.md`.
- Synthèse CA avec maintien du mois par route. Détails : `docs/SYNTHESE_CA.md`.

---

## Points d'attention actifs

Import historique personnel : correction des regex `\d` cassées, lecture des cellules `Date`/timedelta (semaine 5+) et des chaînes décimales `"H.MM"`, ajout du schéma `global` (5 colonnes, cols 130-139) en plus de `cuisine_salle` (10 colonnes, cols 62-71/77-86), détection automatique du schéma par mois via `personnelSchema`. tsc OK.

L'appli sera multi-site (~6 sites) : aucune logique codée en dur par site ou par mois.

**Invitation email utilisateur** : retirée temporairement. Le lien Supabase pointe vers localhost
(projet partagé avec Gestion Commandes). Ne pas modifier `Site URL` Supabase sans vérifier
l'impact sur Gestion Commandes.

**Tuile S/C accueil** : doit lire les valeurs consolidées de la vue complète du suivi quotidien,
ne pas recalculer localement les taux salariaux.
