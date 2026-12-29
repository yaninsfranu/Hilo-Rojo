import { FormEvent, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Feather,
  Flame,
  GitBranch,
  Network,
  Plus,
  Users,
} from 'lucide-react';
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

const ACHIEVEMENT_ICONS: Record<string, typeof Award> = {
  'first-story': BookOpen,
  'first-character': Users,
  'first-thread': Network,
  'first-plot': GitBranch,
  'words-100': Feather,
  'words-500': Flame,
  'chapter-done': CheckCircle2,
  'web-5': Network,
};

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
  const totalCharacters = stories.reduce(
    (sum, s) => sum + s.characters.length,
    0
  );
  const totalConnections = stories.reduce(
    (sum, s) => sum + s.connections.length,
    0
  );
  const totalPlots = stories.reduce((sum, s) => sum + s.plots.length, 0);
  const writtenChapters = stories.reduce(
    (sum, s) =>
      sum + (s.chapters ?? []).filter((ch) => ch.status === 'Escrito').length,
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
      title: '100 palabras hoy',
      description: 'Escribe o suma 100 palabras en un día.',
      current: Math.min(bestDayWords, 100),
      target: 100,
      unit: 'palabras',
      unlocked: bestDayWords >= 100,
    },
    {
      id: 'words-500',
      title: '500 palabras hoy',
      description: 'Alcanza 500 palabras en una sola jornada.',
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
      description: 'Une cinco hilos entre tus personajes.',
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

interface AchievementsViewProps {
  stories: Story[];
  progress: WritingProgress;
  onLogWords: (amount: number) => void;
  onChangeDailyGoal: (goal: number) => void;
}

type AchievementFilter = 'todos' | 'completados' | 'pendientes';

export function AchievementsView({
  stories,
  progress,
  onLogWords,
  onChangeDailyGoal,
}: AchievementsViewProps) {
  const [manualWords, setManualWords] = useState('');
  const [filter, setFilter] = useState<AchievementFilter>('todos');
  const { items, todayWords, bestDayWords, unlockedCount } =
    computeAchievements(stories, progress);

  const goalPct = Math.min(
    100,
    Math.round((todayWords / progress.dailyGoal) * 100)
  );
  const ringRadius = 30;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - goalPct / 100);

  const filteredItems = items.filter((item) => {
    if (filter === 'completados') return item.unlocked;
    if (filter === 'pendientes') return !item.unlocked;
    return true;
  });

  const handleLog = (e: FormEvent) => {
    e.preventDefault();
    const num = Math.round(Number(manualWords));
    if (!Number.isFinite(num) || num <= 0) return;
    onLogWords(num);
    setManualWords('');
  };

  const encouragement =
    goalPct >= 100
      ? '¡Cumpliste tu meta de hoy!'
      : goalPct >= 50
      ? 'Vas a mitad de camino, sigue así.'
      : todayWords > 0
      ? 'Buen comienzo, cada palabra suma.'
      : 'Anota tus primeras palabras del día.';

  return (
    <main className="mx-auto max-w-[1040px] px-4 pb-12 pt-5 sm:px-8 sm:pb-16 sm:pt-9">
      {/* Compact Header */}
      <div className="mb-5 sm:mb-7">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Logros de escritura
        </h1>
        <p className="mt-1 text-xs text-ink-muted sm:text-sm">
          {encouragement}
        </p>
      </div>

      {/* Friendly Daily Goal Card with Circular Progress Ring */}
      <section className="rounded-2xl border border-line-soft bg-surface p-4 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="relative flex h-[74px] w-[74px] shrink-0 items-center justify-center sm:h-[84px] sm:w-[84px]">
            <svg
              viewBox="0 0 72 72"
              className="h-full w-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="36"
                cy="36"
                r={ringRadius}
                fill="none"
                stroke="var(--bg-sub)"
                strokeWidth="6"
              />
              <circle
                cx="36"
                cy="36"
                r={ringRadius}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-300"
              />
            </svg>
            <span className="font-mono absolute text-sm font-medium tabular-nums text-ink">
              {goalPct}%
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs text-ink-muted">Hoy has escrito</p>
            <p className="font-display mt-0.5 text-2xl font-semibold leading-tight tabular-nums text-ink sm:text-3xl">
              {todayWords}{' '}
              <span className="font-sans text-xs font-normal text-ink-muted sm:text-sm">
                / {progress.dailyGoal} palabras
              </span>
            </p>
            <p className="mt-1 text-[11px] tabular-nums text-ink-muted sm:text-xs">
              {unlockedCount}/{items.length} logros · Récord: {bestDayWords} pal.
            </p>
          </div>
        </div>

        {/* One-tap quick add + custom input */}
        <div className="mt-4 flex flex-col gap-2.5 border-t border-line-soft pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-0.5 text-[11px] text-ink-muted">
              Sumar rápido:
            </span>
            {[50, 100, 250].map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => onLogWords(amount)}
                className="font-mono min-h-[34px] rounded-lg border border-line-input bg-recessed px-2.5 py-1 text-xs font-medium tabular-nums text-ink transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent-deep active:scale-95"
              >
                +{amount}
              </button>
            ))}
          </div>

          <form onSubmit={handleLog} className="flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              max={50000}
              value={manualWords}
              onChange={(e) => setManualWords(e.target.value)}
              placeholder="Otra cantidad"
              aria-label="Registrar palabras escritas hoy"
              className="min-h-[36px] w-full flex-1 rounded-lg border border-line-input bg-recessed px-3 py-1 text-xs tabular-nums text-ink placeholder:text-ink-placeholder focus:border-accent focus:bg-surface focus:outline-none sm:w-28 sm:flex-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-accent px-3 py-1 text-xs font-medium text-accent-on transition-colors hover:bg-accent-hover active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Sumar
            </button>
          </form>
        </div>

        {/* Daily goal selector */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-muted">
          <span>Meta diaria:</span>
          {[100, 250, 500, 1000].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onChangeDailyGoal(g)}
              className={`font-mono rounded-md px-2 py-0.5 tabular-nums transition-colors ${
                progress.dailyGoal === g
                  ? 'bg-accent-soft font-medium text-accent-deep'
                  : 'hover:bg-sub hover:text-ink'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </section>

      {/* Filter Tabs */}
      <div
        role="group"
        aria-label="Filtrar logros"
        className="mt-5 flex items-center gap-1.5"
      >
        {(
          [
            { id: 'todos', label: `Todos (${items.length})` },
            { id: 'completados', label: `Completados (${unlockedCount})` },
            {
              id: 'pendientes',
              label: `Por lograr (${items.length - unlockedCount})`,
            },
          ] as { id: AchievementFilter; label: string }[]
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'bg-accent text-accent-on'
                  : 'text-ink-muted hover:bg-sub hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Compact Friendly Grid (2 cols on mobile, 4 on desktop) */}
      {filteredItems.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-line-input bg-surface-soft px-5 py-8 text-center">
          <p className="font-display text-base font-semibold text-ink">
            {filter === 'completados'
              ? 'Aún no has completado logros'
              : '¡Completaste todos los logros!'}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {filter === 'completados'
              ? 'Crea una historia o suma palabras para desbloquear el primero.'
              : 'Disfruta escribiendo a tu ritmo.'}
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
          {filteredItems.map((item) => {
            const pct = Math.min(
              100,
              Math.round((item.current / item.target) * 100)
            );
            const Icon = ACHIEVEMENT_ICONS[item.id] ?? Award;
            return (
              <article
                key={item.id}
                className={`flex flex-col rounded-2xl border p-3.5 transition-colors sm:p-4 ${
                  item.unlocked
                    ? 'border-accent-border bg-accent-soft'
                    : 'border-line-soft bg-surface'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      item.unlocked
                        ? 'bg-accent text-accent-on'
                        : 'bg-sub text-ink-muted'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {item.unlocked && (
                    <span
                      aria-label="Completado"
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-accent-on"
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <h2 className="font-display mt-2.5 text-sm font-semibold leading-snug text-ink sm:text-base">
                  {item.title}
                </h2>
                <p className="mt-1 flex-1 text-[11px] leading-relaxed text-ink-muted sm:text-xs">
                  {item.description}
                </p>

                <div className="mt-3 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sub">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-accent transition-all duration-300"
                    />
                  </div>
                  <span className="font-mono text-[10px] tabular-nums text-ink-muted sm:text-[11px]">
                    {item.current}/{item.target}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
