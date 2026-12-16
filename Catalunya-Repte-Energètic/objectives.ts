import { DifficultyLevel, EnergySource, GameState, LegislativeObjective } from './types';

const getNewPlants = (initialState: GameState, currentState: GameState) =>
    currentState.powerPlants.filter(
        p => p.constructionStartTurn !== -1 && !p.isDecommissioned && !initialState.powerPlants.some(ip => ip.id === p.id)
    );

const getAddedCapacityByType = (initialState: GameState, currentState: GameState, types: EnergySource[]) => {
    const initialCap = initialState.powerPlants
        .filter(p => types.includes(p.type) && !p.isDecommissioned)
        .reduce((acc, p) => acc + p.capacity, 0);
    const currentCap = currentState.powerPlants
        .filter(p => types.includes(p.type) && !p.isDecommissioned)
        .reduce((acc, p) => acc + p.capacity, 0);
    return Math.max(0, currentCap - initialCap);
};

const RENEWABLE_TYPES = [
    EnergySource.Solar,
    EnergySource.Wind,
    EnergySource.Hydro,
    EnergySource.Biofuel,
    EnergySource.EolicaMarina,
    EnergySource.Termosolar,
];

export const LEGISLATIVE_OBJECTIVES: LegislativeObjective[] = [
    // ==================== EASY (16 objectius) ====================
    {
        id: 'easy_solar_400',
        title: 'Impuls Solar Inicial',
        description: 'Afegeix almenys 400 MW nous de capacitat Solar fotovoltaica.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, [EnergySource.Solar]);
            return { completed: added >= 400, progressText: `${added} / 400 MW` };
        },
    },
    {
        id: 'easy_wind_500',
        title: 'Força del Vent',
        description: 'Afegeix almenys 500 MW nous de capacitat Eòlica terrestre.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, [EnergySource.Wind]);
            return { completed: added >= 500, progressText: `${added} / 500 MW` };
        },
    },
    {
        id: 'easy_renewable_800',
        title: 'Primers Passos Verds',
        description: 'Amplia la xarxa amb almenys 800 MW nous d’energies renovables.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, RENEWABLE_TYPES);
            return { completed: added >= 800, progressText: `${added} / 800 MW` };
        },
    },
    {
        id: 'easy_renewable_1200',
        title: 'Desplegament Renovable',
        description: 'Aconsegueix 1.200 MW nous de potència renovable instal·lada.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.9,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, RENEWABLE_TYPES);
            return { completed: added >= 1200, progressText: `${added} / 1.200 MW` };
        },
    },
    {
        id: 'easy_budget_8000',
        title: 'Tresoreria Sanejada',
        description: 'Mantén o finalitza amb un pressupost igual o superior a 8.000 M€.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (_init, curr) => ({
            completed: curr.budget >= 8000,
            progressText: `${Math.round(curr.budget).toLocaleString()} / 8.000 M€`,
        }),
    },
    {
        id: 'easy_budget_10000',
        title: 'Superàvit de Gestió',
        description: 'Acaba el mandat amb almenys 10.000 M€ a les arques públiques.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.9,
        evaluate: (_init, curr) => ({
            completed: curr.budget >= 10000,
            progressText: `${Math.round(curr.budget).toLocaleString()} / 10.000 M€`,
        }),
    },
    {
        id: 'easy_approval_65',
        title: 'Govern de Consens',
        description: 'Aconsegueix una aprovació mitjana global del 65% o superior.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (_init, curr) => ({
            completed: curr.overallApproval >= 65,
            progressText: `${curr.overallApproval.toFixed(0)}% / 65%`,
        }),
    },
    {
        id: 'easy_citizen_70',
        title: 'Suport Ciutadà',
        description: 'Aconsegueix un 70% d’aprovació entre la Ciutadania.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (_init, curr) => ({
            completed: curr.approvalRatings.citizen >= 70,
            progressText: `${curr.approvalRatings.citizen.toFixed(0)}% / 70%`,
        }),
    },
    {
        id: 'easy_eco_70',
        title: 'Pacte Verd Social',
        description: 'Assoleix un 70% d’aprovació del sector Ecologista.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (_init, curr) => ({
            completed: curr.approvalRatings.environmentalist >= 70,
            progressText: `${curr.approvalRatings.environmentalist.toFixed(0)}% / 70%`,
        }),
    },
    {
        id: 'easy_business_65',
        title: 'Confiança Empresarial',
        description: 'Mantén o supera el 65% d’aprovació de l’Empresariat.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (_init, curr) => ({
            completed: curr.approvalRatings.business >= 65,
            progressText: `${curr.approvalRatings.business.toFixed(0)}% / 65%`,
        }),
    },
    {
        id: 'easy_no_deficit_end',
        title: 'Llums Encesos',
        description: 'Assegura que al final del mandat no hi hagi dèficit energètic (0 MW).',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (_init, curr) => ({
            completed: curr.energyDeficit <= 0,
            progressText: curr.energyDeficit <= 0 ? 'Sense dèficit' : `Dèficit actual: ${Math.round(curr.energyDeficit)} MW`,
        }),
    },
    {
        id: 'easy_2_plants',
        title: 'Constructor Novell',
        description: 'Construeix almenys 2 noves centrals elèctriques de qualsevol tipus.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (init, curr) => {
            const count = getNewPlants(init, curr).length;
            return { completed: count >= 2, progressText: `${count} / 2 centrals` };
        },
    },
    {
        id: 'easy_3_plants',
        title: 'Expansió de la Xarxa',
        description: 'Construeix almenys 3 noves centrals elèctriques durant el mandat.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.9,
        evaluate: (init, curr) => {
            const count = getNewPlants(init, curr).length;
            return { completed: count >= 3, progressText: `${count} / 3 centrals` };
        },
    },
    {
        id: 'easy_biofuel_100',
        title: 'Energia Forestal',
        description: 'Incorpora almenys 100 MW nous de Biocombustible / Biomassa.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, [EnergySource.Biofuel]);
            return { completed: added >= 100, progressText: `${added} / 100 MW` };
        },
    },
    {
        id: 'easy_no_new_fossil',
        title: 'Sense Més Gas',
        description: 'Completa el mandat sense construir cap nova central de Combustibles Fòssils.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (init, curr) => {
            const addedFossil = getAddedCapacityByType(init, curr, [EnergySource.Fossil]);
            return { completed: addedFossil === 0, progressText: addedFossil === 0 ? '0 MW fòssils nous' : `Afegits: ${addedFossil} MW` };
        },
    },
    {
        id: 'easy_co2_stable',
        title: 'Control d’Emissions',
        description: 'Evita que les emissions de CO₂ superin les del començament de la legislatura.',
        difficulty: DifficultyLevel.Easy,
        bonusScore: 0.8,
        evaluate: (init, curr) => ({
            completed: curr.co2Emissions <= init.co2Emissions,
            progressText: `${Math.round(curr.co2Emissions)} / ≤${Math.round(init.co2Emissions)} t`,
        }),
    },

    // ==================== MEDIUM (17 objectius) ====================
    {
        id: 'med_solar_800',
        title: 'Revolució Fotovoltaica',
        description: 'Instal·la almenys 800 MW nous d’energia Solar.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, [EnergySource.Solar]);
            return { completed: added >= 800, progressText: `${added} / 800 MW` };
        },
    },
    {
        id: 'med_wind_1000',
        title: 'Corredor Eòlic',
        description: 'Instal·la almenys 1.000 MW nous d’energia Eòlica terrestre.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, [EnergySource.Wind]);
            return { completed: added >= 1000, progressText: `${added} / 1.000 MW` };
        },
    },
    {
        id: 'med_renewable_2000',
        title: 'Transició Sòlida',
        description: 'Afegeix com a mínim 2.000 MW nous de potència renovable.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, RENEWABLE_TYPES);
            return { completed: added >= 2000, progressText: `${added} / 2.000 MW` };
        },
    },
    {
        id: 'med_plater_policy',
        title: 'Ordenació del Territori',
        description: 'Aprova al Parlament la llei del PLATER (Pla Territorial Sectorial).',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (_init, curr) => {
            const active = curr.policies.some(p => p.policyId === 'plater_plan' && p.status === 'active');
            return { completed: active, progressText: active ? 'PLATER aprovat ✓' : 'Pendent d’aprovar' };
        },
    },
    {
        id: 'med_3_policies',
        title: 'Legislador Actiu',
        description: 'Aconsegueix aprovar almenys 3 polítiques públiques al Parlament.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (_init, curr) => {
            const count = curr.policies.filter(p => p.status === 'active').length;
            return { completed: count >= 3, progressText: `${count} / 3 lleis` };
        },
    },
    {
        id: 'med_4_policies',
        title: 'Pacte Parlamentari',
        description: 'Aconsegueix aprovar almenys 4 polítiques públiques al Parlament.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.1,
        evaluate: (_init, curr) => {
            const count = curr.policies.filter(p => p.status === 'active').length;
            return { completed: count >= 4, progressText: `${count} / 4 lleis` };
        },
    },
    {
        id: 'med_co2_minus_25',
        title: 'Descarbonització Real',
        description: 'Redueix les emissions de CO₂ almenys un 25% respecte a l’inici.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (init, curr) => {
            const ratio = (init.co2Emissions - curr.co2Emissions) / (init.co2Emissions || 1);
            const pct = Math.round(ratio * 100);
            return { completed: ratio >= 0.25, progressText: `${pct}% / 25% reducció` };
        },
    },
    {
        id: 'med_co2_minus_40',
        title: 'Objectiu Climàtic 2030',
        description: 'Redueix les emissions de CO₂ almenys un 40% respecte a l’inici.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.1,
        evaluate: (init, curr) => {
            const ratio = (init.co2Emissions - curr.co2Emissions) / (init.co2Emissions || 1);
            const pct = Math.round(ratio * 100);
            return { completed: ratio >= 0.4, progressText: `${pct}% / 40% reducció` };
        },
    },
    {
        id: 'med_sovereignty_10',
        title: 'Sobirania Sostenible',
        description: 'Aconsegueix com a mínim 10 trimestres sense dèficit energètic.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (_init, _curr, history) => {
            const ok = history.filter(h => h.energyDeficit <= 0).length;
            return { completed: ok >= 10, progressText: `${ok} / 10 trimestres` };
        },
    },
    {
        id: 'med_budget_6000',
        title: 'Equilibri Financer',
        description: 'Acaba el mandat amb un pressupost mínim de 6.000 M€.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (_init, curr) => ({
            completed: curr.budget >= 6000,
            progressText: `${Math.round(curr.budget).toLocaleString()} / 6.000 M€`,
        }),
    },
    {
        id: 'med_all_sectors_50',
        title: 'Pau Social Total',
        description: 'Mantén tots 4 actors socials igual o per sobre del 50% al final.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (_init, curr) => {
            const r = curr.approvalRatings;
            const min = Math.min(r.citizen, r.business, r.political, r.environmentalist);
            return { completed: min >= 50, progressText: `Mínim actual: ${min.toFixed(0)}% / 50%` };
        },
    },
    {
        id: 'med_overall_70',
        title: 'Conseller/a Popular',
        description: 'Arriba a una aprovació mitjana global del 70% o més.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (_init, curr) => ({
            completed: curr.overallApproval >= 70,
            progressText: `${curr.overallApproval.toFixed(0)}% / 70%`,
        }),
    },
    {
        id: 'med_offshore_wind',
        title: 'Horitzó Marí',
        description: 'Desbloqueja i construeix almenys una central d’Eòlica Marina.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.1,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, [EnergySource.EolicaMarina]);
            return { completed: added > 0, progressText: added > 0 ? `${added} MW instal·lats ✓` : '0 MW instal·lats' };
        },
    },
    {
        id: 'med_termosolar',
        title: 'Calor Solar Concentrada',
        description: 'Desbloqueja i construeix almenys una central Termosolar.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.1,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, [EnergySource.Termosolar]);
            return { completed: added > 0, progressText: added > 0 ? `${added} MW instal·lats ✓` : '0 MW instal·lats' };
        },
    },
    {
        id: 'med_hydro_700',
        title: 'Emmagatzematge Hidràulic',
        description: 'Amplia la capacitat Hidràulica en almenys 700 MW nous.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, [EnergySource.Hydro]);
            return { completed: added >= 700, progressText: `${added} / 700 MW` };
        },
    },
    {
        id: 'med_demand_cut_400',
        title: 'Eficiència Estructural',
        description: 'Redueix la demanda base del país en almenys 400 MW respecte a l’inici.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (init, curr) => {
            const cut = Math.max(0, init.baseDemand - curr.baseDemand);
            return { completed: cut >= 400, progressText: `${Math.round(cut)} / 400 MW` };
        },
    },
    {
        id: 'med_diverse_3_tech',
        title: 'Mix Diversificat',
        description: 'Construeix centrals noves d’almenys 3 tecnologies diferents.',
        difficulty: DifficultyLevel.Medium,
        bonusScore: 1.0,
        evaluate: (init, curr) => {
            const types = new Set(getNewPlants(init, curr).map(p => p.type));
            return { completed: types.size >= 3, progressText: `${types.size} / 3 tecnologies` };
        },
    },

    // ==================== HARD (17 objectius) ====================
    {
        id: 'hard_renewable_2800',
        title: 'Potència Verda Màxima',
        description: 'Afegeix almenys 2.800 MW nous d’energies renovables en plena crisi.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, RENEWABLE_TYPES);
            return { completed: added >= 2800, progressText: `${added} / 2.800 MW` };
        },
    },
    {
        id: 'hard_solar_1200',
        title: 'Catalunya Solar',
        description: 'Afegeix almenys 1.200 MW nous d’energia Solar fotovoltaica.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, [EnergySource.Solar]);
            return { completed: added >= 1200, progressText: `${added} / 1.200 MW` };
        },
    },
    {
        id: 'hard_wind_1500',
        title: 'Capital Eòlica',
        description: 'Afegeix almenys 1.500 MW nous d’Eòlica terrestre i/o marina.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (init, curr) => {
            const added = getAddedCapacityByType(init, curr, [EnergySource.Wind, EnergySource.EolicaMarina]);
            return { completed: added >= 1500, progressText: `${added} / 1.500 MW` };
        },
    },
    {
        id: 'hard_co2_minus_60',
        title: 'Neutralitat Accelerada',
        description: 'Redueix les emissions de CO₂ en almenys un 60% respecte a l’inici.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (init, curr) => {
            const ratio = (init.co2Emissions - curr.co2Emissions) / (init.co2Emissions || 1);
            return { completed: ratio >= 0.6, progressText: `${Math.round(ratio * 100)}% / 60%` };
        },
    },
    {
        id: 'hard_zero_fossil_active',
        title: 'Apagada Fòssil',
        description: 'Acaba el mandat sense cap central de Combustibles Fòssils activa ni produint CO₂.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (_init, curr) => {
            const activeFossil = curr.powerPlants.filter(p => p.type === EnergySource.Fossil && p.isActive && !p.isDecommissioned && p.outputPercentage > 0).length;
            return { completed: activeFossil === 0, progressText: activeFossil === 0 ? '0 centrals fòssils actives ✓' : `${activeFossil} actives` };
        },
    },
    {
        id: 'hard_sovereignty_12',
        title: 'Sobirania Quasi Total',
        description: 'Mantén almenys 12 trimestres sense dèficit energètic.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (_init, _curr, history) => {
            const ok = history.filter(h => h.energyDeficit <= 0).length;
            return { completed: ok >= 12, progressText: `${ok} / 12 trimestres` };
        },
    },
    {
        id: 'hard_5_policies',
        title: 'Arquitecte Legislatiu',
        description: 'Aprova almenys 5 polítiques públiques al Parlament.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (_init, curr) => {
            const count = curr.policies.filter(p => p.status === 'active').length;
            return { completed: count >= 5, progressText: `${count} / 5 lleis` };
        },
    },
    {
        id: 'hard_all_sectors_60',
        title: 'Consens Històric',
        description: 'Acaba amb els 4 sectors socials igual o per sobre del 60%.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (_init, curr) => {
            const r = curr.approvalRatings;
            const min = Math.min(r.citizen, r.business, r.political, r.environmentalist);
            return { completed: min >= 60, progressText: `Mínim actual: ${min.toFixed(0)}% / 60%` };
        },
    },
    {
        id: 'hard_overall_75',
        title: 'Lideratge Incontestable',
        description: 'Assoleix una aprovació mitjana global del 75% o més.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (_init, curr) => ({
            completed: curr.overallApproval >= 75,
            progressText: `${curr.overallApproval.toFixed(0)}% / 75%`,
        }),
    },
    {
        id: 'hard_budget_9000',
        title: 'Fortalesa Fiscal',
        description: 'Acaba el mandat amb almenys 9.000 M€ de pressupost.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (_init, curr) => ({
            completed: curr.budget >= 9000,
            progressText: `${Math.round(curr.budget).toLocaleString()} / 9.000 M€`,
        }),
    },
    {
        id: 'hard_demand_cut_600',
        title: 'Estalvi Màxim',
        description: 'Redueix la demanda base en almenys 600 MW mitjançant polítiques i esdeveniments.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (init, curr) => {
            const cut = Math.max(0, init.baseDemand - curr.baseDemand);
            return { completed: cut >= 600, progressText: `${Math.round(cut)} / 600 MW` };
        },
    },
    {
        id: 'hard_marine_and_thermosolar',
        title: 'Pioner Tecnològic',
        description: 'Construeix tant Eòlica Marina com Termosolar en una mateixa legislatura.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (init, curr) => {
            const marine = getAddedCapacityByType(init, curr, [EnergySource.EolicaMarina]) > 0;
            const thermo = getAddedCapacityByType(init, curr, [EnergySource.Termosolar]) > 0;
            return {
                completed: marine && thermo,
                progressText: `Marina: ${marine ? '✓' : '✗'} · Termosolar: ${thermo ? '✓' : '✗'}`,
            };
        },
    },
    {
        id: 'hard_surplus_500',
        title: 'Exportador Net d’Energia',
        description: 'Acaba el mandat produint almenys 500 MW per sobre de la demanda.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (_init, curr) => {
            const surplus = curr.totalProduction - curr.totalDemand;
            return { completed: surplus >= 500, progressText: `${Math.round(surplus)} / +500 MW` };
        },
    },
    {
        id: 'hard_6_new_plants',
        title: 'Reindustrialització Verda',
        description: 'Construeix almenys 6 centrals noves no fòssils durant la legislatura.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (init, curr) => {
            const count = getNewPlants(init, curr).filter(p => p.type !== EnergySource.Fossil).length;
            return { completed: count >= 6, progressText: `${count} / 6 centrals` };
        },
    },
    {
        id: 'hard_diverse_4_tech',
        title: 'Ecosistema Energètic',
        description: 'Construeix centrals noves d’almenys 4 tecnologies diferents.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (init, curr) => {
            const types = new Set(getNewPlants(init, curr).map(p => p.type));
            return { completed: types.size >= 4, progressText: `${types.size} / 4 tecnologies` };
        },
    },
    {
        id: 'hard_no_crises',
        title: 'Navegant en Tempesta',
        description: 'Completa el mandat sense activar cap esdeveniment de crisi sectorial (<25%).',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (_init, curr) => {
            const anyCrisis = curr.hasTriggeredBusinessCrisis || curr.hasTriggeredCitizenCrisis || curr.hasTriggeredEnvironmentalistCrisis || curr.hasTriggeredPoliticalCrisis;
            return { completed: !anyCrisis, progressText: anyCrisis ? 'Crisi activada ✗' : 'Sense crisis ✓' };
        },
    },
    {
        id: 'hard_tax_850',
        title: 'Economia Circular Sòlida',
        description: 'Augmenta els ingressos fiscals per torn fins a almenys 900 M€/trimestre.',
        difficulty: DifficultyLevel.Hard,
        bonusScore: 1.2,
        evaluate: (_init, curr) => ({
            completed: curr.taxRevenuePerTurn >= 900,
            progressText: `${curr.taxRevenuePerTurn} / 900 M€`,
        }),
    },
];

export const getObjectiveById = (id?: string): LegislativeObjective | undefined =>
    id ? LEGISLATIVE_OBJECTIVES.find(o => o.id === id) : undefined;
