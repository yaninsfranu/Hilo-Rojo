import { useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full';
}

export function PWAInstallButton({ variant = 'compact' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'full') {
      return (
        <div className="flex items-center gap-2.5 rounded-[2px] border border-accent-border bg-accent-soft px-3.5 py-2.5 text-xs font-medium text-accent-deep">
          <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Ya está instalada en este dispositivo.</span>
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === 'full' ? (
        <button
          type="button"
          onClick={handleClick}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[2px] bg-accent px-4 py-2.5 text-sm font-semibold text-accent-on transition-colors hover:bg-accent-hover active:scale-[0.99]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {isInstallable
            ? 'Instalar app en este teléfono'
            : 'Cómo instalar en tu teléfono'}
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          title="Instalar Hilo Rojo"
          className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] border border-line-input bg-recessed px-2.5 py-1 text-xs font-medium text-ink-control transition-colors hover:border-accent hover:text-accent"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden md:inline">Instalar</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/65 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-none border border-line bg-surface p-6 pb-safe sm:rounded-[2px]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="pwa-guide-title"
                  className="font-display text-lg font-semibold text-ink sm:text-xl"
                >
                  Instalar Hilo Rojo
                </h3>
                <p className="mt-1 text-xs text-ink-muted">
                  Úsala como una app en tu pantalla de inicio, incluso sin conexión.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar guía de instalación"
                className="flex h-9 w-9 items-center justify-center rounded-[2px] text-ink-muted hover:bg-sub hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-5 space-y-3 text-sm text-ink-body">
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border border-accent-border bg-accent-soft font-mono text-xs font-medium text-accent-deep">
                    1
                  </span>
                  <span>
                    Toca el botón{' '}
                    <strong className="inline-flex items-center gap-1 font-medium text-ink">
                      Compartir <Share className="h-3.5 w-3.5" aria-hidden="true" />
                    </strong>{' '}
                    en la barra de Safari.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border border-accent-border bg-accent-soft font-mono text-xs font-medium text-accent-deep">
                    2
                  </span>
                  <span>
                    Baja y selecciona{' '}
                    <strong className="font-medium text-ink">
                      Añadir a pantalla de inicio
                    </strong>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border border-accent-border bg-accent-soft font-mono text-xs font-medium text-accent-deep">
                    3
                  </span>
                  <span>
                    Pulsa <strong className="font-medium text-ink">Añadir</strong> y listo.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-5 space-y-3 text-sm text-ink-body">
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border border-accent-border bg-accent-soft font-mono text-xs font-medium text-accent-deep">
                    1
                  </span>
                  <span>
                    Abre el menú del navegador (los tres puntos <strong className="text-ink">⋮</strong>).
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border border-accent-border bg-accent-soft font-mono text-xs font-medium text-accent-deep">
                    2
                  </span>
                  <span>
                    Elige{' '}
                    <strong className="font-medium text-ink">
                      Instalar aplicación
                    </strong>{' '}
                    o{' '}
                    <strong className="font-medium text-ink">
                      Añadir a pantalla de inicio
                    </strong>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border border-accent-border bg-accent-soft font-mono text-xs font-medium text-accent-deep">
                    3
                  </span>
                  <span>
                    Si estás viéndola dentro de una vista previa, ábrela en tu navegador normal primero.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 min-h-[42px] w-full rounded-[2px] border border-line bg-recessed px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sub"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-4 z-50 flex items-center justify-center gap-2 rounded-[2px] border border-accent-border bg-surface px-4 py-2.5 text-xs font-medium text-ink sm:bottom-5 sm:left-5 sm:right-auto"
    >
      <WifiOff className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
      <span>Sin conexión · tus cambios se guardan en este dispositivo.</span>
    </div>
  );
}
