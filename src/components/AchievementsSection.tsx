import { FormEvent, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { Story, WritingProgress } from '../types/story';
import { getTodayKey } from '../utils/storage';

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  unit: string;
  unlocked: boolean;
}

export function computeAchievements(
  stories: Story[],
  progress: WritingProgress
): {
  items: AchievementItem[];
  todayWords: number;
  bestDayWords: number;
  unlockedCount: number;
} {
  const todayKey = getTodayKey();
  const todayWords = progress.dailyWords[todayKey] ?? 0;
  const bestDayWords = Object.values(progress.dailyWords).reduce(
    (max, val) => Math.max(max, val),
    0
  );

  const totalStories = stories.length;
  const totalCharacters = stories.reduce((sum, s) => sum + s.characters.length, 0);
  const totalConnections = stories.reduce((sum, s) => sum + s.connections.length, 0);
  const totalPlots = stories.reduce((sum, s) => sum + s.plots.length, 0);
  const writtenChapters = stories.reduce(
    (sum, s) => sum + (s.chapters ?? []).filter((ch) => ch.status === 'Escrito').length,
    0
  );

  const items: AchievementItem[] = [
    {
      id: 'first-story',
      title: 'Primera página',
      description: 'Crea tu primera historia.',
      current: Math.min(totalStories, 1),
      target: 1,
      unit: 'historia',
      unlocked: totalStories >= 1,
    },
    {
      id: 'first-character',
      title: 'Primer rostro',
      description: 'Añade tu primer personaje.',
      current: Math.min(totalCharacters, 1),
      target: 1,
      unit: 'personaje',
      unlocked: totalCharacters >= 1,
    },
    {
      id: 'first-thread',
      title: 'Primer hilo',
      description: 'Conecta dos personajes en la telaraña.',
      current: Math.min(totalConnections, 1),
      target: 1,
      unit: 'hilo',
      unlocked: totalConnections >= 1,
    },
    {
      id: 'first-plot',
      title: 'Primera trama',
      description: 'Crea una trama principal.',
      current: Math.min(totalPlots, 1),
      target: 1,
      unit: 'trama',
      unlocked: totalPlots >= 1,
    },
    {
      id: 'words-100',
      title: '100 palabras en un día',
      description: 'Escribe o registra 100 palabras en una jornada.',
      current: Math.min(bestDayWords, 100),
      target: 100,
      unit: 'palabras',
      unlocked: bestDayWords >= 100,
    },
    {
      id: 'words-500',
      title: '500 palabras en un día',
      description: 'Llega a 500 palabras en una sola sesión o día.',
      current: Math.min(bestDayWords, 500),
      target: 500,
      unit: 'palabras',
      unlocked: bestDayWords >= 500,
    },
    {
      id: 'chapter-done',
      title: 'Capítulo cerrado',
      description: 'Marca un capítulo como escrito.',
      current: Math.min(writtenChapters, 1),
      target: 1,
      unit: 'capítulo',
      unlocked: writtenChapters >= 1,
    },
    {
      id: 'web-5',
      title: 'Red en marcha',
      description: 'Conecta cinco hilos entre tus personajes.',
      current: Math.min(totalConnections, 5),
      target: 5,
      unit: 'hilos',
      unlocked: totalConnections >= 5,
    },
  ];

  return {
    items,
    todayWords,
    bestDayWords,
    unlockedCount: items.filter((a) => a.unlocked).length,
  };
}

interface AchievementsContentProps {
  stories: Story[];
  progress: WritingProgress;
  onLogWords: (amount: number) => void;
  onChangeDailyGoal: (goal: number) => void;
  compact?: boolean;
}

export function AchievementsContent({
  stories,
  progress,
  onLogWords,
  onChangeDailyGoal,
}: AchievementsContentProps) {
  const [manualWords, setManualWords] = useState('');
  const { items, todayWords, unlockedCount } = computeAchievements(stories, progress);
  const goalPct = Math.min(100, Math.round((todayWords / progress.dailyGoal) * 100));

  const handleLog = (e: FormEvent) => {
    e.preventDefault();
    const num = Math.round(Number(manualWords));
    if (!Number.isFinite(num) || num <= 0) return;
    onLogWords(num);
    setManualWords('');
  };

  return (
    <div className="space-y-6">
      {/* Daily word counter & gentle manual log */}
      <div className="rounded-2xl border border-[#CFC6B4] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#474036] dark:bg-[#231F1B]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#524C42] dark:text-[#BEB4A4]">
              Meta de hoy
            </p>
            <p className="font-display mt-1 text-2xl font-semibold tabular-nums text-[#1B1916] dark:text-[#FAF6EE]">
              {todayWords}{' '}
              <span className="font-sans text-sm font-normal text-[#524C42] dark:text-[#BEB4A4]">
                / {progress.dailyGoal} palabras
              </span>
            </p>
          </div>

          <form onSubmit={handleLog} className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              min={1}
              max={50000}
              value={manualWords}
              onChange={(e) => setManualWords(e.target.value)}
              placeholder="Ej. 100"
              aria-label="Registrar palabras escritas hoy"
              className="w-24 rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3 py-1.5 text-xs tabular-nums text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-[#1E5B42] px-3 py-1.5 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#154531] dark:bg-[#7CD0A1] dark:text-[#0E2016]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Sumar palabras
            </button>
          </form>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#E6E0D3] dark:bg-[#332E27]">
          <div
            style={{ width: `${goalPct}%` }}
            className="h-full rounded-full bg-[#1E5B42] transition-all duration-300 dark:bg-[#7CD0A1]"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#524C42] dark:text-[#BEB4A4]">
          <span className="tabular-nums">
            {unlockedCount} de {items.length} logros completados
          </span>
          <div className="flex items-center gap-2">
            <span>Meta diaria:</span>
            {[100, 250, 500, 1000].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onChangeDailyGoal(g)}
                className={`font-mono rounded px-1.5 py-0.5 tabular-nums transition-colors ${
                  progress.dailyGoal === g
                    ? 'bg-[#1E5B42]/12 font-medium text-[#133D2B] dark:bg-[#7CD0A1]/20 dark:text-[#D1F2DF]'
                    : 'hover:text-[#1B1916] dark:hover:text-[#FAF6EE]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Achievement Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const pct = Math.min(100, Math.round((item.current / item.target) * 100));
          return (
            <article
              key={item.id}
              className={`rounded-xl border p-4 transition-colors ${
                item.unlocked
                  ? 'border-[#1E5B42]/50 bg-[#E6F1EB] dark:border-[#7CD0A1]/50 dark:bg-[#1C2F25]'
                  : 'border-[#CFC6B4] bg-[#FFFFFF] dark:border-[#474036] dark:bg-[#231F1B]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-semibold leading-snug text-[#1B1916] dark:text-[#FAF6EE]">
                  {item.title}
                </h3>
                <span
                  aria-label={item.unlocked ? 'Completado' : 'En progreso'}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                    item.unlocked
                      ? 'bg-[#1E5B42] text-[#FFFFFF] dark:bg-[#7CD0A1] dark:text-[#0E2016]'
                      : 'border border-[#BBAE9A] dark:border-[#5F5548]'
                  }`}
                >
                  {item.unlocked && <Check className="h-3 w-3" />}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#524C42] dark:text-[#BEB4A4]">
                {item.description}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#DDD5C5] dark:bg-[#3A342C]">
                  <div
                    style={{ width: `${pct}%` }}
                    className="h-full rounded-full bg-[#1E5B42] transition-all duration-300 dark:bg-[#7CD0A1]"
                  />
                </div>
                <span className="font-mono text-[11px] tabular-nums text-[#524C42] dark:text-[#BEB4A4]">
                  {item.current}/{item.target}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

interface AchievementsModalProps {
  open: boolean;
  stories: Story[];
  progress: WritingProgress;
  onClose: () => void;
  onLogWords: (amount: number) => void;
  onChangeDailyGoal: (goal: number) => void;
}

export function AchievementsModal({
  open,
  stories,
  progress,
  onClose,
  onLogWords,
  onChangeDailyGoal,
}: AchievementsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#12110F]/45 p-4 backdrop-blur-[2px] dark:bg-black/65"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="studio-scroll max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#CFC6B4] bg-[#F2EEE5] p-6 shadow-xl sm:p-7 dark:border-[#474036] dark:bg-[#12110F]"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
              Logros de escritura
            </h2>
            <p className="mt-1 text-sm text-[#524C42] dark:text-[#BEB4A4]">
              Pequeños pasos para celebrar tu constancia cada día.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar logros"
            className="rounded-lg p-2 text-[#524C42] hover:bg-[#E6E0D3] dark:text-[#BEB4A4] dark:hover:bg-[#332E27]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <AchievementsContent
          stories={stories}
          progress={progress}
          onLogWords={onLogWords}
          onChangeDailyGoal={onChangeDailyGoal}
        />
      </div>
    </div>
  );
}
