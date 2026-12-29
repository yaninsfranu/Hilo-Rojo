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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="appearance-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-none border border-line bg-surface p-6 pb-safe sm:rounded-[2px]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="appearance-title"
              className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl"
            >
              Estilo y colores
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Elige el modo de luz, el acento y lleva Hilo Rojo en tu teléfono.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector de estilo"
            className="flex h-9 w-9 items-center justify-center rounded-[2px] text-ink-muted transition-colors hover:bg-sub hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Oscuro / Claro segmented control */}
        <div className="mt-6">
          <p className="text-xs font-medium text-ink-muted">Modo de luz</p>
          <div
            role="group"
            aria-label="Modo de luz"
            className="mt-2 grid grid-cols-2 gap-1 rounded-[2px] border border-line-soft bg-recessed p-1"
          >
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`flex min-h-[42px] items-center justify-center gap-2 rounded-[2px] text-sm font-medium transition-colors ${
                theme === 'dark'
                  ? 'border border-line bg-surface text-ink'
                  : 'border border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              <Moon className="h-4 w-4" aria-hidden="true" />
              Oscuro
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              aria-pressed={theme === 'light'}
              className={`flex min-h-[42px] items-center justify-center gap-2 rounded-[2px] text-sm font-medium transition-colors ${
                theme === 'light'
                  ? 'border border-line bg-surface text-ink'
                  : 'border border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              Claro
            </button>
          </div>
        </div>

        {/* 6 selectable architectural color palettes */}
        <div className="mt-6">
          <p className="text-xs font-medium text-ink-muted">Paleta de color</p>
          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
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
                  className={`flex min-h-[52px] items-center gap-2.5 rounded-[2px] border px-3 py-2 text-left transition-colors ${
                    selected
                      ? 'border-accent bg-accent-soft'
                      : 'border-line-soft bg-recessed hover:border-line-input'
                  }`}
                >
                  <span
                    className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border border-white/15"
                    style={{ backgroundColor: bgPreview }}
                    aria-hidden="true"
                  >
                    <span
                      className="flex h-4 w-4 items-center justify-center rounded-[1px]"
                      style={{ backgroundColor: swatch }}
                    >
                      {selected && (
                        <Check
                          className="h-2.5 w-2.5"
                          style={{
                            color: theme === 'dark' ? '#0B0E14' : '#FFFFFF',
                          }}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </span>
                  <span className="truncate text-xs font-medium text-ink sm:text-sm">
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
