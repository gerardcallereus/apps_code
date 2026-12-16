import React, { useMemo, useState } from 'react';
import { ClassroomConfig, GameStatus, StudentProgressUpdate } from '../types';

interface TeacherDashboardScreenProps {
    config: ClassroomConfig;
    students: Record<string, StudentProgressUpdate>;
    isReady: boolean;
    error: string | null;
    onCloseRoom: () => void;
}

type FilterStatus = 'all' | 'playing' | 'finished';
type SortField = 'name' | 'turn' | 'budget' | 'approval' | 'score';

const TeacherDashboardScreen: React.FC<TeacherDashboardScreenProps> = ({
    config,
    students,
    isReady,
    error,
    onCloseRoom,
}) => {
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
    const [sortField, setSortField] = useState<SortField>('turn');
    const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
    const [copiedCode, setCopiedCode] = useState(false);

    const studentList = useMemo(() => Object.values(students), [students]);

    const stats = useMemo(() => {
        const total = studentList.length;
        const finished = studentList.filter(s => s.gameStatus !== GameStatus.Playing);
        const won = finished.filter(s => s.gameStatus === GameStatus.Won).length;
        const avgApproval = total > 0 ? studentList.reduce((acc, s) => acc + s.overallApproval, 0) / total : 0;
        const avgBudget = total > 0 ? studentList.reduce((acc, s) => acc + s.budget, 0) / total : 0;
        const connectedCount = studentList.filter(s => s.connected !== false).length;
        return { total, finishedCount: finished.length, won, avgApproval, avgBudget, connectedCount };
    }, [studentList]);

    const filteredStudents = useMemo(() => {
        return studentList
            .filter((s) => {
                if (search.trim() && !s.playerName.toLowerCase().includes(search.toLowerCase())) {
                    return false;
                }
                if (filterStatus === 'playing' && s.gameStatus !== GameStatus.Playing) return false;
                if (filterStatus === 'finished' && s.gameStatus === GameStatus.Playing) return false;
                return true;
            })
            .sort((a, b) => {
                switch (sortField) {
                    case 'name':
                        return a.playerName.localeCompare(b.playerName);
                    case 'turn':
                        return b.turn - a.turn;
                    case 'budget':
                        return b.budget - a.budget;
                    case 'approval':
                        return b.overallApproval - a.overallApproval;
                    case 'score':
                        return (b.finalScore ?? -1) - (a.finalScore ?? -1);
                }
            });
    }, [studentList, search, filterStatus, sortField]);

    const selectedStudent = selectedStudentId ? students[selectedStudentId] : null;

    const handleCopyCode = () => {
        navigator.clipboard.writeText(config.roomCode);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2500);
    };

    const handleExportCsv = () => {
        const headers = [
            'Alumne',
            'Estat',
            'Trimestre',
            'MaxTrimestres',
            'Pressupost_MEur',
            'Aprovacio_Mitjana_%',
            'Ciutadania_%',
            'Empresariat_%',
            'Politics_%',
            'Ecologistes_%',
            'Produccio_MW',
            'Demanda_MW',
            'Deficit_MW',
            'CO2_t',
            'Noves_Centrals',
            'Lleis_Aprovades',
            'Objectiu',
            'Objectiu_Assolit',
            'Nota_Final',
            'Ultima_Accio',
        ];
        const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const rows = studentList.map((s) => [
            s.playerName,
            s.gameStatus,
            s.turn,
            s.maxTurns,
            Math.round(s.budget),
            s.overallApproval.toFixed(1),
            s.approvalRatings.citizen.toFixed(1),
            s.approvalRatings.business.toFixed(1),
            s.approvalRatings.political.toFixed(1),
            s.approvalRatings.environmentalist.toFixed(1),
            Math.round(s.totalProduction),
            Math.round(s.totalDemand),
            Math.round(s.energyDeficit),
            Math.round(s.co2Emissions),
            s.newPlantsCount,
            s.activePoliciesCount,
            s.objectiveTitle || '',
            s.objectiveCompleted ? 'SI' : 'NO',
            s.finalScore !== undefined ? s.finalScore.toFixed(1) : '',
            s.lastActionSummary,
        ].map(escapeCsv).join(','));

        const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `aula-${config.roomCode}-resultats.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleExportJson = () => {
        const exportObj = {
            config,
            exportedAt: new Date().toISOString(),
            students: studentList,
        };
        const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `aula-${config.roomCode}-complet.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="min-h-screen bg-slate-100 text-slate-800 p-4 sm:p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Capçalera de Sala */}
                <div className="bg-white rounded-xl shadow-md border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-2xl font-bold text-slate-900">Tauler del Professor · Mode Aula</h1>
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${isReady ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                {isReady ? '● Sala Activa (WebRTC)' : 'Connectant sala...'}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-600">
                            <span className="flex items-center gap-1.5">
                                Codi d'Aula:
                                <strong className="font-mono text-lg bg-teal-50 text-teal-800 px-2.5 py-0.5 rounded border border-teal-200">
                                    {config.roomCode}
                                </strong>
                                <button
                                    onClick={handleCopyCode}
                                    className="text-xs px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded font-semibold"
                                >
                                    {copiedCode ? '✓ Copiat' : 'Copiar'}
                                </button>
                            </span>
                            <span>Llavor: <strong className="font-mono">{config.seed}</strong></span>
                            <span>Mandat: <strong>{config.customRules.maxTurns} trimestres</strong></span>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={handleExportCsv}
                            disabled={studentList.length === 0}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-sm font-bold rounded-lg transition-colors"
                        >
                            ⬇ Descarregar CSV
                        </button>
                        <button
                            onClick={handleExportJson}
                            disabled={studentList.length === 0}
                            className="px-4 py-2 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white text-sm font-bold rounded-lg transition-colors"
                        >
                            ⬇ Descarregar JSON
                        </button>
                        <button
                            onClick={() => {
                                if (window.confirm('Segur que vols tancar la sala? Els alumnes deixaran d\'enviar dades.')) {
                                    onCloseRoom();
                                }
                            }}
                            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold rounded-lg transition-colors"
                        >
                            Tancar Sala
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="bg-rose-50 border border-rose-300 text-rose-800 px-4 py-3 rounded-lg text-sm font-semibold">
                        ⚠️ {error}
                    </div>
                )}

                {/* KPIs globals de l'aula */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <p className="text-xs text-slate-500 font-semibold uppercase">Alumnes Connectats</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">
                            {stats.connectedCount} <span className="text-sm font-normal text-slate-400">/ {stats.total} totals</span>
                        </p>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <p className="text-xs text-slate-500 font-semibold uppercase">Mandats Finalitzats</p>
                        <p className="text-2xl font-bold text-teal-700 mt-1">
                            {stats.finishedCount} <span className="text-sm font-normal text-emerald-600">({stats.won} guanyats)</span>
                        </p>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <p className="text-xs text-slate-500 font-semibold uppercase">Pressupost Mitjà</p>
                        <p className="text-2xl font-bold text-amber-600 mt-1">{Math.round(stats.avgBudget).toLocaleString()} M€</p>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <p className="text-xs text-slate-500 font-semibold uppercase">Aprovació Mitjana</p>
                        <p className="text-2xl font-bold text-indigo-600 mt-1">{stats.avgApproval.toFixed(1)}%</p>
                    </div>
                </div>

                {/* Filtres */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 justify-between items-center">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cercar alumne per nom..."
                        className="w-full sm:w-72 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <div className="flex flex-wrap gap-2 items-center w-full sm:w-auto justify-end">
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
                            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                            <option value="all">Tots els estats</option>
                            <option value="playing">En curs</option>
                            <option value="finished">Finalitzats</option>
                        </select>
                        <select
                            value={sortField}
                            onChange={(e) => setSortField(e.target.value as SortField)}
                            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                            <option value="turn">Ordenar per Trimestre</option>
                            <option value="name">Ordenar per Nom</option>
                            <option value="budget">Ordenar per Pressupost</option>
                            <option value="approval">Ordenar per Aprovació</option>
                            <option value="score">Ordenar per Nota Final</option>
                        </select>
                    </div>
                </div>

                {/* Taula en temps real */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
                    {filteredStudents.length === 0 ? (
                        <div className="p-10 text-center text-slate-500">
                            <p className="text-lg font-semibold mb-1">Esperant que els alumnes s'uneixin amb el codi <span className="font-mono text-teal-700">{config.roomCode}</span></p>
                            <p className="text-sm">A mesura que entrin i prenguin decisions, les seves dades apareixeran aquí en temps real.</p>
                        </div>
                    ) : (
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                                    <th className="py-3 px-4">Alumne</th>
                                    <th className="py-3 px-3">Estat</th>
                                    <th className="py-3 px-3">Trim.</th>
                                    <th className="py-3 px-3">Pressupost</th>
                                    <th className="py-3 px-3">Aprov.</th>
                                    <th className="py-3 px-3">Balanç MW</th>
                                    <th className="py-3 px-3">Objectiu</th>
                                    <th className="py-3 px-3">Última Decisió</th>
                                    <th className="py-3 px-3 text-right">Nota</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredStudents.map((s) => {
                                    const balance = s.totalProduction - s.totalDemand;
                                    return (
                                        <tr
                                            key={s.studentId}
                                            onClick={() => setSelectedStudentId(s.studentId)}
                                            className="hover:bg-teal-50/40 cursor-pointer transition-colors"
                                        >
                                            <td className="py-3 px-4 font-semibold text-slate-900">
                                                <div className="flex items-center gap-2">
                                                    <span className={`w-2 h-2 rounded-full ${s.connected !== false ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                                    <span>{s.playerName}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-3">
                                                {s.gameStatus === GameStatus.Playing && (
                                                    <span className="px-2 py-0.5 text-xs font-semibold rounded bg-sky-100 text-sky-800">En curs</span>
                                                )}
                                                {s.gameStatus === GameStatus.Won && (
                                                    <span className="px-2 py-0.5 text-xs font-semibold rounded bg-emerald-100 text-emerald-800">Guanyat</span>
                                                )}
                                                {s.gameStatus === GameStatus.Lost && (
                                                    <span className="px-2 py-0.5 text-xs font-semibold rounded bg-rose-100 text-rose-800">Perdut</span>
                                                )}
                                            </td>
                                            <td className="py-3 px-3 font-mono">{s.turn}/{s.maxTurns}</td>
                                            <td className={`py-3 px-3 font-mono font-semibold ${s.budget < 1000 ? 'text-rose-600' : 'text-slate-800'}`}>
                                                {Math.round(s.budget).toLocaleString()} M€
                                            </td>
                                            <td className="py-3 px-3 font-mono">{s.overallApproval.toFixed(0)}%</td>
                                            <td className={`py-3 px-3 font-mono ${balance < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                                                {balance >= 0 ? `+${Math.round(balance)}` : Math.round(balance)} MW
                                            </td>
                                            <td className="py-3 px-3 text-xs">
                                                {s.objectiveTitle ? (
                                                    <span className={s.objectiveCompleted ? 'text-emerald-700 font-semibold' : 'text-slate-600'}>
                                                        {s.objectiveCompleted ? '✓ ' : ''}{s.objectiveTitle}
                                                    </span>
                                                ) : '-'}
                                            </td>
                                            <td className="py-3 px-3 text-xs text-slate-600 max-w-xs truncate" title={s.lastActionSummary}>
                                                {s.lastActionSummary}
                                            </td>
                                            <td className="py-3 px-3 text-right font-mono font-bold">
                                                {s.finalScore !== undefined ? s.finalScore.toFixed(1) : '-'}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Modal de detall de l'alumne */}
            {selectedStudent && (
                <div
                    className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
                    onClick={() => setSelectedStudentId(null)}
                >
                    <div
                        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-5 border-b border-slate-200 flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">{selectedStudent.playerName}</h2>
                                <p className="text-xs text-slate-500">
                                    Trimestre {selectedStudent.turn}/{selectedStudent.maxTurns} · Pressupost: {Math.round(selectedStudent.budget).toLocaleString()} M€ · CO₂: {Math.round(selectedStudent.co2Emissions)} t
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedStudentId(null)}
                                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-slate-600"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="p-5 overflow-y-auto space-y-4">
                            {selectedStudent.objectiveTitle && (
                                <div className={`p-3 rounded-lg border ${selectedStudent.objectiveCompleted ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
                                    <p className="text-xs font-bold uppercase text-slate-500">Objectiu de Legislatura</p>
                                    <p className="font-semibold text-slate-800">{selectedStudent.objectiveTitle}</p>
                                    <p className="text-xs text-slate-600 mt-0.5">{selectedStudent.objectiveProgress}</p>
                                </div>
                            )}

                            <div className="grid grid-cols-4 gap-2 text-center text-xs">
                                <div className="p-2 bg-rose-50 rounded border border-rose-100">
                                    <div className="text-slate-500">Ciutadania</div>
                                    <div className="font-bold text-rose-700">{selectedStudent.approvalRatings.citizen.toFixed(0)}%</div>
                                </div>
                                <div className="p-2 bg-blue-50 rounded border border-blue-100">
                                    <div className="text-slate-500">Empresariat</div>
                                    <div className="font-bold text-blue-700">{selectedStudent.approvalRatings.business.toFixed(0)}%</div>
                                </div>
                                <div className="p-2 bg-purple-50 rounded border border-purple-100">
                                    <div className="text-slate-500">Polítics</div>
                                    <div className="font-bold text-purple-700">{selectedStudent.approvalRatings.political.toFixed(0)}%</div>
                                </div>
                                <div className="p-2 bg-emerald-50 rounded border border-emerald-100">
                                    <div className="text-slate-500">Ecologistes</div>
                                    <div className="font-bold text-emerald-700">{selectedStudent.approvalRatings.environmentalist.toFixed(0)}%</div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-sm font-bold text-slate-700 mb-2">Historial de Decisions en Temps Real</h3>
                                {selectedStudent.decisionsHistory.length === 0 ? (
                                    <p className="text-xs text-slate-500 italic">Encara no ha pres decisions.</p>
                                ) : (
                                    <ul className="space-y-2 text-xs">
                                        {selectedStudent.decisionsHistory.slice().reverse().map((d, idx) => (
                                            <li key={idx} className="p-2.5 bg-slate-50 rounded border border-slate-200 flex justify-between gap-3">
                                                <span>
                                                    <strong className="text-teal-700">[T{d.turn}]</strong> {d.summary}
                                                </span>
                                                <span className="text-slate-400 whitespace-nowrap">
                                                    {new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherDashboardScreen;
