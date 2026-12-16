import React, { useState } from 'react';
import { ClassroomConfig, CustomRules, DifficultyLevel } from '../types';
import { TAX_REVENUE_PER_TURN } from '../constants';
import { generateRoomCode, generateSeed } from '../services/classroomService';

interface TeacherSetupScreenProps {
    onCreateRoom: (config: ClassroomConfig) => void;
    onBack: () => void;
}

const PRESET_RULES: Record<DifficultyLevel, CustomRules> = {
    [DifficultyLevel.Easy]: {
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
    },
    [DifficultyLevel.Medium]: {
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
    },
    [DifficultyLevel.Hard]: {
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
    },
};

const TeacherSetupScreen: React.FC<TeacherSetupScreenProps> = ({ onCreateRoom, onBack }) => {
    const [teacherName, setTeacherName] = useState('Professor/a');
    const [roomCode, setRoomCode] = useState(() => generateRoomCode());
    const [seed, setSeed] = useState(() => generateSeed());
    const [baseDifficulty, setBaseDifficulty] = useState<DifficultyLevel>(DifficultyLevel.Medium);
    const [rules, setRules] = useState<CustomRules>(PRESET_RULES[DifficultyLevel.Medium]);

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
            <form onSubmit={handleSubmit} className="w-full max-w-4xl bg-white rounded-xl shadow-xl border border-slate-200 p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Mode Aula · Configurar Sala</h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Crea una partida compartida perquè fins a 100 alumnes juguin la mateixa seqüència i puguis seguir les seves decisions en temps real.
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
                    <div className="grid grid-cols-3 gap-3">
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

                {/* Paràmetres personalitzats */}
                <div>
                    <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-3">Paràmetres Personalitzats del Repte</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                            <div className="flex justify-between text-xs font-semibold mb-1">
                                <span>Pressupost Inicial</span>
                                <span className="text-teal-700 font-mono">{rules.budget.toLocaleString()} M€</span>
                            </div>
                            <input
                                type="range"
                                min={5000}
                                max={25000}
                                step={500}
                                value={rules.budget}
                                onChange={(e) => setRules({ ...rules, budget: Number(e.target.value) })}
                                className="w-full accent-teal-600"
                            />
                        </div>

                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                            <div className="flex justify-between text-xs font-semibold mb-1">
                                <span>Demanda Base Inicial</span>
                                <span className="text-teal-700 font-mono">{rules.baseDemand.toLocaleString()} MW</span>
                            </div>
                            <input
                                type="range"
                                min={4500}
                                max={8500}
                                step={100}
                                value={rules.baseDemand}
                                onChange={(e) => setRules({ ...rules, baseDemand: Number(e.target.value) })}
                                className="w-full accent-teal-600"
                            />
                        </div>

                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                            <div className="flex justify-between text-xs font-semibold mb-1">
                                <span>Aprovació Inicial</span>
                                <span className="text-teal-700 font-mono">{rules.initialApproval}%</span>
                            </div>
                            <input
                                type="range"
                                min={25}
                                max={90}
                                step={5}
                                value={rules.initialApproval}
                                onChange={(e) => setRules({ ...rules, initialApproval: Number(e.target.value) })}
                                className="w-full accent-teal-600"
                            />
                        </div>

                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                            <div className="flex justify-between text-xs font-semibold mb-1">
                                <span>Ingressos Fiscals / Torn</span>
                                <span className="text-teal-700 font-mono">{rules.taxRevenuePerTurn} M€</span>
                            </div>
                            <input
                                type="range"
                                min={400}
                                max={1500}
                                step={50}
                                value={rules.taxRevenuePerTurn}
                                onChange={(e) => setRules({ ...rules, taxRevenuePerTurn: Number(e.target.value) })}
                                className="w-full accent-teal-600"
                            />
                        </div>

                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                            <div className="flex justify-between text-xs font-semibold mb-1">
                                <span>Severitat Penalitzacions</span>
                                <span className="text-teal-700 font-mono">×{rules.penaltyMultiplier.toFixed(2)}</span>
                            </div>
                            <input
                                type="range"
                                min={0.5}
                                max={1.5}
                                step={0.05}
                                value={rules.penaltyMultiplier}
                                onChange={(e) => setRules({ ...rules, penaltyMultiplier: Number(e.target.value) })}
                                className="w-full accent-teal-600"
                            />
                        </div>

                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                            <div className="flex justify-between text-xs font-semibold mb-1">
                                <span>Durada Mandat (Trimestres)</span>
                                <span className="text-teal-700 font-mono">{rules.maxTurns} ({(rules.maxTurns / 4).toFixed(1)} anys)</span>
                            </div>
                            <input
                                type="range"
                                min={8}
                                max={24}
                                step={4}
                                value={rules.maxTurns}
                                onChange={(e) => setRules({ ...rules, maxTurns: Number(e.target.value) })}
                                className="w-full accent-teal-600"
                            />
                        </div>

                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                            <div className="flex justify-between text-xs font-semibold mb-1">
                                <span>Probabilitat d'Avaries</span>
                                <span className="text-teal-700 font-mono">{Math.round(rules.breakdownChance * 100)}%</span>
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={0.25}
                                step={0.01}
                                value={rules.breakdownChance}
                                onChange={(e) => setRules({ ...rules, breakdownChance: Number(e.target.value) })}
                                className="w-full accent-teal-600"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                        <label className="flex items-center gap-2.5 p-3 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer text-sm">
                            <input
                                type="checkbox"
                                checked={rules.allowPolicies}
                                onChange={(e) => setRules({ ...rules, allowPolicies: e.target.checked })}
                                className="w-4 h-4 accent-teal-600"
                            />
                            <span>Polítiques Públiques actives</span>
                        </label>
                        <label className="flex items-center gap-2.5 p-3 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer text-sm">
                            <input
                                type="checkbox"
                                checked={rules.allowPlantSizeChoice}
                                onChange={(e) => setRules({ ...rules, allowPlantSizeChoice: e.target.checked })}
                                className="w-4 h-4 accent-teal-600"
                            />
                            <span>Triar potència de centrals</span>
                        </label>
                        <label className="flex items-center gap-2.5 p-3 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer text-sm">
                            <input
                                type="checkbox"
                                checked={rules.allowAdvancedTech}
                                onChange={(e) => setRules({ ...rules, allowAdvancedTech: e.target.checked })}
                                className="w-4 h-4 accent-teal-600"
                            />
                            <span>Eòlica Marina i Termosolar desbloquejades</span>
                        </label>
                    </div>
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

export default TeacherSetupScreen;
