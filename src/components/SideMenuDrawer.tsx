import { useEffect } from 'react';
import {
  Award,
  BookOpen,
  GitBranch,
  Home,
  Moon,
  Network,
  Palette,
  Sun,
  Users,
  X,
} from 'lucide-react';
import {
  ACCENT_PALETTES,
  AccentPaletteId,
  AppView,
  Story,
  ThemeMode,
} from '../types/story';
import { PWAInstallButton } from './PWAInstallButton';

interface SideMenuDrawerProps {
  open: boolean;
  currentView: AppView;
  activeStory: Story | undefined;
  theme: ThemeMode;
  accent: AccentPaletteId;
  unlockedAchievements: number;
  totalAchievements: number;
  onClose: () => void;
  onNavigate: (view: AppView) => void;
  onToggleTheme: (mode: ThemeMode) => void;
  onOpenAppearance: () => void;
}

const MENU_ITEMS: {
  id: AppView;
  label: string;
  subtitle: string;
  Icon: typeof Home;
}[] = [
  { id: 'inicio', label: 'Inicio', subtitle: 'Bloc de historias', Icon: Home },
  {
    id: 'telarana',
    label: 'Telaraña',
    subtitle: 'Mapa de hilos',
    Icon: Network,
  },
  {
    id: 'personajes',
    label: 'Personajes',
    subtitle: 'Fichas y notas',
    Icon: Users,
  },
  {
    id: 'tramas',
    label: 'Tramas',
    subtitle: 'Arcos y ritmo',
    Icon: GitBranch,
  },
  {
    id: 'capitulos',
    label: 'Capítulos',
    subtitle: 'Estructura y texto',
    Icon: BookOpen,
  },
  {
    id: 'logros',
    label: 'Logros',
    subtitle: 'Metas y avance',
    Icon: Award,
  },
];

export function SideMenuDrawer({
  open,
  currentView,
  activeStory,
  theme,
  accent,
  unlockedAchievements,
  totalAchievements,
  onClose,
  onNavigate,
  onToggleTheme,
  onOpenAppearance,
}: SideMenuDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const palette =
    ACCENT_PALETTES.find((p) => p.id === accent) ?? ACCENT_PALETTES[0];
  const swatch = theme === 'dark' ? palette.swatchDark : palette.swatchLight;

  return (
    <div
      className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Menú principal"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-[280px] max-w-[84vw] flex-col border-r border-line bg-surface"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-line-soft px-4 py-3.5 pt-safe">
          <div className="min-w-0">
            <p className="font-display text-base font-semibold leading-none tracking-tight text-ink">
              Hilo Rojo
            </p>
            {activeStory && (
              <p className="mt-1.5 truncate text-[11px] text-ink-muted">
                {activeStory.title}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] text-ink-muted transition-colors hover:bg-sub hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation List */}
        <nav
          aria-label="Secciones"
          className="studio-scroll flex-1 overflow-y-auto px-3 py-3"
        >
          <ul className="space-y-0.5">
            {MENU_ITEMS.map(({ id, label, subtitle, Icon }) => {
              const active = currentView === id;
              const isLogros = id === 'logros';
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(id);
                      onClose();
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[46px] w-full items-center gap-3 rounded-[2px] border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-accent-border bg-accent-soft text-accent-deep'
                        : 'border-transparent text-ink-control hover:bg-sub hover:text-ink'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] ${
                        active
                          ? 'bg-accent text-accent-on'
                          : 'bg-recessed text-ink-muted'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium leading-tight">
                        {label}
                      </span>
                      <span className="block truncate text-[11px] text-ink-muted">
                        {subtitle}
                      </span>
                    </span>
                    {isLogros && (
                      <span className="font-mono shrink-0 text-[11px] tabular-nums text-ink-muted">
                        {unlockedAchievements}/{totalAchievements}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom Appearance & Install Controls */}
        <div className="space-y-2 border-t border-line-soft p-3.5 pb-safe">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onToggleTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-[2px] border border-line-input bg-recessed px-2.5 text-xs font-medium text-ink-control transition-colors hover:border-accent hover:text-accent"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  Claro
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  Oscuro
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAppearance();
              }}
              className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-[2px] border border-line-input bg-recessed px-2.5 text-xs font-medium text-ink-control transition-colors hover:border-accent hover:text-accent"
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-[1px] border border-white/15"
                style={{ backgroundColor: swatch }}
              />
              <Palette className="h-3.5 w-3.5 sm:hidden" aria-hidden="true" />
              <span className="truncate">{palette.name}</span>
            </button>
          </div>

          <PWAInstallButton variant="full" />
        </div>
      </aside>
    </div>
  );
}
