import { CheckCircle2, Coins, Coffee, Gamepad2, Plus, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { RedemptionRecord, ShopReward } from '../types';
import { soundEngine } from '../utils/sound';

interface ShopViewProps {
  gold: number;
  rewards: ShopReward[];
  redemptions: RedemptionRecord[];
  onCreateReward: (input: {
    title: string;
    description: string;
    cost: number;
    category: ShopReward['category'];
  }) => void;
  onDeleteReward: (rewardId: string) => void;
  onRedeemReward: (rewardId: string) => boolean;
}

const CATEGORY_LABELS: Record<ShopReward['category'], string> = {
  gaming: 'Gaming',
  ocio: 'Ocio',
  comida: 'Comida',
  custom: 'Personalizado',
};

function CategoryIcon({ category }: { category: ShopReward['category'] }) {
  switch (category) {
    case 'gaming':
      return <Gamepad2 className="w-5 h-5 text-cyan-400" />;
    case 'comida':
      return <Coffee className="w-5 h-5 text-amber-400" />;
    case 'ocio':
      return <ShoppingBag className="w-5 h-5 text-emerald-400" />;
    default:
      return <Sparkles className="w-5 h-5 text-amber-300" />;
  }
}

export function ShopView({
  gold,
  rewards,
  redemptions,
  onCreateReward,
  onDeleteReward,
  onRedeemReward,
}: ShopViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState(100);
  const [category, setCategory] = useState<ShopReward['category']>('custom');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreateReward({
      title: title.trim(),
      description: description.trim(),
      cost,
      category,
    });
    setTitle('');
    setDescription('');
    setCost(100);
    setCategory('custom');
    setShowForm(false);
  };

  const handleRedeem = (reward: ShopReward) => {
    const ok = onRedeemReward(reward.id);
    if (ok) {
      soundEngine.playPurchase();
      setFeedback(`Canjeado: "${reward.title}" (-${reward.cost} Oro). Disfrútalo sin culpa.`);
      window.setTimeout(() => setFeedback(null), 4000);
    }
  };

  return (
    <section aria-label="La Tienda Sin Culpa" className="space-y-6">
      {/* Header & Gold Balance */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0f141f] border border-slate-800/90 rounded-xl p-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-white tracking-wide">
            La Tienda Sin Culpa
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Convierte tu oro ganado en recompensas reales tras derrotar villanos.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-2 font-mono-tabular text-lg font-bold text-amber-300">
            <Coins className="w-5 h-5 text-amber-400" />
            <span>{gold} Oro</span>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            {showForm ? 'Cerrar formulario' : 'Crear Vale'}
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="bg-emerald-950/60 border border-emerald-500/50 rounded-xl px-4 py-3 flex items-center gap-2.5 text-sm text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Custom Voucher Creation Form */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-[#0f141f] border border-amber-500/40 rounded-xl p-5 space-y-4"
        >
          <h3 className="font-display text-xl font-bold text-white">
            Nuevo Vale de Recompensa
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="reward-title" className="block text-xs font-medium text-slate-300 mb-1">
                Nombre del vale
              </label>
              <input
                id="reward-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. 1 hora de Valorant con amigos"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label htmlFor="reward-cost" className="block text-xs font-medium text-slate-300 mb-1">
                Coste (Oro)
              </label>
              <input
                id="reward-cost"
                type="number"
                min={10}
                step={5}
                value={cost}
                onChange={(e) => setCost(Math.max(10, Number(e.target.value) || 10))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono-tabular text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label htmlFor="reward-cat" className="block text-xs font-medium text-slate-300 mb-1">
                Categoría
              </label>
              <select
                id="reward-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ShopReward['category'])}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
              >
                <option value="gaming">Gaming</option>
                <option value="ocio">Ocio</option>
                <option value="comida">Comida</option>
                <option value="custom">Personalizado</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="reward-desc" className="block text-xs font-medium text-slate-300 mb-1">
              Descripción opcional
            </label>
            <input
              id="reward-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej. Sin revisar el móvil ni remordimientos"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-lg transition-colors"
            >
              Guardar en Tienda
            </button>
          </div>
        </form>
      )}

      {/* Rewards Grid + Redeemed Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {rewards.map((reward) => {
            const canAfford = gold >= reward.cost;
            return (
              <article
                key={reward.id}
                className="bg-[#0f141f] border border-slate-800/90 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                        <CategoryIcon category={reward.category} />
                      </div>
                      <span className="text-xs text-slate-400 font-medium">
                        {CATEGORY_LABELS[reward.category]}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteReward(reward.id)}
                      aria-label={`Eliminar recompensa ${reward.title}`}
                      className="p-1 text-slate-500 hover:text-rose-400 transition-colors rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="text-base font-semibold text-white leading-snug">
                    {reward.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {reward.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 font-mono-tabular text-sm font-bold text-amber-300">
                    <Coins className="w-4 h-4 text-amber-400" />
                    <span>{reward.cost} Oro</span>
                  </div>

                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => handleRedeem(reward)}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      canAfford
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? 'Canjear' : `Faltan ${reward.cost - gold} Oro`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Redeemed History Sidebar */}
        <aside className="lg:col-span-4 bg-[#0f141f] border border-slate-800/90 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-white">
              Recompensas Canjeadas
            </h3>
            <span className="text-xs font-mono-tabular text-slate-400">
              {redemptions.length}
            </span>
          </div>

          {redemptions.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">
              Aún no has canjeado ningún vale. Derrota villanos para acumular oro.
            </p>
          ) : (
            <ul className="divide-y divide-slate-800/80">
              {redemptions.slice(0, 10).map((item) => (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-200 truncate">
                      {item.rewardTitle}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {new Date(item.redeemedAt).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-amber-300 shrink-0">
                    -{item.cost} Oro
                  </span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </section>
  );
}
