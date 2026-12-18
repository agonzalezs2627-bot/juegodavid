import { GameStateData } from '../types';

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export const INITIAL_GAME_STATE: GameStateData = {
  profile: {
    summonerName: 'PlayerOne',
    rank: 'Plata',
    lp: 64,
    gold: 140,
    winStreak: 2,
    bestStreak: 4,
    wins: 7,
    losses: 2,
  },
  tasks: [
    {
      id: 'task-elite-1',
      title: 'Corregir flujo de checkout y validación de errores',
      difficulty: 'elite',
      durationMinutes: 45,
      enrageDate: addDaysIso(1),
      status: 'pending',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      subtasks: [
        { id: 'sub-1', title: 'Reproducir bug con carrito vacío', completed: false },
        { id: 'sub-2', title: 'Validar respuesta del endpoint de stock', completed: false },
        { id: 'sub-3', title: 'Verificar mensajes de error en móvil', completed: false },
      ],
    },
    {
      id: 'task-minion-1',
      title: 'Despejar bandeja de entrada y responder correos',
      difficulty: 'minion',
      durationMinutes: 15,
      enrageDate: addDaysIso(0),
      status: 'pending',
      createdAt: new Date(Date.now() - 43200000).toISOString(),
      subtasks: [
        { id: 'sub-4', title: 'Archivar notificaciones antiguas', completed: false },
        { id: 'sub-5', title: 'Contestar 3 hilos prioritarios', completed: false },
      ],
    },
    {
      id: 'task-boss-1',
      title: 'Preparar arquitectura y presentación del proyecto trimestral',
      difficulty: 'raid_boss',
      durationMinutes: 60,
      enrageDate: addDaysIso(3),
      status: 'pending',
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      subtasks: [
        { id: 'sub-6', title: 'Recopilar métricas clave de rendimiento', completed: false },
        { id: 'sub-7', title: 'Estructurar diapositivas principales', completed: false },
        { id: 'sub-8', title: 'Diseñar comparativa de hitos', completed: false },
        { id: 'sub-9', title: 'Ensayar exposición de 10 minutos', completed: false },
      ],
    },
  ],
  rewards: [
    {
      id: 'reward-1',
      title: '1 partida de juego competitivo sin culpa',
      description: 'Ranked de Valorant, LoL o CS2 con conciencia limpia.',
      cost: 100,
      category: 'gaming',
    },
    {
      id: 'reward-2',
      title: '30 min de redes sociales',
      description: 'Descanso libre para revisar vídeos, streams o feeds.',
      cost: 50,
      category: 'ocio',
    },
    {
      id: 'reward-3',
      title: 'Snack favorito',
      description: 'Café especial, dulce o snack premium para recargar energía.',
      cost: 80,
      category: 'comida',
    },
    {
      id: 'reward-4',
      title: 'Episodio completo de serie o anime',
      description: 'Recompensa ideal tras derrotar a un Élite o Raid Boss.',
      cost: 90,
      category: 'ocio',
    },
  ],
  redemptions: [
    {
      id: 'red-1',
      rewardTitle: '30 min de redes sociales',
      cost: 50,
      redeemedAt: new Date(Date.now() - 7200000).toISOString(),
    },
  ],
  matches: [
    {
      id: 'match-1',
      taskTitle: 'Configurar entorno local y dependencias del proyecto',
      difficulty: 'minion',
      result: 'victory',
      lpDelta: 18,
      goldEarned: 40,
      afkCount: 0,
      critsLanded: 2,
      durationSeconds: 900,
      playedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    },
    {
      id: 'match-2',
      taskTitle: 'Refactorizar módulo de autenticación',
      difficulty: 'elite',
      result: 'victory',
      lpDelta: 32,
      goldEarned: 95,
      afkCount: 0,
      critsLanded: 3,
      durationSeconds: 2700,
      playedAt: new Date(Date.now() - 3600000 * 22).toISOString(),
    },
    {
      id: 'match-3',
      taskTitle: 'Redactar documentación técnica de API',
      difficulty: 'elite',
      result: 'surrender',
      lpDelta: -18,
      goldEarned: 0,
      afkCount: 1,
      critsLanded: 1,
      durationSeconds: 740,
      playedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    },
  ],
  soundEnabled: true,
};
