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

const COVER_TONES = ['#2E5943', '#2F5569', '#635440', '#4D5933', '#6B4251'];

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
      if (STORY_GENRES.includes(editingStory.genre) && editingStory.genre !== 'Otro') {
        setGenre(editingStory.genre);
        setCustomGenre('');
      } else {
        setGenre('Otro');
        setCustomGenre(editingStory.genre === 'Otro' ? '' : editingStory.genre);
      }
      setStatus(editingStory.status);
      setSetting(editingStory.setting);
      setLogline(editingStory.logline);
    } else if (initialPrompt) {
      setTitle(initialPrompt.title);
      setSubtitle('');
      if (STORY_GENRES.includes(initialPrompt.genre) && initialPrompt.genre !== 'Otro') {
        setGenre(initialPrompt.genre);
        setCustomGenre('');
      } else {
        setGenre('Otro');
        setCustomGenre(initialPrompt.genre === 'Otro' ? '' : initialPrompt.genre);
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#12110F]/45 p-4 backdrop-blur-[2px] dark:bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-modal-title"
      onClick={onClose}
    >
      <div
        className="studio-scroll max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#CFC6B4] bg-[#FFFFFF] p-6 shadow-xl sm:p-7 dark:border-[#474036] dark:bg-[#231F1B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="story-modal-title"
              className="font-display text-2xl font-semibold tracking-tight text-[#1B1916] dark:text-[#FAF6EE]"
            >
              {editingStory ? 'Editar historia' : 'Nueva historia'}
            </h2>
            <p className="mt-1 text-sm text-[#524C42] dark:text-[#BEB4A4]">
              {editingStory
                ? 'Actualiza los datos principales de tu cuaderno.'
                : 'Dale un nombre sencillo y una primera idea para empezar.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="rounded-lg p-2 text-[#524C42] transition-colors hover:bg-[#E6E0D3] hover:text-[#1B1916] dark:text-[#BEB4A4] dark:hover:bg-[#332E27] dark:hover:text-[#FAF6EE]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="story-title"
              className="block text-sm font-medium text-[#1B1916] dark:text-[#FAF6EE]"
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
              className="mt-1.5 w-full rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#1B1916] placeholder:text-[#736A5D] focus:border-[#1E5B42] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE] dark:placeholder:text-[#9E9484] dark:focus:border-[#7CD0A1] dark:focus:bg-[#1D1A16]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="story-genre"
                className="block text-sm font-medium text-[#1B1916] dark:text-[#FAF6EE]"
              >
                Género
              </label>
              <select
                id="story-genre"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE] dark:focus:border-[#7CD0A1]"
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
                className="block text-sm font-medium text-[#1B1916] dark:text-[#FAF6EE]"
              >
                Estado
              </label>
              <select
                id="story-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as StoryStatus)}
                className="mt-1.5 w-full rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE] dark:focus:border-[#7CD0A1]"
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
                className="block text-sm font-medium text-[#1B1916] dark:text-[#FAF6EE]"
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
                className="mt-1.5 w-full rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#1B1916] placeholder:text-[#736A5D] focus:border-[#1E5B42] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE] dark:placeholder:text-[#9E9484] dark:focus:border-[#7CD0A1] dark:focus:bg-[#1D1A16]"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="story-setting"
              className="block text-sm font-medium text-[#1B1916] dark:text-[#FAF6EE]"
            >
              Lugar y época <span className="font-normal text-[#60594D] dark:text-[#B0A695]">(opcional)</span>
            </label>
            <input
              id="story-setting"
              type="text"
              value={setting}
              onChange={(e) => setSetting(e.target.value)}
              placeholder="Ej. Un pueblo de montaña en verano"
              className="mt-1.5 w-full rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#1B1916] placeholder:text-[#736A5D] focus:border-[#1E5B42] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE] dark:placeholder:text-[#9E9484] dark:focus:border-[#7CD0A1] dark:focus:bg-[#1D1A16]"
            />
          </div>

          <div>
            <label
              htmlFor="story-logline"
              className="block text-sm font-medium text-[#1B1916] dark:text-[#FAF6EE]"
            >
              Idea principal <span className="font-normal text-[#60594D] dark:text-[#B0A695]">(opcional)</span>
            </label>
            <textarea
              id="story-logline"
              rows={3}
              value={logline}
              onChange={(e) => setLogline(e.target.value)}
              placeholder="¿De qué trata tu historia o qué pregunta quieres explorar?"
              className="mt-1.5 w-full resize-none rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3.5 py-2.5 text-sm leading-relaxed text-[#1B1916] placeholder:text-[#736A5D] focus:border-[#1E5B42] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE] dark:placeholder:text-[#9E9484] dark:focus:border-[#7CD0A1] dark:focus:bg-[#1D1A16]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-[#524C42] transition-colors hover:bg-[#E6E0D3] hover:text-[#1B1916] dark:text-[#BEB4A4] dark:hover:bg-[#332E27] dark:hover:text-[#FAF6EE]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1E5B42] px-5 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#154531] dark:bg-[#7CD0A1] dark:text-[#0E2016] dark:hover:bg-[#98DDB6]"
            >
              {editingStory ? 'Guardar cambios' : 'Crear historia'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
