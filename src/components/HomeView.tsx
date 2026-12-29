import { useMemo, useState } from 'react';
import {
  ArrowRight,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { HERO_BOARD_IMAGE, STORY_PROMPTS } from '../data/seedStories';
import {
  AppView,
  Story,
  StoryPrompt,
  StoryStatus,
  WritingProgress,
} from '../types/story';
import { AchievementsContent } from './AchievementsSection';

interface HomeViewProps {
  stories: Story[];
  activeStoryId: string;
  progress: WritingProgress;
  onOpenStory: (storyId: string, view?: AppView) => void;
  onCreateNew: () => void;
  onStartFromPrompt: (prompt: StoryPrompt) => void;
  onDeleteStory: (storyId: string) => void;
  onImportJson: (story: Story) => void;
  onLogWords: (amount: number) => void;
  onChangeDailyGoal: (goal: number) => void;
}

const STATUS_OPTIONS: (StoryStatus | 'Todas')[] = [
  'Todas',
  'Borrador',
  'En desarrollo',
  'Revisión',
  'Terminada',
];

function StoryCover({ story }: { story: Story }) {
  const [failed, setFailed] = useState(false);

  if (story.coverImage && !failed) {
    return (
      <img
        src={story.coverImage}
        alt={`Portada de ${story.title}`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    );
  }

  return (
    <div
      style={{ backgroundColor: story.coverTone }}
      className="flex h-full w-full flex-col justify-between p-6 text-[#F2EEE5]"
    >
      <span className="text-xs text-[#F2EEE5]/80">{story.genre}</span>
      <div>
        <p className="font-display headline-balance text-xl font-medium leading-snug">
          {story.title}
        </p>
        {story.setting && (
          <p className="mt-1 text-xs text-[#F2EEE5]/80">{story.setting}</p>
        )}
      </div>
    </div>
  );
}

export function HomeView({
  stories,
  activeStoryId,
  progress,
  onOpenStory,
  onCreateNew,
  onStartFromPrompt,
  onDeleteStory,
  onImportJson,
  onLogWords,
  onChangeDailyGoal,
}: HomeViewProps) {
  const [heroFailed, setHeroFailed] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Notebook-style story filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StoryStatus | 'Todas'>('Todas');
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'alpha'>('recent');
  const [layoutMode, setLayoutMode] = useState<'lista' | 'cuadricula'>('cuadricula');

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    stories.forEach((s) => set.add(s.genre));
    return Array.from(set).sort();
  }, [stories]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = stories.filter((story) => {
      const matchStatus =
        statusFilter === 'Todas' || story.status === statusFilter;
      const matchGenre = genreFilter === 'all' || story.genre === genreFilter;
      const matchQuery =
        !q ||
        story.title.toLowerCase().includes(q) ||
        story.genre.toLowerCase().includes(q) ||
        story.setting.toLowerCase().includes(q) ||
        story.logline.toLowerCase().includes(q);
      return matchStatus && matchGenre && matchQuery;
    });

    if (sortBy === 'alpha') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title, 'es'));
    }
    return [...list].sort(
      (a, b) => (b.updatedTimestamp ?? 0) - (a.updatedTimestamp ?? 0)
    );
  }, [stories, searchQuery, statusFilter, genreFilter, sortBy]);

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed.title !== 'string' || !Array.isArray(parsed.characters)) {
          setImportError('El archivo no tiene el formato de una historia exportada.');
          return;
        }
        onImportJson({
          ...parsed,
          id: `story-import-${Date.now()}`,
          updatedAt: 'Importada ahora',
          updatedTimestamp: Date.now(),
        });
      } catch {
        setImportError('No se pudo leer el archivo JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      {/* Calm Split-Screen Hero */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-sm font-medium text-[#1E5B42] dark:text-[#7CD0A1]">
            Un lugar tranquilo para dar forma a tus ideas
          </p>
          <h1 className="font-display headline-balance mt-3.5 text-[clamp(2.2rem,4vw,3.4rem)] font-semibold leading-[1.08] tracking-tight text-[#1B1916] dark:text-[#FAF6EE]">
            Ordena tus historias a tu ritmo.
          </h1>
          <p className="mt-4 max-w-[50ch] text-base leading-relaxed text-[#3D3830] dark:text-[#DFD7C8]">
            Reúne a tus personajes en un tablero claro, únelos con hilos a tu gusto y
            organiza tramas y capítulos desde un cuaderno sereno.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#1E5B42] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#154531] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5B42] dark:bg-[#7CD0A1] dark:text-[#0E2016] dark:hover:bg-[#98DDB6]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {stories.length === 0 ? 'Crear mi primera historia' : 'Crear nueva historia'}
            </button>

            {stories.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenStory(activeStoryId || stories[0].id, 'telarana')}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap py-2.5 text-sm font-medium text-[#1B1916] underline decoration-[#1E5B42]/45 underline-offset-4 transition-colors hover:decoration-[#1E5B42] dark:text-[#FAF6EE] dark:decoration-[#7CD0A1]/55 dark:hover:decoration-[#7CD0A1]"
              >
                Volver a la telaraña
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-[280px] w-full overflow-hidden rounded-2xl border border-[#CFC6B4] bg-[#DFD8C9] sm:h-[340px] lg:h-full lg:min-h-[360px] dark:border-[#474036] dark:bg-[#231F1B]">
            {!heroFailed ? (
              <img
                src={HERO_BOARD_IMAGE}
                alt="Escritorio cálido junto a una ventana luminosa con un tablero de corcho, tarjetas y cordones naturales"
                referrerPolicy="no-referrer"
                onError={() => setHeroFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-10 text-center">
                <p className="font-display text-2xl text-[#524C42] dark:text-[#BEB4A4]">
                  Tu espacio de escritura
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Notebook-Style Story Shelf */}
      <section className="mt-14 border-t border-[#CFC6B4] pt-12 dark:border-[#474036]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1B1916] sm:text-3xl dark:text-[#FAF6EE]">
              Bloc de historias
            </h2>
            {stories.length > 0 && (
              <p className="mt-1 text-sm text-[#524C42] tabular-nums dark:text-[#BEB4A4]">
                {filteredStories.length} de {stories.length}{' '}
                {stories.length === 1 ? 'historia' : 'historias'}
              </p>
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#524C42] transition-colors hover:text-[#1B1916] dark:text-[#BEB4A4] dark:hover:text-[#FAF6EE]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Importar respaldo
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                handleImportFile(e.target.files?.[0]);
                e.currentTarget.value = '';
              }}
            />
          </label>
        </div>

        {importError && (
          <p className="mt-3 text-sm text-[#A23B22] dark:text-[#EC8F75]" role="alert">
            {importError}
          </p>
        )}

        {/* Notebook Filter Toolbar */}
        {stories.length > 0 && (
          <div className="mt-6 space-y-3 rounded-2xl border border-[#CFC6B4] bg-[#FFFFFF] p-4 dark:border-[#474036] dark:bg-[#231F1B]">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full md:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#645C50]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por título, lugar o idea…"
                  className="w-full rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] py-2 pl-9 pr-3 text-sm text-[#1B1916] placeholder:text-[#736A5D] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {availableGenres.length > 1 && (
                  <select
                    aria-label="Filtrar por género"
                    value={genreFilter}
                    onChange={(e) => setGenreFilter(e.target.value)}
                    className="rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3 py-2 text-xs text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                  >
                    <option value="all">Todos los géneros</option>
                    {availableGenres.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  aria-label="Ordenar historias"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'recent' | 'alpha')}
                  className="rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3 py-2 text-xs text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                >
                  <option value="recent">Más recientes</option>
                  <option value="alpha">A – Z</option>
                </select>

                <div
                  role="group"
                  aria-label="Vista del bloc"
                  className="inline-flex items-center rounded-lg bg-[#E6E0D3] p-0.5 dark:bg-[#2F2A24]"
                >
                  <button
                    type="button"
                    onClick={() => setLayoutMode('lista')}
                    aria-pressed={layoutMode === 'lista'}
                    title="Vista de lista (bloc de notas)"
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      layoutMode === 'lista'
                        ? 'bg-[#FFFFFF] text-[#1B1916] shadow-xs dark:bg-[#4D453A] dark:text-[#FAF6EE]'
                        : 'text-[#524C42] dark:text-[#BEB4A4]'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Lista</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayoutMode('cuadricula')}
                    aria-pressed={layoutMode === 'cuadricula'}
                    title="Vista de tarjetas"
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      layoutMode === 'cuadricula'
                        ? 'bg-[#FFFFFF] text-[#1B1916] shadow-xs dark:bg-[#4D453A] dark:text-[#FAF6EE]'
                        : 'text-[#524C42] dark:text-[#BEB4A4]'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Tarjetas</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Status Tabs */}
            <div
              className="flex flex-wrap items-center gap-1 border-t border-[#DDD5C6] pt-3 dark:border-[#3A342C]"
              role="group"
              aria-label="Filtrar por estado"
            >
              {STATUS_OPTIONS.map((st) => {
                const count =
                  st === 'Todas'
                    ? stories.length
                    : stories.filter((s) => s.status === st).length;
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#1E5B42] text-[#FFFFFF] dark:bg-[#7CD0A1] dark:text-[#0E2016]'
                        : 'text-[#524C42] hover:bg-[#E6E0D3] hover:text-[#1B1916] dark:text-[#BEB4A4] dark:hover:bg-[#332E27] dark:hover:text-[#FAF6EE]'
                    }`}
                  >
                    {st} <span className="font-mono text-[11px] tabular-nums opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {stories.length === 0 ? (
          <div className="mt-7 rounded-2xl border border-dashed border-[#BBAE9A] bg-[#FBF9F4] px-6 py-14 text-center dark:border-[#544B3F] dark:bg-[#1B1815]">
            <p className="font-display text-2xl font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
              Tu escritorio está listo y despejado
            </p>
            <p className="mx-auto mt-2.5 max-w-[46ch] text-sm leading-relaxed text-[#524C42] dark:text-[#BEB4A4]">
              No hay historias de ejemplo precargadas. Cuando quieras, abre un cuaderno nuevo para añadir tus personajes, tramas y capítulos.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1E5B42] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#154531] dark:bg-[#7CD0A1] dark:text-[#0E2016] dark:hover:bg-[#98DDB6]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Empezar una historia
            </button>
          </div>
        ) : filteredStories.length === 0 ? (
          <div className="mt-7 rounded-2xl border border-dashed border-[#BBAE9A] bg-[#FBF9F4] px-6 py-10 text-center dark:border-[#544B3F] dark:bg-[#1B1815]">
            <p className="font-display text-lg font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
              No hay historias con esos filtros
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('Todas');
                setGenreFilter('all');
              }}
              className="mt-3 text-xs font-medium text-[#1E5B42] hover:underline dark:text-[#7CD0A1]"
            >
              Limpiar filtros
            </button>
          </div>
        ) : layoutMode === 'lista' ? (
          /* Notebook Lined List View */
          <div className="mt-6 overflow-hidden rounded-2xl border border-[#CFC6B4] bg-[#FFFFFF] dark:border-[#474036] dark:bg-[#231F1B]">
            {filteredStories.map((story, idx) => {
              const isDeleting = confirmDeleteId === story.id;
              return (
                <div
                  key={story.id}
                  className={`flex flex-col gap-3 p-4 transition-colors hover:bg-[#FBF9F4] sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:hover:bg-[#2C2721] ${
                    idx > 0 ? 'border-t border-[#DDD5C6] dark:border-[#3A342C]' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onOpenStory(story.id, 'telarana')}
                    className="flex min-w-0 flex-1 items-start gap-3.5 text-left focus-visible:outline-none"
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: story.coverTone }}
                      className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
                    />
                    <div className="min-w-0">
                      <h3 className="font-display truncate text-lg font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
                        {story.title}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-[#524C42] tabular-nums dark:text-[#BEB4A4]">
                        {story.genre} · {story.status} · {story.characters.length}{' '}
                        personajes · {story.plots.length} tramas ·{' '}
                        {(story.chapters ?? []).length} cap.
                      </p>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-4 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => onOpenStory(story.id, 'telarana')}
                      className="text-[#1E5B42] hover:underline dark:text-[#7CD0A1]"
                    >
                      Telaraña
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenStory(story.id, 'personajes')}
                      className="text-[#3D3830] hover:text-[#1B1916] dark:text-[#B3A793]"
                    >
                      Personajes
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenStory(story.id, 'capitulos')}
                      className="text-[#3D3830] hover:text-[#1B1916] dark:text-[#B3A793]"
                    >
                      Capítulos
                    </button>
                    {isDeleting ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteStory(story.id);
                            setConfirmDeleteId(null);
                          }}
                          className="text-[#A23B22] hover:underline dark:text-[#EC8F75]"
                        >
                          Borrar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[#524C42]"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(story.id)}
                        aria-label={`Eliminar ${story.title}`}
                        className="rounded p-1 text-[#645C50] hover:text-[#A23B22] dark:hover:text-[#EC8F75]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredStories.map((story) => {
              const isDeleting = confirmDeleteId === story.id;
              return (
                <article
                  key={story.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#CFC6B4] bg-[#FFFFFF] transition-colors duration-200 hover:border-[#AEA38F] dark:border-[#474036] dark:bg-[#231F1B] dark:hover:border-[#695E50]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenStory(story.id, 'telarana')}
                    className="relative aspect-[16/9] w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1E5B42]"
                  >
                    <StoryCover story={story} />
                  </button>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs text-[#524C42] dark:text-[#BEB4A4]">
                      <span>{story.genre}</span>
                      <span aria-hidden="true">·</span>
                      <span>{story.status}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenStory(story.id, 'telarana')}
                      className="mt-1.5 text-left focus-visible:outline-none"
                    >
                      <h3 className="font-display text-xl font-semibold tracking-tight text-[#1B1916] transition-colors group-hover:text-[#1E5B42] dark:text-[#FAF6EE] dark:group-hover:text-[#7CD0A1]">
                        {story.title}
                      </h3>
                    </button>

                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-[#3D3830] dark:text-[#DFD7C8]">
                      {story.logline || story.subtitle || 'Cuaderno listo para empezar.'}
                    </p>

                    <div className="mt-4 flex items-center gap-2 border-t border-[#DDD5C6] pt-3.5 text-xs tabular-nums text-[#524C42] dark:border-[#3A342C] dark:text-[#BEB4A4]">
                      <span>{story.characters.length} pers.</span>
                      <span aria-hidden="true">·</span>
                      <span>{story.plots.length} tramas</span>
                      <span aria-hidden="true">·</span>
                      <span>{(story.chapters ?? []).length} cap.</span>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3.5 text-xs font-medium">
                        <button
                          type="button"
                          onClick={() => onOpenStory(story.id, 'telarana')}
                          className="text-[#1E5B42] hover:underline dark:text-[#7CD0A1]"
                        >
                          Telaraña
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenStory(story.id, 'personajes')}
                          className="text-[#3D3830] hover:text-[#1B1916] dark:text-[#B3A793]"
                        >
                          Personajes
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenStory(story.id, 'capitulos')}
                          className="text-[#3D3830] hover:text-[#1B1916] dark:text-[#B3A793]"
                        >
                          Capítulos
                        </button>
                      </div>

                      {isDeleting ? (
                        <div className="flex items-center gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteStory(story.id);
                              setConfirmDeleteId(null);
                            }}
                            className="font-medium text-[#A23B22] hover:underline dark:text-[#EC8F75]"
                          >
                            Borrar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[#524C42] hover:underline dark:text-[#BEB4A4]"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(story.id)}
                          aria-label={`Eliminar ${story.title}`}
                          className="rounded-md p-1.5 text-[#645C50] transition-colors hover:bg-[#E6E0D3] hover:text-[#A23B22] dark:hover:bg-[#332E27] dark:hover:text-[#EC8F75]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            <button
              type="button"
              onClick={onCreateNew}
              className="group flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#BBAE9A] bg-[#FBF9F4] p-8 text-center transition-colors hover:border-[#1E5B42] hover:bg-[#FFFFFF] dark:border-[#544B3F] dark:bg-[#1B1815] dark:hover:border-[#7CD0A1] dark:hover:bg-[#28241F]"
            >
              <Plus
                className="h-6 w-6 text-[#1E5B42] transition-transform group-hover:scale-110 dark:text-[#7CD0A1]"
                aria-hidden="true"
              />
              <span className="font-display mt-3 text-lg font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
                Añadir otra historia
              </span>
              <span className="mt-1 text-xs text-[#524C42] dark:text-[#BEB4A4]">
                Empieza una idea nueva en blanco
              </span>
            </button>
          </div>
        )}
      </section>

      {/* Cozy Achievements Section */}
      <section className="mt-14 border-t border-[#CFC6B4] pt-12 dark:border-[#474036]">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1B1916] sm:text-3xl dark:text-[#FAF6EE]">
            Logros de escritura
          </h2>
          <p className="mt-1 text-sm text-[#524C42] dark:text-[#BEB4A4]">
            Tu avance diario se suma al escribir en capítulos o al registrar tus palabras aquí.
          </p>
        </div>

        <AchievementsContent
          stories={stories}
          progress={progress}
          onLogWords={onLogWords}
          onChangeDailyGoal={onChangeDailyGoal}
        />
      </section>

      {/* Gentle Optional Inspiration Sparks */}
      <section className="mt-14 border-t border-[#CFC6B4] pt-10 dark:border-[#474036]">
        <h2 className="font-display text-xl font-semibold tracking-tight text-[#1B1916] dark:text-[#FAF6EE]">
          ¿Necesitas una chispa para empezar?
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STORY_PROMPTS.map((prompt) => (
            <button
              key={prompt.id}
              type="button"
              onClick={() => onStartFromPrompt(prompt)}
              className="group flex flex-col items-start border-b border-[#CFC6B4] pb-5 text-left transition-colors hover:border-[#1E5B42] focus-visible:outline-none dark:border-[#474036] dark:hover:border-[#7CD0A1]"
            >
              <span className="text-xs text-[#524C42] dark:text-[#BEB4A4]">
                {prompt.genre}
              </span>
              <h3 className="font-display mt-1.5 text-lg font-semibold text-[#1B1916] transition-colors group-hover:text-[#1E5B42] dark:text-[#FAF6EE] dark:group-hover:text-[#7CD0A1]">
                {prompt.title}
              </h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#3D3830] dark:text-[#DFD7C8]">
                {prompt.logline}
              </p>
              <span className="mt-3 text-xs font-medium text-[#1E5B42] dark:text-[#7CD0A1]">
                Usar como punto de partida →
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
