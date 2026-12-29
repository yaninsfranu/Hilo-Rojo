import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  LayoutGrid,
  List,
  Palette,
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
} from '../types/story';

interface HomeViewProps {
  stories: Story[];
  activeStoryId: string;
  unlockedAchievements: number;
  totalAchievements: number;
  onOpenStory: (storyId: string, view?: AppView) => void;
  onCreateNew: () => void;
  onStartFromPrompt: (prompt: StoryPrompt) => void;
  onDeleteStory: (storyId: string) => void;
  onImportJson: (story: Story) => void;
  onOpenAppearance: () => void;
  onOpenAchievements: () => void;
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
      className="flex h-full w-full flex-col justify-between border-b border-white/10 p-4 text-[#F2F4F8] sm:p-5"
    >
      <span className="text-[11px] text-[#F2F4F8]/75">{story.genre}</span>
      <div>
        <p className="font-display headline-balance text-lg font-semibold leading-snug tracking-tight sm:text-xl">
          {story.title}
        </p>
        {story.setting && (
          <p className="mt-0.5 truncate text-[11px] text-[#F2F4F8]/75">
            {story.setting}
          </p>
        )}
      </div>
    </div>
  );
}

export function HomeView({
  stories,
  activeStoryId,
  unlockedAchievements,
  totalAchievements,
  onOpenStory,
  onCreateNew,
  onStartFromPrompt,
  onDeleteStory,
  onImportJson,
  onOpenAppearance,
  onOpenAchievements,
}: HomeViewProps) {
  const [heroFailed, setHeroFailed] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StoryStatus | 'Todas'>(
    'Todas'
  );
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'alpha'>('recent');
  const [layoutMode, setLayoutMode] = useState<'lista' | 'cuadricula'>(
    'lista'
  );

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
        if (
          !parsed ||
          typeof parsed.title !== 'string' ||
          !Array.isArray(parsed.characters)
        ) {
          setImportError(
            'El archivo no tiene el formato de una historia exportada.'
          );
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
    <main className="mx-auto max-w-[1280px] px-4 pb-14 pt-4 sm:px-8 sm:pb-20 sm:pt-8">
      {/* Minimal Architectural Editorial Hero */}
      <section className="grid grid-cols-1 items-stretch border border-line bg-surface lg:grid-cols-12">
        <div className="flex flex-col justify-center p-5 sm:p-8 lg:col-span-6 lg:p-10">
          <p className="text-xs font-medium text-accent sm:text-sm">
            Estudio editorial de escritura
          </p>
          <h1 className="font-display headline-balance mt-2.5 text-[clamp(1.85rem,3.6vw,3.1rem)] font-bold leading-[1.08] tracking-tight text-ink sm:mt-3">
            Escribe con claridad. Conecta cada hilo.
          </h1>
          <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-ink-body sm:text-[15px]">
            Organiza tus historias, personajes, tramas y capítulos desde un
            espacio oscuro, limpio y libre de distracciones.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-[2px] bg-accent px-5 py-2 text-sm font-semibold text-accent-on transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99] sm:min-h-[44px] sm:w-auto"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {stories.length === 0
                ? 'Crear mi primera historia'
                : 'Nueva historia'}
            </button>

            <div className="flex flex-wrap items-center gap-4 text-xs font-medium sm:text-sm">
              {stories.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenStory(activeStoryId || stories[0].id, 'telarana')
                  }
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap text-ink underline decoration-accent underline-offset-4 transition-colors hover:text-accent"
                >
                  Ir a la telaraña
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={onOpenAppearance}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap text-ink-muted transition-colors hover:text-ink"
              >
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                Estilo y color
              </button>

              <button
                type="button"
                onClick={onOpenAchievements}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap text-ink-muted transition-colors hover:text-ink"
              >
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="tabular-nums">
                  Logros {unlockedAchievements}/{totalAchievements}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-line-soft lg:col-span-6 lg:border-l lg:border-t-0">
          <div className="relative h-[180px] w-full overflow-hidden bg-recessed sm:h-[270px] lg:h-full lg:min-h-[320px]">
            {!heroFailed ? (
              <img
                src={HERO_BOARD_IMAGE}
                alt="Escritorio minimalista oscuro con cuaderno negro de bordes rectos, pluma con detalle dorado y luz fría en la ventana"
                referrerPolicy="no-referrer"
                onError={() => setHeroFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-8 text-center">
                <p className="font-display text-xl font-semibold text-ink-muted">
                  Hilo Rojo
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Notion-Style Story Workspace Shelf */}
      <section className="mt-9 sm:mt-12">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-3.5">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              Bloc de historias
            </h2>
            {stories.length > 0 && (
              <p className="mt-0.5 text-xs text-ink-muted tabular-nums sm:text-sm">
                {filteredStories.length} de {stories.length}{' '}
                {stories.length === 1 ? 'historia' : 'historias'}
              </p>
            )}
          </div>

          <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[2px] border border-line-input bg-recessed px-2.5 text-xs font-medium text-ink-control transition-colors hover:border-accent hover:text-accent">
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
          <p
            className="mt-3 text-xs text-[#E0705A] sm:text-sm"
            role="alert"
          >
            {importError}
          </p>
        )}

        {/* Sharp Filter Toolbar */}
        {stories.length > 0 && (
          <div className="mt-4 space-y-2.5 border border-line-soft bg-surface p-3 sm:p-4">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full md:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-placeholder"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por título, lugar o idea…"
                  className="min-h-[38px] w-full rounded-[2px] border border-line-input bg-recessed py-1.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-placeholder focus:border-accent focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {availableGenres.length > 1 && (
                  <select
                    aria-label="Filtrar por género"
                    value={genreFilter}
                    onChange={(e) => setGenreFilter(e.target.value)}
                    className="min-h-[36px] flex-1 rounded-[2px] border border-line-input bg-recessed px-2.5 py-1.5 text-xs text-ink focus:border-accent focus:outline-none sm:flex-none"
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
                  onChange={(e) =>
                    setSortBy(e.target.value as 'recent' | 'alpha')
                  }
                  className="min-h-[36px] flex-1 rounded-[2px] border border-line-input bg-recessed px-2.5 py-1.5 text-xs text-ink focus:border-accent focus:outline-none sm:flex-none"
                >
                  <option value="recent">Más recientes</option>
                  <option value="alpha">A – Z</option>
                </select>

                <div
                  role="group"
                  aria-label="Vista del bloc"
                  className="inline-flex items-center rounded-[2px] border border-line-input bg-recessed p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setLayoutMode('lista')}
                    aria-pressed={layoutMode === 'lista'}
                    title="Vista de lista"
                    className={`inline-flex min-h-[30px] items-center gap-1 rounded-[2px] px-2.5 py-1 text-xs font-medium transition-colors ${
                      layoutMode === 'lista'
                        ? 'bg-surface text-ink'
                        : 'text-ink-muted hover:text-ink'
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
                    className={`inline-flex min-h-[30px] items-center gap-1 rounded-[2px] px-2.5 py-1 text-xs font-medium transition-colors ${
                      layoutMode === 'cuadricula'
                        ? 'bg-surface text-ink'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Tarjetas</span>
                  </button>
                </div>
              </div>
            </div>

            <div
              className="no-scrollbar flex items-center gap-1 overflow-x-auto border-t border-line-soft pt-2.5"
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
                    className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-[2px] px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-accent text-accent-on'
                        : 'text-ink-muted hover:bg-sub hover:text-ink'
                    }`}
                  >
                    {st}{' '}
                    <span className="font-mono text-[10px] tabular-nums opacity-80">
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {stories.length === 0 ? (
          <div className="mt-4 border border-dashed border-line-input bg-surface-soft px-5 py-10 text-center sm:py-14">
            <p className="font-display text-lg font-semibold tracking-tight text-ink sm:text-xl">
              Tu espacio de trabajo está vacío
            </p>
            <p className="mx-auto mt-1.5 max-w-[44ch] text-xs leading-relaxed text-ink-muted sm:text-sm">
              Crea tu primera historia para abrir el tablero de conexiones,
              organizar personajes y redactar capítulos.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-[2px] bg-accent px-5 py-2 text-xs font-semibold text-accent-on transition-colors hover:bg-accent-hover sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Empezar una historia
            </button>
          </div>
        ) : filteredStories.length === 0 ? (
          <div className="mt-4 border border-dashed border-line-input bg-surface-soft px-5 py-8 text-center">
            <p className="font-display text-base font-semibold text-ink">
              No hay historias con esos filtros
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('Todas');
                setGenreFilter('all');
              }}
              className="mt-2 min-h-[36px] text-xs font-medium text-accent hover:underline"
            >
              Limpiar filtros
            </button>
          </div>
        ) : layoutMode === 'lista' ? (
          <div className="mt-4 border border-line-soft bg-surface">
            {filteredStories.map((story, idx) => {
              const isDeleting = confirmDeleteId === story.id;
              return (
                <div
                  key={story.id}
                  className={`flex flex-col gap-2 p-3.5 transition-colors hover:bg-card-hover sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3.5 ${
                    idx > 0 ? 'border-t border-line-soft' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onOpenStory(story.id, 'telarana')}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none"
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: story.coverTone }}
                      className="h-2.5 w-2.5 shrink-0 rounded-[1px]"
                    />
                    <div className="min-w-0">
                      <h3 className="font-display truncate text-base font-semibold tracking-tight text-ink">
                        {story.title}
                      </h3>
                      <p className="mt-0.5 truncate text-[11px] text-ink-muted tabular-nums sm:text-xs">
                        {story.genre} · {story.status} ·{' '}
                        {story.characters.length} pers. · {story.plots.length}{' '}
                        tramas · {(story.chapters ?? []).length} cap.
                      </p>
                    </div>
                  </button>

                  <div className="flex shrink-0 flex-wrap items-center gap-3.5 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => onOpenStory(story.id, 'telarana')}
                      className="min-h-[32px] text-accent hover:underline"
                    >
                      Telaraña
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenStory(story.id, 'personajes')}
                      className="min-h-[32px] text-ink-body hover:text-ink"
                    >
                      Personajes
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenStory(story.id, 'capitulos')}
                      className="min-h-[32px] text-ink-body hover:text-ink"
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
                          className="min-h-[32px] text-[#E0705A] hover:underline"
                        >
                          Borrar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[32px] text-ink-muted"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(story.id)}
                        aria-label={`Eliminar ${story.title}`}
                        className="flex h-8 w-8 items-center justify-center rounded-[2px] text-ink-muted hover:bg-sub hover:text-[#E0705A]"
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
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredStories.map((story) => {
              const isDeleting = confirmDeleteId === story.id;
              return (
                <article
                  key={story.id}
                  className="group flex flex-col overflow-hidden border border-line-soft bg-surface transition-colors duration-150 hover:border-line-input"
                >
                  <button
                    type="button"
                    onClick={() => onOpenStory(story.id, 'telarana')}
                    className="relative aspect-[16/8] w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  >
                    <StoryCover story={story} />
                  </button>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center gap-2 text-[11px] text-ink-muted">
                      <span>{story.genre}</span>
                      <span aria-hidden="true">·</span>
                      <span>{story.status}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenStory(story.id, 'telarana')}
                      className="mt-1 text-left focus-visible:outline-none"
                    >
                      <h3 className="font-display text-lg font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">
                        {story.title}
                      </h3>
                    </button>

                    <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-ink-body sm:text-sm">
                      {story.logline ||
                        story.subtitle ||
                        'Cuaderno listo para empezar.'}
                    </p>

                    <div className="mt-3 flex items-center gap-2 border-t border-line-soft pt-2.5 text-[11px] tabular-nums text-ink-muted">
                      <span>{story.characters.length} pers.</span>
                      <span aria-hidden="true">·</span>
                      <span>{story.plots.length} tramas</span>
                      <span aria-hidden="true">·</span>
                      <span>{(story.chapters ?? []).length} cap.</span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-xs font-medium">
                        <button
                          type="button"
                          onClick={() => onOpenStory(story.id, 'telarana')}
                          className="min-h-[34px] text-accent hover:underline"
                        >
                          Telaraña
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenStory(story.id, 'personajes')}
                          className="min-h-[34px] text-ink-body hover:text-ink"
                        >
                          Personajes
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenStory(story.id, 'capitulos')}
                          className="min-h-[34px] text-ink-body hover:text-ink"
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
                            className="min-h-[32px] font-medium text-[#E0705A] hover:underline"
                          >
                            Borrar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[32px] text-ink-muted hover:underline"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(story.id)}
                          aria-label={`Eliminar ${story.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-[2px] text-ink-muted transition-colors hover:bg-sub hover:text-[#E0705A]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
              className="group flex min-h-[150px] flex-col items-center justify-center border border-dashed border-line-input bg-surface-soft p-6 text-center transition-colors hover:border-accent hover:bg-surface sm:min-h-[210px]"
            >
              <Plus
                className="h-5 w-5 text-accent transition-transform group-hover:scale-110"
                aria-hidden="true"
              />
              <span className="font-display mt-2 text-base font-semibold text-ink">
                Añadir otra historia
              </span>
              <span className="mt-0.5 text-[11px] text-ink-muted">
                Empieza una idea nueva en blanco
              </span>
            </button>
          </div>
        )}
      </section>

      {/* Editorial Inspiration Sparks */}
      <section className="mt-10 border-t border-line-soft pt-8 sm:mt-14 sm:pt-10">
        <h2 className="font-display text-lg font-semibold tracking-tight text-ink sm:text-xl">
          Puntos de partida
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
          {STORY_PROMPTS.map((prompt) => (
            <button
              key={prompt.id}
              type="button"
              onClick={() => onStartFromPrompt(prompt)}
              className="group flex flex-col items-start border border-line-soft bg-surface p-5 text-left transition-colors hover:border-accent focus-visible:outline-none"
            >
              <span className="text-[11px] text-ink-muted">{prompt.genre}</span>
              <h3 className="font-display mt-1.5 text-base font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">
                {prompt.title}
              </h3>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-ink-body sm:text-sm">
                {prompt.logline}
              </p>
              <span className="mt-3 text-xs font-medium text-accent">
                Usar esta idea →
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
