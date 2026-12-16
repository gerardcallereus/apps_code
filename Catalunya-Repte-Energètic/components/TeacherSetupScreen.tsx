import React, { useState } from 'react';
import { ClassroomConfig, CustomRules, DifficultyLevel } from '../types';
import {
    APPROVAL_LOSS_THRESHOLD,
    BASE_MARKET_PRICE_PER_MW,
    REACTIVE_APPROVAL_THRESHOLD,
    TAX_REVENUE_PER_TURN,
} from '../constants';
import { generateRoomCode, generateSeed } from '../services/classroomService';

interface TeacherSetupScreenProps {
    onCreateRoom: (config: ClassroomConfig) => void;
    onBack: () => void;
}

const COMMON_EXTENDED_DEFAULTS = {
    marketPricePerMW: BASE_MARKET_PRICE_PER_MW,
    importEnergyPriceMultiplier: 1.5,
    surplusSalePriceMultiplier: 0.5,
    recurrentUpkeep: 0,
    hydroModifier: 1.0,
    enableClimateEvents: true,
    enableSeasonalDemand: true,
    approvalLossThreshold: APPROVAL_LOSS_THRESHOLD,
    reactiveApprovalThreshold: REACTIVE_APPROVAL_THRESHOLD,
    enableAirportEvent: true,
    enableRandomEvents: true,
    allowMultipleBuildsPerTurn: false,
    displayedPoliciesCount: 6,
    policySuccessBonus: 0,
    enableObjectives: true,
    startWithNuclearShutdown: false,
    renewableCostMultiplier: 1.0,
};

const PRESET_RULES: Record<DifficultyLevel, CustomRules> = {
    [DifficultyLevel.Easy]: {
        ...COMMON_EXTENDED_DEFAULTS,
        budget: 16250,
        baseDemand: 6300,
        initialApproval: 75,
        taxRevenuePerTurn: TAX_REVENUE_PER_TURN,
        penaltyMultiplier: 0.7,
        maxTurns: 16,
        allowPolicies: false,
        allowPlantSizeChoice: false,
        allowAdvancedTech: false,
        breakdownChance: 0.05,
        maxBreakdowns: 1,
    },
    [DifficultyLevel.Medium]: {
        ...COMMON_EXTENDED_DEFAULTS,
        budget: 13000,
        baseDemand: 6300,
        initialApproval: 60,
        taxRevenuePerTurn: TAX_REVENUE_PER_TURN,
        penaltyMultiplier: 0.9,
        maxTurns: 16,
        allowPolicies: true,
        allowPlantSizeChoice: true,
        allowAdvancedTech: false,
        breakdownChance: 0.08,
        maxBreakdowns: 2,
    },
    [DifficultyLevel.Hard]: {
        ...COMMON_EXTENDED_DEFAULTS,
        budget: 11050,
        baseDemand: 6615,
        initialApproval: 45,
        taxRevenuePerTurn: TAX_REVENUE_PER_TURN,
        penaltyMultiplier: 1.15,
        maxTurns: 16,
        allowPolicies: true,
        allowPlantSizeChoice: true,
        allowAdvancedTech: false,
        breakdownChance: 0.10,
        maxBreakdowns: 3,
    },
};

type ConfigSection = 'economy' | 'grid' | 'events' | 'politics';

const TeacherSetupScreen: React.FC<TeacherSetupScreenProps> = ({ onCreateRoom, onBack }) => {
    const [teacherName, setTeacherName] = useState('Professor/a');
    const [roomCode, setRoomCode] = useState(() => generateRoomCode());
    const [seed, setSeed] = useState(() => generateSeed());
    const [baseDifficulty, setBaseDifficulty] = useState<DifficultyLevel>(DifficultyLevel.Medium);
    const [rules, setRules] = useState<CustomRules>(PRESET_RULES[DifficultyLevel.Medium]);
    const [activeSection, setActiveSection] = useState<ConfigSection>('economy');

    const handlePresetChange = (diff: DifficultyLevel) => {
        setBaseDifficulty(diff);
        setRules({ ...PRESET_RULES[diff] });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!roomCode.trim()) return;
        onCreateRoom({
            roomCode: roomCode.trim().toUpperCase(),
            teacherName: teacherName.trim() || 'Professor/a',
            seed: seed.trim() || generateSeed(),
            baseDifficulty,
            customRules: rules,
            createdAt: Date.now(),
        });
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 lg:p-8 flex items-center justify-center">
            <form onSubmit={handleSubmit} className="w-full max-w-5xl bg-white rounded-xl shadow-xl border border-slate-200 p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Mode Aula · Configurar Sala</h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Personalitza tots els paràmetres del simulador per crear un nivell a mida i monitoritzar fins a 100 alumnes en temps real.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onBack}
                        className="self-start px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                        ← Tornar
                    </button>
                </div>

                {/* Identificació i Llavor */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Nom del Docent</label>
                        <input
                            type="text"
                            value={teacherName}
                            onChange={(e) => setTeacherName(e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Codi d'Aula</label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={roomCode}
                                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-teal-500"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setRoomCode(generateRoomCode())}
                                className="px-2.5 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-xs font-semibold"
                                title="Generar nou codi"
                            >
                                🎲
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Llavor Compartida (Esdeveniments i Clima)</label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={seed}
                                onChange={(e) => setSeed(e.target.value)}
                                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setSeed(generateSeed())}
                                className="px-2.5 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-xs font-semibold"
                                title="Generar nova llavor"
                            >
                                🎲
                            </button>
                        </div>
                    </div>
                </div>

                {/* Preset base */}
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Plantilla Base de Dificultat</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                            { id: DifficultyLevel.Easy, label: 'Llegat Pròsper (Fàcil)', color: 'border-emerald-500 bg-emerald-50 text-emerald-800' },
                            { id: DifficultyLevel.Medium, label: 'Repte Realista (Mitjà)', color: 'border-teal-500 bg-teal-50 text-teal-800' },
                            { id: DifficultyLevel.Hard, label: 'Crisi Heredada (Difícil)', color: 'border-rose-500 bg-rose-50 text-rose-800' },
                        ].map((p) => (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => handlePresetChange(p.id)}
                                className={`p-3 rounded-lg border-2 text-sm font-semibold transition-all ${
                                    baseDifficulty === p.id ? p.color : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                                }`}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Pestanyes de configuració avançada */}
                <div>
                    <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 mb-4">
                        {[
                            { id: 'economy' as const, label: '💰 Economia i Mercat' },
                            { id: 'grid' as const, label: '⚡ Xarxa, Clima i Centrals' },
                            { id: 'events' as const, label: '🎲 Esdeveniments i Mandat' },
                            { id: 'politics' as const, label: '🏛️ Societat, Lleis i Objectius' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveSection(tab.id)}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                                    activeSection === tab.id
                                        ? 'bg-teal-600 text-white shadow-sm'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* SECCIÓ 1: ECONOMIA I MERCAT */}
                    {activeSection === 'economy' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <SliderCard
                                label="Pressupost Inicial"
                                valueText={`${rules.budget.toLocaleString()} M€`}
                                min={5000}
                                max={25000}
                                step={500}
                                value={rules.budget}
                                onChange={(v) => setRules({ ...rules, budget: v })}
                            />
                            <SliderCard
                                label="Ingressos Fiscals / Torn"
                                valueText={`${rules.taxRevenuePerTurn} M€`}
                                min={400}
                                max={1500}
                                step={50}
                                value={rules.taxRevenuePerTurn}
                                onChange={(v) => setRules({ ...rules, taxRevenuePerTurn: v })}
                            />
                            <SliderCard
                                label="Despesa/Ingrés Fix Extra"
                                valueText={`${rules.recurrentUpkeep > 0 ? '+' : ''}${rules.recurrentUpkeep} M€/torn`}
                                min={-300}
                                max={300}
                                step={25}
                                value={rules.recurrentUpkeep}
                                onChange={(v) => setRules({ ...rules, recurrentUpkeep: v })}
                            />
                            <SliderCard
                                label="Preu Base del Mercat Elèctric"
                                valueText={`${rules.marketPricePerMW.toFixed(2)} M€/MW`}
                                min={0.05}
                                max={0.30}
                                step={0.01}
                                value={rules.marketPricePerMW}
                                onChange={(v) => setRules({ ...rules, marketPricePerMW: v })}
                            />
                            <SliderCard
                                label="Penalització Importació Dèficit"
                                valueText={`×${rules.importEnergyPriceMultiplier.toFixed(2)}`}
                                min={1.0}
                                max={2.5}
                                step={0.05}
                                value={rules.importEnergyPriceMultiplier}
                                onChange={(v) => setRules({ ...rules, importEnergyPriceMultiplier: v })}
                            />
                            <SliderCard
                                label="Retorn per Venda d'Excedents"
                                valueText={`×${rules.surplusSalePriceMultiplier.toFixed(2)}`}
                                min={0.2}
                                max={1.0}
                                step={0.05}
                                value={rules.surplusSalePriceMultiplier}
                                onChange={(v) => setRules({ ...rules, surplusSalePriceMultiplier: v })}
                            />
                        </div>
                    )}

                    {/* SECCIÓ 2: XARXA, CLIMA I CENTRALS */}
                    {activeSection === 'grid' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                <SliderCard
                                    label="Demanda Base Inicial"
                                    valueText={`${rules.baseDemand.toLocaleString()} MW`}
                                    min={4500}
                                    max={8500}
                                    step={100}
                                    value={rules.baseDemand}
                                    onChange={(v) => setRules({ ...rules, baseDemand: v })}
                                />
                                <SliderCard
                                    label="Reserves Hídriques Inicials"
                                    valueText={`${Math.round(rules.hydroModifier * 100)}%`}
                                    min={0.5}
                                    max={1.3}
                                    step={0.05}
                                    value={rules.hydroModifier}
                                    onChange={(v) => setRules({ ...rules, hydroModifier: v })}
                                />
                                <SliderCard
                                    label="Cost Renovables (Solar / Eòlica)"
                                    valueText={`×${rules.renewableCostMultiplier.toFixed(2)}`}
                                    min={0.6}
                                    max={1.4}
                                    step={0.05}
                                    value={rules.renewableCostMultiplier}
                                    onChange={(v) => setRules({ ...rules, renewableCostMultiplier: v })}
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                <ToggleCard
                                    label="Triar potència de centrals (P/M/G)"
                                    checked={rules.allowPlantSizeChoice}
                                    onChange={(c) => setRules({ ...rules, allowPlantSizeChoice: c })}
                                />
                                <ToggleCard
                                    label="Permetre múltiples obres per torn"
                                    checked={rules.allowMultipleBuildsPerTurn}
                                    onChange={(c) => setRules({ ...rules, allowMultipleBuildsPerTurn: c })}
                                />
                                <ToggleCard
                                    label="Eòlica Marina i Termosolar desbloquejades"
                                    checked={rules.allowAdvancedTech}
                                    onChange={(c) => setRules({ ...rules, allowAdvancedTech: c })}
                                />
                                <ToggleCard
                                    label="Simular tancament d'Ascó I d'inici"
                                    checked={rules.startWithNuclearShutdown}
                                    onChange={(c) => setRules({ ...rules, startWithNuclearShutdown: c })}
                                />
                                <ToggleCard
                                    label="Variació climàtica estacional"
                                    checked={rules.enableClimateEvents}
                                    onChange={(c) => setRules({ ...rules, enableClimateEvents: c })}
                                />
                                <ToggleCard
                                    label="Pics de demanda (Estiu/Hivern)"
                                    checked={rules.enableSeasonalDemand}
                                    onChange={(c) => setRules({ ...rules, enableSeasonalDemand: c })}
                                />
                            </div>
                        </div>
                    )}

                    {/* SECCIÓ 3: ESDEVENIMENTS I MANDAT */}
                    {activeSection === 'events' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                <SliderCard
                                    label="Durada del Mandat"
                                    valueText={`${rules.maxTurns} trim. (${(rules.maxTurns / 4).toFixed(1)} anys)`}
                                    min={8}
                                    max={24}
                                    step={4}
                                    value={rules.maxTurns}
                                    onChange={(v) => setRules({ ...rules, maxTurns: v })}
                                />
                                <SliderCard
                                    label="Probabilitat d'Avaries / Torn"
                                    valueText={`${Math.round(rules.breakdownChance * 100)}%`}
                                    min={0}
                                    max={0.25}
                                    step={0.01}
                                    value={rules.breakdownChance}
                                    onChange={(v) => setRules({ ...rules, breakdownChance: v })}
                                />
                                <SliderCard
                                    label="Màxim d'Avaries per Partida"
                                    valueText={`${rules.maxBreakdowns}`}
                                    min={0}
                                    max={6}
                                    step={1}
                                    value={rules.maxBreakdowns}
                                    onChange={(v) => setRules({ ...rules, maxBreakdowns: v })}
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <ToggleCard
                                    label="Esdeveniments aleatoris actius"
                                    checked={rules.enableRandomEvents}
                                    onChange={(c) => setRules({ ...rules, enableRandomEvents: c })}
                                />
                                <ToggleCard
                                    label="Incloure debat Aeroport del Prat (Torn 8)"
                                    checked={rules.enableAirportEvent}
                                    onChange={(c) => setRules({ ...rules, enableAirportEvent: c })}
                                />
                            </div>
                        </div>
                    )}

                    {/* SECCIÓ 4: SOCIETAT, LLEIS I OBJECTIUS */}
                    {activeSection === 'politics' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                <SliderCard
                                    label="Aprovació Inicial (4 sectors)"
                                    valueText={`${rules.initialApproval}%`}
                                    min={25}
                                    max={90}
                                    step={5}
                                    value={rules.initialApproval}
                                    onChange={(v) => setRules({ ...rules, initialApproval: v })}
                                />
                                <SliderCard
                                    label="Severitat Penalitzacions"
                                    valueText={`×${rules.penaltyMultiplier.toFixed(2)}`}
                                    min={0.5}
                                    max={1.5}
                                    step={0.05}
                                    value={rules.penaltyMultiplier}
                                    onChange={(v) => setRules({ ...rules, penaltyMultiplier: v })}
                                />
                                <SliderCard
                                    label="Llindar Derrota Social (<)"
                                    valueText={`${rules.approvalLossThreshold}%`}
                                    min={5}
                                    max={30}
                                    step={1}
                                    value={rules.approvalLossThreshold}
                                    onChange={(v) => setRules({ ...rules, approvalLossThreshold: v })}
                                />
                                <SliderCard
                                    label="Llindar Crisi Sectorial (<)"
                                    valueText={`${rules.reactiveApprovalThreshold}%`}
                                    min={15}
                                    max={40}
                                    step={1}
                                    value={rules.reactiveApprovalThreshold}
                                    onChange={(v) => setRules({ ...rules, reactiveApprovalThreshold: v })}
                                />
                                <SliderCard
                                    label="Nombre de Lleis Visibles"
                                    valueText={rules.displayedPoliciesCount >= 24 ? 'Totes (24)' : `${rules.displayedPoliciesCount} lleis`}
                                    min={3}
                                    max={24}
                                    step={1}
                                    value={rules.displayedPoliciesCount}
                                    onChange={(v) => setRules({ ...rules, displayedPoliciesCount: v })}
                                />
                                <SliderCard
                                    label="Facilitat Aprovació Parlament"
                                    valueText={`${rules.policySuccessBonus >= 0 ? '+' : ''}${rules.policySuccessBonus}%`}
                                    min={-20}
                                    max={25}
                                    step={5}
                                    value={rules.policySuccessBonus}
                                    onChange={(v) => setRules({ ...rules, policySuccessBonus: v })}
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <ToggleCard
                                    label="Polítiques Públiques actives"
                                    checked={rules.allowPolicies}
                                    onChange={(c) => setRules({ ...rules, allowPolicies: c })}
                                />
                                <ToggleCard
                                    label="Assignar Objectiu de Legislatura"
                                    checked={rules.enableObjectives}
                                    onChange={(c) => setRules({ ...rules, enableObjectives: c })}
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                    <button
                        type="submit"
                        className="px-8 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg shadow-md transition-colors"
                    >
                        Obrir Sala d'Aula i Monitoritzar →
                    </button>
                </div>
            </form>
        </div>
    );
};

const SliderCard: React.FC<{
    label: string;
    valueText: string;
    min: number;
    max: number;
    step: number;
    value: number;
    onChange: (val: number) => void;
}> = ({ label, valueText, min, max, step, value, onChange }) => (
    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
        <div className="flex justify-between text-xs font-semibold mb-1 gap-2">
            <span className="text-slate-700">{label}</span>
            <span className="text-teal-700 font-mono whitespace-nowrap">{valueText}</span>
        </div>
        <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full accent-teal-600"
        />
    </div>
);

const ToggleCard: React.FC<{
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}> = ({ label, checked, onChange }) => (
    <label className="flex items-center gap-2.5 p-3 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer text-sm hover:bg-slate-100/70 transition-colors">
        <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="w-4 h-4 accent-teal-600 flex-shrink-0"
        />
        <span className="text-slate-700 font-medium">{label}</span>
    </label>
);

export default TeacherSetupScreen;
