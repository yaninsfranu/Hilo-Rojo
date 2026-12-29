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
      className="flex h-full w-full flex-col justify-between p-4 text-[#F9F6EE] sm:p-5"
    >
      <span className="text-[11px] text-[#F9F6EE]/80">{story.genre}</span>
      <div>
        <p className="font-display headline-balance text-lg font-medium leading-snug sm:text-xl">
          {story.title}
        </p>
        {story.setting && (
          <p className="mt-0.5 truncate text-[11px] text-[#F9F6EE]/80">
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
    'cuadricula'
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
    <main className="mx-auto max-w-[1200px] px-4 pb-12 pt-4 sm:px-8 sm:pb-16 sm:pt-9">
      {/* Compact Editorial Hero */}
      <section className="grid grid-cols-1 items-stretch gap-5 rounded-2xl border border-line-soft bg-surface p-4 sm:gap-8 sm:rounded-3xl sm:p-8 lg:grid-cols-12 lg:p-9">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-medium text-accent sm:text-sm">
            Tu espacio tranquilo de escritura
          </p>
          <h1 className="font-display headline-balance mt-2 text-[clamp(1.75rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-tight text-ink sm:mt-3">
            Ordena tus historias a tu ritmo.
          </h1>
          <p className="mt-2.5 max-w-[48ch] text-sm leading-relaxed text-ink-body sm:mt-3.5 sm:text-base">
            Conecta personajes en tu telaraña, organiza tramas y capítulos desde
            el menú lateral.
          </p>

          <div className="mt-4 flex flex-col gap-2 sm:mt-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-accent px-4 py-2 text-sm font-medium text-accent-on transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99] sm:min-h-[44px] sm:w-auto sm:px-5"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {stories.length === 0
                ? 'Crear mi primera historia'
                : 'Nueva historia'}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-start sm:gap-4">
              {stories.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenStory(activeStoryId || stories[0].id, 'telarana')
                  }
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-ink underline decoration-accent/50 underline-offset-4 transition-colors hover:decoration-accent sm:text-sm"
                >
                  Ir a la telaraña
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={onOpenAppearance}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-ink-muted transition-colors hover:text-accent sm:text-sm"
              >
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                Colores
              </button>

              <button
                type="button"
                onClick={onOpenAchievements}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-ink-muted transition-colors hover:text-accent sm:text-sm"
              >
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="tabular-nums">
                  Logros {unlockedAchievements}/{totalAchievements}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-[168px] w-full overflow-hidden rounded-xl border border-line-soft bg-sub sm:h-[270px] sm:rounded-2xl lg:h-full lg:min-h-[300px]">
            {!heroFailed ? (
              <img
                src={HERO_BOARD_IMAGE}
                alt="Escritorio cálido junto a una ventana luminosa con un tablero de corcho, tarjetas y cordones naturales"
                referrerPolicy="no-referrer"
                onError={() => setHeroFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-8 text-center">
                <p className="font-display text-xl text-ink-muted">
                  Tu espacio de escritura
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Notebook-Style Story Shelf */}
      <section className="mt-8 sm:mt-12">
        <div className="flex flex-wrap items-end justify-between gap-2">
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

          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-xs font-medium text-ink-muted transition-colors hover:bg-sub hover:text-ink">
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
            className="mt-2.5 text-xs text-[#A23B22] sm:text-sm dark:text-[#EC8F75]"
            role="alert"
          >
            {importError}
          </p>
        )}

        {/* Compact Filter Toolbar */}
        {stories.length > 0 && (
          <div className="mt-4 space-y-2.5 rounded-2xl border border-line-soft bg-surface p-3 sm:p-4">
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
                  className="min-h-[38px] w-full rounded-xl border border-line-input bg-recessed py-1.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-placeholder focus:border-accent focus:bg-surface focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {availableGenres.length > 1 && (
                  <select
                    aria-label="Filtrar por género"
                    value={genreFilter}
                    onChange={(e) => setGenreFilter(e.target.value)}
                    className="min-h-[36px] flex-1 rounded-xl border border-line-input bg-recessed px-2.5 py-1.5 text-xs text-ink focus:border-accent focus:outline-none sm:flex-none"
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
                  className="min-h-[36px] flex-1 rounded-xl border border-line-input bg-recessed px-2.5 py-1.5 text-xs text-ink focus:border-accent focus:outline-none sm:flex-none"
                >
                  <option value="recent">Más recientes</option>
                  <option value="alpha">A – Z</option>
                </select>

                <div
                  role="group"
                  aria-label="Vista del bloc"
                  className="inline-flex items-center rounded-xl bg-sub p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setLayoutMode('lista')}
                    aria-pressed={layoutMode === 'lista'}
                    title="Vista de lista"
                    className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
                      layoutMode === 'lista'
                        ? 'bg-surface text-ink shadow-xs'
                        : 'text-ink-muted'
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
                    className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
                      layoutMode === 'cuadricula'
                        ? 'bg-surface text-ink shadow-xs'
                        : 'text-ink-muted'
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
                    className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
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
          <div className="mt-4 rounded-2xl border border-dashed border-line-input bg-surface-soft px-5 py-9 text-center sm:rounded-3xl sm:py-12">
            <p className="font-display text-lg font-semibold text-ink sm:text-xl">
              Tu escritorio está listo y despejado
            </p>
            <p className="mx-auto mt-1.5 max-w-[42ch] text-xs leading-relaxed text-ink-muted sm:text-sm">
              Cuando quieras, abre un cuaderno nuevo para añadir tus personajes,
              tramas y capítulos.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-medium text-accent-on transition-colors hover:bg-accent-hover sm:mt-5 sm:px-5 sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Empezar una historia
            </button>
          </div>
        ) : filteredStories.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-line-input bg-surface-soft px-5 py-8 text-center">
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
          <div className="mt-4 overflow-hidden rounded-2xl border border-line-soft bg-surface">
            {filteredStories.map((story, idx) => {
              const isDeleting = confirmDeleteId === story.id;
              return (
                <div
                  key={story.id}
                  className={`flex flex-col gap-2 p-3.5 transition-colors hover:bg-card-hover sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4 ${
                    idx > 0 ? 'border-t border-line-soft' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onOpenStory(story.id, 'telarana')}
                    className="flex min-w-0 flex-1 items-start gap-3 text-left focus-visible:outline-none"
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: story.coverTone }}
                      className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                    />
                    <div className="min-w-0">
                      <h3 className="font-display truncate text-base font-semibold text-ink sm:text-lg">
                        {story.title}
                      </h3>
                      <p className="mt-0.5 truncate text-[11px] text-ink-muted tabular-nums sm:text-xs">
                        {story.genre} · {story.status} ·{' '}
                        {story.characters.length} pers. · {story.plots.length}{' '}
                        tramas · {(story.chapters ?? []).length} cap.
                      </p>
                    </div>
                  </button>

                  <div className="flex shrink-0 flex-wrap items-center gap-3 text-xs font-medium">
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
                          className="min-h-[32px] text-[#A23B22] hover:underline dark:text-[#EC8F75]"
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
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-sub hover:text-[#A23B22] dark:hover:text-[#EC8F75]"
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
                  className="group flex flex-col overflow-hidden rounded-2xl border border-line-soft bg-surface transition-colors duration-200 hover:border-line-input"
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
                            className="min-h-[32px] font-medium text-[#A23B22] hover:underline dark:text-[#EC8F75]"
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
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-sub hover:text-[#A23B22] dark:hover:text-[#EC8F75]"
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
              className="group flex min-h-[150px] flex-col items-center justify-center rounded-2xl border border-dashed border-line-input bg-surface-soft p-6 text-center transition-colors hover:border-accent hover:bg-surface sm:min-h-[210px]"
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

      {/* Compact Optional Inspiration Sparks */}
      <section className="mt-9 border-t border-line-soft pt-8 sm:mt-12 sm:pt-10">
        <h2 className="font-display text-lg font-semibold tracking-tight text-ink sm:text-xl">
          ¿Necesitas una chispa para empezar?
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
          {STORY_PROMPTS.map((prompt) => (
            <button
              key={prompt.id}
              type="button"
              onClick={() => onStartFromPrompt(prompt)}
              className="group flex flex-col items-start rounded-2xl border border-line-soft bg-surface p-4 text-left transition-colors hover:border-accent focus-visible:outline-none"
            >
              <span className="text-[11px] text-ink-muted">{prompt.genre}</span>
              <h3 className="font-display mt-1 text-base font-semibold text-ink transition-colors group-hover:text-accent">
                {prompt.title}
              </h3>
              <p className="mt-1 flex-1 text-xs leading-relaxed text-ink-body sm:text-sm">
                {prompt.logline}
              </p>
              <span className="mt-2.5 text-xs font-medium text-accent">
                Usar esta idea →
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
