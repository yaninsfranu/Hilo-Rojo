import { Award, Download, Moon, PencilLine, Sun } from 'lucide-react';
import { AppView, Story, ThemeMode } from '../types/story';

interface WorkspaceBarProps {
  currentView: AppView;
  stories: Story[];
  activeStory: Story | undefined;
  theme: ThemeMode;
  unlockedAchievements: number;
  totalAchievements: number;
  onSelectStory: (id: string) => void;
  onToggleTheme: (mode: ThemeMode) => void;
  onEditStory: () => void;
  onExportMarkdown: () => void;
  onOpenAchievements: () => void;
}

export function WorkspaceBar({
  currentView,
  stories,
  activeStory,
  theme,
  unlockedAchievements,
  totalAchievements,
  onSelectStory,
  onToggleTheme,
  onEditStory,
  onExportMarkdown,
  onOpenAchievements,
}: WorkspaceBarProps) {
  return (
    <div className="border-b border-[#CFC6B4] bg-[#E6E0D3] dark:border-[#474036] dark:bg-[#1B1815]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-5 py-2 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          {currentView === 'inicio' ? (
            <p className="truncate text-xs text-[#524C42] dark:text-[#BEB4A4]">
              Tu cuaderno de escritura · Guardado en este navegador
            </p>
          ) : activeStory ? (
            <div className="flex min-w-0 items-center gap-2.5">
              <label htmlFor="story-switcher" className="sr-only">
                Historia activa
              </label>
              <select
                id="story-switcher"
                value={activeStory.id}
                onChange={(e) => onSelectStory(e.target.value)}
                className="font-display max-w-[240px] truncate rounded-md border border-[#C5BBAA] bg-[#FFFFFF] px-2.5 py-1 text-sm font-medium text-[#1B1916] transition-colors focus:border-[#1E5B42] focus:outline-none sm:max-w-[300px] dark:border-[#544B3F] dark:bg-[#282420] dark:text-[#FAF6EE] dark:focus:border-[#7CD0A1]"
              >
                {stories.map((story) => (
                  <option key={story.id} value={story.id}>
                    {story.title}
                  </option>
                ))}
              </select>
              <span className="hidden text-xs text-[#524C42] md:inline dark:text-[#BEB4A4]">
                {activeStory.genre} · {activeStory.status}
              </span>
              <button
                type="button"
                onClick={onEditStory}
                title="Editar ficha de la historia"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium text-[#524C42] transition-colors hover:bg-[#CFC6B4] hover:text-[#1B1916] dark:text-[#BEB4A4] dark:hover:bg-[#332E27] dark:hover:text-[#FAF6EE]"
              >
                <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Editar</span>
              </button>
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenAchievements}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#C5BBAA] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#2E2A24] transition-colors hover:border-[#1E5B42] hover:text-[#1E5B42] dark:border-[#544B3F] dark:bg-[#282420] dark:text-[#EBE4D7] dark:hover:border-[#7CD0A1] dark:hover:text-[#7CD0A1]"
          >
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Logros</span>
            <span className="font-mono text-[11px] tabular-nums opacity-75">
              {unlockedAchievements}/{totalAchievements}
            </span>
          </button>

          {currentView !== 'inicio' && activeStory && (
            <button
              type="button"
              onClick={onExportMarkdown}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#C5BBAA] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#2E2A24] transition-colors hover:border-[#9E927E] hover:text-[#1B1916] dark:border-[#544B3F] dark:bg-[#282420] dark:text-[#EBE4D7] dark:hover:border-[#736757] dark:hover:text-[#FAF6EE]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Exportar
            </button>
          )}

          <div
            role="group"
            aria-label="Tema visual"
            className="inline-flex items-center gap-0.5 rounded-lg bg-[#CFC6B4] p-0.5 dark:bg-[#2F2A24]"
          >
            <button
              type="button"
              onClick={() => onToggleTheme('light')}
              aria-pressed={theme === 'light'}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                theme === 'light'
                  ? 'bg-[#FFFFFF] text-[#1B1916] shadow-xs'
                  : 'text-[#524C42] hover:text-[#1B1916] dark:text-[#BEB4A4] dark:hover:text-[#FAF6EE]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              Claro
            </button>
            <button
              type="button"
              onClick={() => onToggleTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                theme === 'dark'
                  ? 'bg-[#231F1B] text-[#FAF6EE] shadow-xs dark:bg-[#12110F]'
                  : 'text-[#524C42] hover:text-[#1B1916] dark:text-[#BEB4A4] dark:hover:text-[#FAF6EE]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              Oscuro
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
