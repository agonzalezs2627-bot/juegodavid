import { Check, Coins, Crosshair, Flame, Pencil } from 'lucide-react';
import { useState } from 'react';
import { PlayerProfile } from '../types';
import { getWinrate, PLAYER_AVATAR_SRC, RANK_CONFIG } from '../utils/ranks';
import { PWAInstallButton } from './PWAInstallButton';
import { RankEmblem } from './RankEmblem';

interface ProfileHudProps {
  profile: PlayerProfile;
  onRename: (name: string) => void;
}

export function ProfileHud({ profile, onRename }: ProfileHudProps) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.summonerName);
  const [avatarError, setAvatarError] = useState(false);

  const rankCfg = RANK_CONFIG[profile.rank];
  const winrate = getWinrate(profile.wins, profile.losses);
  const lpProgress = Math.min(100, Math.max(0, profile.lp));

  const handleSaveName = () => {
    if (draftName.trim()) {
      onRename(draftName.trim());
    }
    setEditing(false);
  };

  return (
    <section
      aria-label="Perfil competitivo del jugador"
      className="bg-[#0f141f] border border-slate-800/90 rounded-xl p-4 sm:p-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left: Player Avatar, Name, Rank & LP Bar */}
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border border-cyan-500/40 bg-slate-900 shrink-0">
            {!avatarError ? (
              <img
                src={PLAYER_AVATAR_SRC}
                alt={`Avatar de ${profile.summonerName}`}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-900 text-cyan-400 font-display text-2xl font-bold">
                {profile.summonerName.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>

          <RankEmblem rank={profile.rank} size="md" />

          <div className="min-w-0 flex-1 max-w-md">
            <div className="flex items-center gap-2 mb-1">
              {editing ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSaveName();
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    maxLength={20}
                    autoFocus
                    aria-label="Nombre de jugador"
                    className="bg-slate-950 border border-cyan-500/60 rounded-md px-2 py-0.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/50 w-36"
                  />
                  <button
                    type="submit"
                    aria-label="Guardar nombre"
                    className="p-1.5 rounded-md bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <>
                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-white truncate">
                    {profile.summonerName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(profile.summonerName);
                      setEditing(true);
                    }}
                    aria-label="Editar nombre de jugador"
                    className="p-1 text-slate-400 hover:text-cyan-300 transition-colors rounded"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className={`font-display text-lg font-bold tracking-wide ${rankCfg.textColor}`}>
                {profile.rank}
              </span>
            </div>

            {/* LP Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">
                  {profile.rank === 'Challenger'
                    ? 'Clasificación Challenger'
                    : 'Progreso de Liga (0 – 100 LP)'}
                </span>
                <span className="font-mono-tabular font-bold text-cyan-300">
                  {profile.lp} / 100 LP
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${rankCfg.barGradient} transition-all duration-300`}
                  style={{ width: `${lpProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Quick Competitive Stats & Install CTA */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-800/80 lg:pl-6 shrink-0">
          <div className="grid grid-cols-3 gap-4 sm:gap-6">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">Oro disponible</span>
              </div>
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-amber-300">
                {profile.gold}
              </div>
            </div>

            <div className="min-w-0 border-l border-slate-800/80 pl-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <Flame className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="truncate">Racha</span>
              </div>
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-white">
                {profile.winStreak}
                <span className="text-xs font-sans font-normal text-slate-400 ml-1.5">
                  (Máx {profile.bestStreak})
                </span>
              </div>
            </div>

            <div className="min-w-0 border-l border-slate-800/80 pl-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <Crosshair className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">Winrate</span>
              </div>
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-white">
                {winrate}%
                <span className="text-xs font-sans font-normal text-slate-400 ml-1.5">
                  {profile.wins}V-{profile.losses}D
                </span>
              </div>
            </div>
          </div>

          <PWAInstallButton />
        </div>
      </div>
    </section>
  );
}
