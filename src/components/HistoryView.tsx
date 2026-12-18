import { RotateCcw, Trophy, XCircle } from 'lucide-react';
import { useState } from 'react';
import { MatchHistoryRecord } from '../types';
import { DIFFICULTY_CONFIG, formatDurationClock } from '../utils/ranks';

interface HistoryViewProps {
  matches: MatchHistoryRecord[];
  onResetProgress: () => void;
}

export function HistoryView({ matches, onResetProgress }: HistoryViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <section aria-label="Historial de Partidas" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0f141f] border border-slate-800/90 rounded-xl p-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-white tracking-wide">
            Registro de Partidas Clasificatorias
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Historial completo de victorias, rendiciones y penalizaciones AFK guardadas localmente.
          </p>
        </div>

        <div>
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Confirmar reinicio
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 rounded-lg transition-colors"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-700 hover:border-slate-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar temporada
            </button>
          )}
        </div>
      </div>

      {matches.length === 0 ? (
        <div className="bg-[#0f141f] border border-slate-800/90 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-400">
            Todavía no hay partidas registradas en esta temporada.
          </p>
        </div>
      ) : (
        <div className="bg-[#0f141f] border border-slate-800/90 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                  <th className="py-3 px-4">Resultado</th>
                  <th className="py-3 px-4">Villano</th>
                  <th className="py-3 px-4">Dificultad</th>
                  <th className="py-3 px-4 text-right">Duración</th>
                  <th className="py-3 px-4 text-right">AFK</th>
                  <th className="py-3 px-4 text-right">LP</th>
                  <th className="py-3 px-4 text-right">Oro</th>
                  <th className="py-3 px-4 text-right">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {matches.map((match) => {
                  const isWin = match.result === 'victory';
                  const diffCfg = DIFFICULTY_CONFIG[match.difficulty];
                  return (
                    <tr key={match.id} className="hover:bg-slate-900/50 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            isWin ? 'text-cyan-300' : 'text-rose-400'
                          }`}
                        >
                          {isWin ? (
                            <Trophy className="w-3.5 h-3.5" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          {isWin
                            ? 'Victoria'
                            : match.result === 'afk_defeat'
                              ? 'Derrota AFK'
                              : 'Rendición'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-200 max-w-xs truncate">
                        {match.taskTitle}
                      </td>
                      <td className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${diffCfg.accentText}`}>
                        {diffCfg.label}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-xs text-slate-300 whitespace-nowrap">
                        {formatDurationClock(match.durationSeconds)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-xs text-slate-300">
                        {match.afkCount}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono-tabular text-xs font-bold whitespace-nowrap ${
                          match.lpDelta >= 0 ? 'text-cyan-300' : 'text-rose-400'
                        }`}
                      >
                        {match.lpDelta >= 0 ? `+${match.lpDelta}` : match.lpDelta} LP
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-xs font-semibold text-amber-300 whitespace-nowrap">
                        +{match.goldEarned}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-xs text-slate-500 whitespace-nowrap">
                        {new Date(match.playedAt).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
