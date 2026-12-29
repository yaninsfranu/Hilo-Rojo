import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { STORY_GENRES, Story, StoryPrompt, StoryStatus } from '../types/story';

interface NewStoryModalProps {
  open: boolean;
  editingStory?: Story | null;
  initialPrompt?: StoryPrompt | null;
  onClose: () => void;
  onSave: (payload: {
    title: string;
    subtitle: string;
    genre: string;
    status: StoryStatus;
    setting: string;
    logline: string;
  }) => void;
}

const COVER_TONES = ['#1E3A66', '#4A3A1B', '#252B36', '#164234', '#1A3A52', '#4D2B1F'];

export function pickCoverTone(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % COVER_TONES.length;
  }
  return COVER_TONES[Math.abs(hash)];
}

export function NewStoryModal({
  open,
  editingStory,
  initialPrompt,
  onClose,
  onSave,
}: NewStoryModalProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [genre, setGenre] = useState(STORY_GENRES[0]);
  const [customGenre, setCustomGenre] = useState('');
  const [status, setStatus] = useState<StoryStatus>('Borrador');
  const [setting, setSetting] = useState('');
  const [logline, setLogline] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingStory) {
      setTitle(editingStory.title);
      setSubtitle(editingStory.subtitle);
      if (
        STORY_GENRES.includes(editingStory.genre) &&
        editingStory.genre !== 'Otro'
      ) {
        setGenre(editingStory.genre);
        setCustomGenre('');
      } else {
        setGenre('Otro');
        setCustomGenre(
          editingStory.genre === 'Otro' ? '' : editingStory.genre
        );
      }
      setStatus(editingStory.status);
      setSetting(editingStory.setting);
      setLogline(editingStory.logline);
    } else if (initialPrompt) {
      setTitle(initialPrompt.title);
      setSubtitle('');
      if (
        STORY_GENRES.includes(initialPrompt.genre) &&
        initialPrompt.genre !== 'Otro'
      ) {
        setGenre(initialPrompt.genre);
        setCustomGenre('');
      } else {
        setGenre('Otro');
        setCustomGenre(
          initialPrompt.genre === 'Otro' ? '' : initialPrompt.genre
        );
      }
      setStatus('Borrador');
      setSetting(initialPrompt.setting);
      setLogline(initialPrompt.logline);
    } else {
      setTitle('');
      setSubtitle('');
      setGenre(STORY_GENRES[0]);
      setCustomGenre('');
      setStatus('Borrador');
      setSetting('');
      setLogline('');
    }
  }, [open, editingStory, initialPrompt]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const finalGenre =
      genre === 'Otro' ? customGenre.trim() || 'Otro' : genre;
    onSave({
      title: title.trim(),
      subtitle: subtitle.trim(),
      genre: finalGenre,
      status,
      setting: setting.trim(),
      logline: logline.trim(),
    });
  };

  const inputCls =
    'mt-1.5 min-h-[44px] w-full rounded-[2px] border border-line-input bg-recessed px-3.5 py-2 text-base text-ink placeholder:text-ink-placeholder transition-colors focus:border-accent focus:outline-none sm:text-sm';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-modal-title"
      onClick={onClose}
    >
      <div
        className="studio-scroll max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-none border border-line bg-surface p-6 pb-safe sm:rounded-[2px] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line-soft pb-4">
          <div>
            <h2
              id="story-modal-title"
              className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl"
            >
              {editingStory ? 'Editar historia' : 'Nueva historia'}
            </h2>
            <p className="mt-1 text-xs text-ink-muted sm:text-sm">
              {editingStory
                ? 'Actualiza los datos principales de tu cuaderno.'
                : 'Dale un nombre sencillo y una primera idea para empezar.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="flex h-9 w-9 items-center justify-center rounded-[2px] text-ink-muted transition-colors hover:bg-sub hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="story-title"
              className="block text-xs font-medium text-ink sm:text-sm"
            >
              Título
            </label>
            <input
              id="story-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. La casa del árbol"
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="story-genre"
                className="block text-xs font-medium text-ink sm:text-sm"
              >
                Género
              </label>
              <select
                id="story-genre"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className={inputCls}
              >
                {STORY_GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="story-status"
                className="block text-xs font-medium text-ink sm:text-sm"
              >
                Estado
              </label>
              <select
                id="story-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as StoryStatus)}
                className={inputCls}
              >
                <option value="Borrador">Borrador</option>
                <option value="En desarrollo">En desarrollo</option>
                <option value="Revisión">Revisión</option>
                <option value="Terminada">Terminada</option>
              </select>
            </div>
          </div>

          {genre === 'Otro' && (
            <div>
              <label
                htmlFor="story-custom-genre"
                className="block text-xs font-medium text-ink sm:text-sm"
              >
                Escribe tu género
              </label>
              <input
                id="story-custom-genre"
                type="text"
                required
                autoFocus
                value={customGenre}
                onChange={(e) => setCustomGenre(e.target.value)}
                placeholder="Ej. Solarpunk, diario ficticio, fábula…"
                className={inputCls}
              />
            </div>
          )}

          <div>
            <label
              htmlFor="story-setting"
              className="block text-xs font-medium text-ink sm:text-sm"
            >
              Lugar y época{' '}
              <span className="font-normal text-ink-muted">(opcional)</span>
            </label>
            <input
              id="story-setting"
              type="text"
              value={setting}
              onChange={(e) => setSetting(e.target.value)}
              placeholder="Ej. Un pueblo de montaña en verano"
              className={inputCls}
            />
          </div>

          <div>
            <label
              htmlFor="story-logline"
              className="block text-xs font-medium text-ink sm:text-sm"
            >
              Idea principal{' '}
              <span className="font-normal text-ink-muted">(opcional)</span>
            </label>
            <textarea
              id="story-logline"
              rows={3}
              value={logline}
              onChange={(e) => setLogline(e.target.value)}
              placeholder="¿De qué trata tu historia o qué pregunta quieres explorar?"
              className="mt-1.5 w-full resize-none rounded-[2px] border border-line-input bg-recessed px-3.5 py-2.5 text-base leading-relaxed text-ink placeholder:text-ink-placeholder transition-colors focus:border-accent focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 pt-3 sm:flex-row sm:items-center sm:justify-end sm:gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-[2px] px-4 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-sub hover:text-ink"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-[2px] bg-accent px-5 py-2 text-sm font-semibold text-accent-on transition-colors hover:bg-accent-hover active:scale-[0.99]"
            >
              {editingStory ? 'Guardar cambios' : 'Crear historia'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
