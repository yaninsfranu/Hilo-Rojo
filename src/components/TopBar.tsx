import { Menu, Plus } from 'lucide-react';
import { AppView } from '../types/story';

interface TopBarProps {
  currentView: AppView;
  onOpenMenu: () => void;
  onNavigate: (view: AppView) => void;
  onOpenNewStory: () => void;
}

const VIEW_TITLES: Record<AppView, string> = {
  inicio: 'Hilo Rojo',
  telarana: 'Telaraña',
  personajes: 'Personajes',
  tramas: 'Tramas',
  capitulos: 'Capítulos',
  logros: 'Logros',
};

export function TopBar({
  currentView,
  onOpenMenu,
  onNavigate,
  onOpenNewStory,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line-soft bg-canvas/95 pt-safe backdrop-blur-sm">
      <div className="mx-auto flex h-13 max-w-[1280px] items-center justify-between gap-3 px-4 sm:h-14 sm:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Abrir menú de secciones"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-transparent text-ink transition-colors hover:border-line hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className="font-display shrink-0 whitespace-nowrap text-[17px] font-semibold tracking-tight text-ink transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-lg"
          >
            Hilo Rojo
          </button>

          {currentView !== 'inicio' && (
            <>
              <span aria-hidden="true" className="text-sm text-ink-placeholder">
                /
              </span>
              <span className="truncate text-sm font-medium text-ink-muted">
                {VIEW_TITLES[currentView]}
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenNewStory}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-on transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.98] sm:min-h-[38px] sm:px-4"
        >
          <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          <span className="sm:hidden">Nueva</span>
          <span className="hidden sm:inline">Nueva historia</span>
        </button>
      </div>
    </header>
  );
}
