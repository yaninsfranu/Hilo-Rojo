import { Download, Moon, Palette, PencilLine, Sun } from 'lucide-react';
import {
  ACCENT_PALETTES,
  AccentPaletteId,
  AppView,
  Story,
  ThemeMode,
} from '../types/story';

interface WorkspaceBarProps {
  currentView: AppView;
  stories: Story[];
  activeStory: Story | undefined;
  theme: ThemeMode;
  accent: AccentPaletteId;
  onSelectStory: (id: string) => void;
  onToggleTheme: (mode: ThemeMode) => void;
  onOpenAppearance: () => void;
  onEditStory: () => void;
  onExportMarkdown: () => void;
}

export function WorkspaceBar({
  currentView,
  stories,
  activeStory,
  theme,
  accent,
  onSelectStory,
  onToggleTheme,
  onOpenAppearance,
  onEditStory,
  onExportMarkdown,
}: WorkspaceBarProps) {
  const palette =
    ACCENT_PALETTES.find((p) => p.id === accent) ?? ACCENT_PALETTES[0];
  const swatch = theme === 'dark' ? palette.swatchDark : palette.swatchLight;

  const isStoryView =
    currentView !== 'inicio' && currentView !== 'logros' && Boolean(activeStory);

  if (!isStoryView) {
    return null;
  }

  return (
    <div className="border-b border-line-soft bg-surface-soft">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-2 px-4 py-1.5 sm:gap-3 sm:px-8 sm:py-2">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <label htmlFor="story-switcher" className="sr-only">
            Historia activa
          </label>
          <select
            id="story-switcher"
            value={activeStory!.id}
            onChange={(e) => onSelectStory(e.target.value)}
            className="font-display max-w-[180px] truncate rounded-[2px] border border-line-input bg-recessed px-2.5 py-1 text-xs font-medium text-ink transition-colors focus:border-accent focus:outline-none sm:max-w-[280px] sm:py-1.5 sm:text-sm"
          >
            {stories.map((story) => (
              <option key={story.id} value={story.id}>
                {story.title}
              </option>
            ))}
          </select>
          <span className="hidden text-xs text-ink-muted md:inline">
            {activeStory!.genre} · {activeStory!.status}
          </span>
          <button
            type="button"
            onClick={onEditStory}
            title="Editar ficha de la historia"
            aria-label="Editar ficha de la historia"
            className="inline-flex min-h-[32px] shrink-0 items-center gap-1 whitespace-nowrap rounded-[2px] px-2 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-sub hover:text-ink"
          >
            <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Editar</span>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onExportMarkdown}
            title="Exportar historia"
            aria-label="Exportar historia"
            className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] border border-line-input bg-recessed px-2.5 py-1 text-xs font-medium text-ink-control transition-colors hover:border-accent hover:text-accent"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Exportar</span>
          </button>

          <button
            type="button"
            onClick={onOpenAppearance}
            title="Cambiar colores y estilo"
            aria-label="Cambiar colores y estilo"
            className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] border border-line-input bg-recessed px-2.5 py-1 text-xs font-medium text-ink-control transition-colors hover:border-accent hover:text-accent"
          >
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-[1px] border border-white/15"
              style={{ backgroundColor: swatch }}
            />
            <Palette className="h-3.5 w-3.5 sm:hidden" aria-hidden="true" />
            <span className="hidden sm:inline">{palette.name}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={
              theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
            }
            className="inline-flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center rounded-[2px] border border-line-input bg-recessed text-ink-control transition-colors hover:border-accent hover:text-accent"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
