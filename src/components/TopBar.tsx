import { AppView } from '../types/story';

interface TopBarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenNewStory: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'telarana', label: 'Telaraña' },
  { id: 'personajes', label: 'Personajes' },
  { id: 'tramas', label: 'Tramas' },
  { id: 'capitulos', label: 'Capítulos' },
];

export function TopBar({ currentView, onNavigate, onOpenNewStory }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#CFC6B4] bg-[#F2EEE5]/95 backdrop-blur-sm dark:border-[#474036] dark:bg-[#12110F]/95">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className="font-display shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight text-[#1B1916] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5B42] dark:text-[#FAF6EE] dark:focus-visible:ring-[#7CD0A1]"
        >
          Hilo Rojo
        </button>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-7 sm:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5B42] dark:focus-visible:ring-[#7CD0A1] ${
                  active
                    ? 'text-[#1B1916] dark:text-[#FAF6EE]'
                    : 'text-[#524C42] hover:text-[#1B1916] dark:text-[#BEB4A4] dark:hover:text-[#FAF6EE]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[2px] h-[2px] rounded-full bg-[#1E5B42] transition-opacity duration-150 dark:bg-[#7CD0A1] ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenNewStory}
          className="shrink-0 whitespace-nowrap rounded-lg bg-[#1E5B42] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#154531] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5B42] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2EEE5] dark:bg-[#7CD0A1] dark:text-[#0E2016] dark:hover:bg-[#98DDB6] dark:focus-visible:ring-[#7CD0A1] dark:focus-visible:ring-offset-[#12110F]"
        >
          Nueva historia
        </button>
      </div>

      {/* Compact mobile nav */}
      <nav
        aria-label="Navegación móvil"
        className="flex items-center justify-around border-t border-[#CFC6B4] px-2 py-1.5 sm:hidden dark:border-[#474036]"
      >
        {NAV_ITEMS.map((item) => {
          const active = currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`min-h-[36px] shrink-0 whitespace-nowrap px-3 text-xs font-medium transition-colors ${
                active
                  ? 'text-[#1E5B42] dark:text-[#7CD0A1]'
                  : 'text-[#524C42] dark:text-[#BEB4A4]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
