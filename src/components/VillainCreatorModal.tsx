import { Plus, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Difficulty } from '../types';
import { DIFFICULTY_CONFIG } from '../utils/ranks';

interface VillainCreatorModalProps {
  onClose: () => void;
  onCreate: (input: {
    title: string;
    difficulty: Difficulty;
    durationMinutes: number;
    enrageDate: string;
    subtaskTitles: string[];
  }) => void;
}

function defaultTomorrowDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export function VillainCreatorModal({ onClose, onCreate }: VillainCreatorModalProps) {
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('elite');
  const [durationMinutes, setDurationMinutes] = useState(DIFFICULTY_CONFIG.elite.defaultMinutes);
  const [enrageDate, setEnrageDate] = useState(defaultTomorrowDate);
  const [subtasks, setSubtasks] = useState<string[]>(['']);
  const [error, setError] = useState('');

  const handleSelectDifficulty = (diff: Difficulty) => {
    setDifficulty(diff);
    setDurationMinutes(DIFFICULTY_CONFIG[diff].defaultMinutes);
  };

  const handleAddSubtaskField = () => {
    setSubtasks((prev) => [...prev, '']);
  };

  const handleSubtaskChange = (index: number, value: string) => {
    setSubtasks((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const handleRemoveSubtask = (index: number) => {
    setSubtasks((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : ['']));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Escribe el nombre de la tarea o villano.');
      return;
    }
    onCreate({
      title: title.trim(),
      difficulty,
      durationMinutes,
      enrageDate,
      subtaskTitles: subtasks.filter((s) => s.trim().length > 0),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summon-modal-title"
    >
      <div className="w-full max-w-xl bg-[#0f141f] border border-slate-700/80 rounded-xl shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h2 id="summon-modal-title" className="font-display text-2xl font-bold text-white tracking-wide">
            Invocar Villano
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          <div>
            <label htmlFor="villain-title" className="block text-sm font-medium text-slate-200 mb-1.5">
              Nombre de la tarea (Villano)
            </label>
            <input
              id="villain-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ej. Terminar informe financiero del mes"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
            />
            {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-200 mb-2">
              Categoría de amenaza (Dificultad)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['minion', 'elite', 'raid_boss'] as Difficulty[]).map((diff) => {
                const cfg = DIFFICULTY_CONFIG[diff];
                const active = difficulty === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => handleSelectDifficulty(diff)}
                    className={`text-left p-3 rounded-lg border transition-colors ${
                      active
                        ? 'bg-cyan-500/10 border-cyan-400 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className={`font-display text-lg font-bold ${cfg.accentText}`}>
                      {cfg.label}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 font-mono-tabular">
                      {cfg.defaultMinutes} min · {cfg.maxHp} HP
                    </div>
                    <div className="text-xs text-amber-300/90 mt-1 font-mono-tabular">
                      +{cfg.lpReward} LP · +{cfg.goldReward} Oro
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="round-duration" className="block text-sm font-medium text-slate-200 mb-1.5">
                Duración de partida (minutos)
              </label>
              <input
                id="round-duration"
                type="number"
                min={1}
                max={180}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Math.max(1, Number(e.target.value) || 1))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono-tabular text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label htmlFor="enrage-date" className="block text-sm font-medium text-slate-200 mb-1.5">
                Fecha límite (Enrage Timer)
              </label>
              <input
                id="enrage-date"
                type="date"
                value={enrageDate}
                onChange={(e) => setEnrageDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono-tabular text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-200">
                Subtareas opcionales (Puntos débiles / Ataques críticos)
              </span>
              <button
                type="button"
                onClick={handleAddSubtaskField}
                className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Añadir punto débil
              </button>
            </div>
            <div className="space-y-2">
              {subtasks.map((sub, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={sub}
                    onChange={(e) => handleSubtaskChange(idx, e.target.value)}
                    placeholder={`Punto débil ${idx + 1} (ej. Crear esquema inicial)`}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveSubtask(idx)}
                    aria-label="Eliminar subtarea"
                    className="p-2 text-slate-500 hover:text-rose-400 transition-colors rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg transition-colors"
            >
              Crear Villano
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
