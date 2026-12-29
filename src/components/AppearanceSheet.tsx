import { Check, Moon, Sun, X } from 'lucide-react';
import {
  ACCENT_PALETTES,
  AccentPaletteId,
  ThemeMode,
} from '../types/story';
import { PWAInstallButton } from './PWAInstallButton';

interface AppearanceSheetProps {
  open: boolean;
  theme: ThemeMode;
  accent: AccentPaletteId;
  onChangeTheme: (mode: ThemeMode) => void;
  onChangeAccent: (accent: AccentPaletteId) => void;
  onClose: () => void;
}

export function AppearanceSheet({
  open,
  theme,
  accent,
  onChangeTheme,
  onChangeAccent,
  onClose,
}: AppearanceSheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="appearance-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl border border-line bg-surface p-6 pb-safe shadow-2xl sm:rounded-2xl"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="appearance-title"
              className="font-display text-2xl font-semibold tracking-tight text-ink"
            >
              Estilo y colores
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Personaliza la luz, la paleta y lleva Hilo Rojo en tu pantalla de inicio.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector de estilo"
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-sub hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Claro / Oscuro segmented control */}
        <div className="mt-6">
          <p className="text-xs font-medium text-ink-muted">Modo de luz</p>
          <div
            role="group"
            aria-label="Modo de luz"
            className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl bg-sub p-1"
          >
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              aria-pressed={theme === 'light'}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors ${
                theme === 'light'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              Claro
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Moon className="h-4 w-4" aria-hidden="true" />
              Oscuro
            </button>
          </div>
        </div>

        {/* 6 selectable color palettes */}
        <div className="mt-6">
          <p className="text-xs font-medium text-ink-muted">Paleta de color</p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {ACCENT_PALETTES.map((palette) => {
              const selected = palette.id === accent;
              const swatch =
                theme === 'dark' ? palette.swatchDark : palette.swatchLight;
              const bgPreview =
                theme === 'dark' ? palette.bgPreviewDark : palette.bgPreviewLight;
              return (
                <button
                  key={palette.id}
                  type="button"
                  onClick={() => onChangeAccent(palette.id)}
                  aria-pressed={selected}
                  className={`flex min-h-[56px] items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
                    selected
                      ? 'border-accent bg-accent-soft ring-1 ring-accent'
                      : 'border-line bg-surface-soft hover:border-line-input'
                  }`}
                >
                  <span
                    className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/10"
                    style={{ backgroundColor: bgPreview }}
                    aria-hidden="true"
                  >
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded-full"
                      style={{ backgroundColor: swatch }}
                    >
                      {selected && (
                        <Check
                          className="h-3 w-3"
                          style={{
                            color: theme === 'dark' ? '#121210' : '#FFFFFF',
                          }}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </span>
                  <span className="truncate text-sm font-medium text-ink">
                    {palette.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Install PWA section */}
        <div className="mt-6 border-t border-line-soft pt-5">
          <PWAInstallButton variant="full" />
        </div>
      </div>
    </div>
  );
}
