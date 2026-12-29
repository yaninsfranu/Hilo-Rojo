import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Plus,
  Trash2,
} from 'lucide-react';
import { Chapter, ChapterStatus, Story } from '../types/story';
import { countWords, createId } from '../utils/storage';
import { AvatarPlate } from './AvatarPlate';

interface ChaptersViewProps {
  story: Story;
  onUpdateStory: (updater: (prev: Story) => Story) => void;
  onWordsDelta: (delta: number) => void;
}

type ChapterLens = 'capitulo' | 'personaje' | 'trama';

export function ChaptersView({
  story,
  onUpdateStory,
  onWordsDelta,
}: ChaptersViewProps) {
  const chapters = useMemo(() => story.chapters ?? [], [story.chapters]);
  const [lens, setLens] = useState<ChapterLens>('capitulo');
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(
    chapters[0]?.id ?? null
  );
  const [filterCharId, setFilterCharId] = useState<string>('all');
  const [filterPlotId, setFilterPlotId] = useState<string>('all');

  useEffect(() => {
    if (!selectedChapterId || !chapters.some((ch) => ch.id === selectedChapterId)) {
      setSelectedChapterId(chapters[0]?.id ?? null);
    }
  }, [chapters, selectedChapterId]);

  const activeChapter =
    chapters.find((ch) => ch.id === selectedChapterId) ?? null;

  const handleAddChapter = () => {
    const nextNum = chapters.length + 1;
    const newChapter: Chapter = {
      id: createId('chap'),
      number: nextNum,
      title: `Capítulo ${nextNum}`,
      summary: '',
      status: 'Idea',
      content: '',
      characterIds: [],
      plotIds: [],
      plotNotes: '',
    };
    onUpdateStory((prev) => ({
      ...prev,
      updatedAt: 'Ahora mismo',
      updatedTimestamp: Date.now(),
      chapters: [...(prev.chapters ?? []), newChapter],
    }));
    setSelectedChapterId(newChapter.id);
    setLens('capitulo');
  };

  const updateChapter = (chapterId: string, patch: Partial<Chapter>) => {
    onUpdateStory((prev) => ({
      ...prev,
      updatedAt: 'Ahora mismo',
      updatedTimestamp: Date.now(),
      chapters: (prev.chapters ?? []).map((ch) =>
        ch.id === chapterId ? { ...ch, ...patch } : ch
      ),
    }));
  };

  const moveChapter = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= chapters.length) return;
    const copy = [...chapters];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const reindexed = copy.map((ch, i) => ({ ...ch, number: i + 1 }));
    onUpdateStory((prev) => ({
      ...prev,
      updatedAt: 'Ahora mismo',
      updatedTimestamp: Date.now(),
      chapters: reindexed,
    }));
  };

  const deleteChapter = (chapterId: string) => {
    onUpdateStory((prev) => {
      const next = (prev.chapters ?? [])
        .filter((ch) => ch.id !== chapterId)
        .map((ch, i) => ({ ...ch, number: i + 1 }));
      return {
        ...prev,
        updatedAt: 'Ahora mismo',
        updatedTimestamp: Date.now(),
        chapters: next,
      };
    });
  };

  const toggleCharacter = (chapter: Chapter, charId: string) => {
    const exists = chapter.characterIds.includes(charId);
    updateChapter(chapter.id, {
      characterIds: exists
        ? chapter.characterIds.filter((id) => id !== charId)
        : [...chapter.characterIds, charId],
    });
  };

  const togglePlot = (chapter: Chapter, plotId: string) => {
    const exists = chapter.plotIds.includes(plotId);
    updateChapter(chapter.id, {
      plotIds: exists
        ? chapter.plotIds.filter((id) => id !== plotId)
        : [...chapter.plotIds, plotId],
    });
  };

  const handleContentChange = (chapter: Chapter, nextText: string) => {
    const prevWords = countWords(chapter.content);
    const nextWords = countWords(nextText);
    const diff = nextWords - prevWords;
    if (diff > 0) onWordsDelta(diff);
    updateChapter(chapter.id, { content: nextText });
  };

  const totalWords = chapters.reduce((sum, ch) => sum + countWords(ch.content), 0);

  return (
    <main className="mx-auto max-w-[1280px] px-4 pb-20 pt-6 sm:px-8 sm:pt-9">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Capítulos
          </h1>
          <p className="mt-1 text-xs text-ink-muted tabular-nums sm:text-sm">
            Organiza qué personajes y tramas aparecen en cada capítulo · {totalWords} palabras en borrador
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddChapter}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] bg-accent px-4 py-2 text-xs font-semibold text-accent-on transition-colors hover:bg-accent-hover sm:text-sm"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nuevo capítulo
        </button>
      </div>

      {/* Perspective Switcher */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Modo de vista de capítulos"
          className="no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto border border-line-soft bg-recessed p-1"
        >
          {(
            [
              { id: 'capitulo', label: 'Por capítulo' },
              { id: 'personaje', label: 'Personajes por capítulo' },
              { id: 'trama', label: 'Tramas por capítulo' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLens(item.id)}
              className={`shrink-0 whitespace-nowrap rounded-[2px] px-3 py-1.5 text-xs font-medium transition-colors ${
                lens === item.id
                  ? 'bg-surface text-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {lens === 'personaje' && story.characters.length > 0 && (
          <select
            aria-label="Filtrar personaje"
            value={filterCharId}
            onChange={(e) => setFilterCharId(e.target.value)}
            className="rounded-[2px] border border-line-input bg-recessed px-3 py-1.5 text-xs text-ink focus:border-accent focus:outline-none"
          >
            <option value="all">Todos los personajes</option>
            {story.characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}

        {lens === 'trama' && story.plots.length > 0 && (
          <select
            aria-label="Filtrar trama"
            value={filterPlotId}
            onChange={(e) => setFilterPlotId(e.target.value)}
            className="rounded-[2px] border border-line-input bg-recessed px-3 py-1.5 text-xs text-ink focus:border-accent focus:outline-none"
          >
            <option value="all">Todas las tramas</option>
            {story.plots.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        )}
      </div>

      {chapters.length === 0 ? (
        <div className="mt-8 border border-dashed border-line-input bg-surface-soft px-6 py-12 text-center">
          <h2 className="font-display text-lg font-semibold text-ink sm:text-xl">
            Tu índice de capítulos está listo
          </h2>
          <p className="mx-auto mt-2 max-w-[44ch] text-xs text-ink-muted sm:text-sm">
            Crea el primer capítulo para decidir qué personajes intervienen, qué tramas avanzan y escribir tu borrador sumando palabras a tus logros diarios.
          </p>
          <button
            type="button"
            onClick={handleAddChapter}
            className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] bg-accent px-4 py-2 text-xs font-semibold text-accent-on hover:bg-accent-hover sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Crear primer capítulo
          </button>
        </div>
      ) : lens === 'capitulo' ? (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Chapter List */}
          <aside className="space-y-2 lg:col-span-4">
            {chapters.map((ch, idx) => {
              const active = ch.id === activeChapter?.id;
              const wc = countWords(ch.content);
              return (
                <div
                  key={ch.id}
                  className={`flex items-start justify-between gap-2 border p-4 transition-colors ${
                    active
                      ? 'border-accent bg-surface'
                      : 'border-line-soft bg-recessed hover:border-line-input hover:bg-surface'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedChapterId(ch.id)}
                    className="min-w-0 flex-1 text-left focus-visible:outline-none"
                  >
                    <div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
                      <span className="font-mono">
                        Cap. {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{ch.status}</span>
                    </div>
                    <h2 className="font-display mt-1 truncate text-base font-semibold tracking-tight text-ink">
                      {ch.title}
                    </h2>
                    <p className="mt-1 text-[11px] tabular-nums text-ink-placeholder">
                      {ch.characterIds.length} personajes · {ch.plotIds.length} tramas · {wc} pal.
                    </p>
                  </button>
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveChapter(idx, -1)}
                      aria-label="Subir capítulo"
                      className="rounded-[2px] p-1 text-ink-placeholder hover:bg-sub hover:text-ink disabled:opacity-25"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === chapters.length - 1}
                      onClick={() => moveChapter(idx, 1)}
                      aria-label="Bajar capítulo"
                      className="rounded-[2px] p-1 text-ink-placeholder hover:bg-sub hover:text-ink disabled:opacity-25"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </aside>

          {/* Active Chapter Studio */}
          {activeChapter && (
            <section className="space-y-5 lg:col-span-8">
              <div className="border border-line-soft bg-surface p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-xs text-ink-muted tabular-nums">
                        Capítulo {String(activeChapter.number).padStart(2, '0')}
                      </span>
                      <select
                        aria-label="Estado del capítulo"
                        value={activeChapter.status}
                        onChange={(e) =>
                          updateChapter(activeChapter.id, {
                            status: e.target.value as ChapterStatus,
                          })
                        }
                        className="rounded-[2px] border border-line-input bg-recessed px-2.5 py-1 text-xs font-medium text-ink focus:border-accent focus:outline-none"
                      >
                        <option value="Idea">Idea</option>
                        <option value="En curso">En curso</option>
                        <option value="Escrito">Escrito</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      aria-label="Título del capítulo"
                      value={activeChapter.title}
                      onChange={(e) =>
                        updateChapter(activeChapter.id, { title: e.target.value })
                      }
                      className="font-display mt-2 w-full bg-transparent text-2xl font-bold tracking-tight text-ink focus:outline-none sm:text-3xl"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteChapter(activeChapter.id)}
                    aria-label="Eliminar capítulo"
                    className="rounded-[2px] p-2 text-ink-placeholder transition-colors hover:bg-sub hover:text-[#E0705A]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={activeChapter.summary}
                  onChange={(e) =>
                    updateChapter(activeChapter.id, { summary: e.target.value })
                  }
                  placeholder="Resumen breve de lo que ocurre en este capítulo…"
                  className="mt-4 w-full resize-none rounded-[2px] border border-line-soft bg-recessed p-3 text-sm leading-relaxed text-ink focus:border-accent focus:outline-none"
                />

                {/* Characters in this chapter */}
                <div className="mt-6 border-t border-line-soft pt-5">
                  <p className="text-xs font-semibold text-ink">
                    Personajes en este capítulo
                  </p>
                  {story.characters.length === 0 ? (
                    <p className="mt-2 text-xs text-ink-placeholder">
                      Añade personajes en la pestaña Personajes o Telaraña para asociarlos aquí.
                    </p>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {story.characters.map((c) => {
                        const checked = activeChapter.characterIds.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => toggleCharacter(activeChapter, c.id)}
                            className={`inline-flex items-center gap-2 rounded-[2px] border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                              checked
                                ? 'border-accent-border bg-accent-soft text-accent-deep'
                                : 'border-line-input text-ink-muted hover:border-line hover:text-ink'
                            }`}
                          >
                            <AvatarPlate
                              name={c.name}
                              image={c.image}
                              tone={c.avatarTone}
                              size="sm"
                              className="!h-5 !w-5 !text-[9px]"
                            />
                            {c.name}
                            {checked && <Check className="h-3 w-3" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Plots in this chapter */}
                <div className="mt-6 border-t border-line-soft pt-5">
                  <p className="text-xs font-semibold text-ink">
                    Tramas que avanzan aquí
                  </p>
                  {story.plots.length === 0 ? (
                    <p className="mt-2 text-xs text-ink-placeholder">
                      Crea una trama en la pestaña Tramas para vincularla con este capítulo.
                    </p>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {story.plots.map((p) => {
                        const checked = activeChapter.plotIds.includes(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => togglePlot(activeChapter, p.id)}
                            className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                              checked
                                ? 'border-[#8A6518] bg-[#8A6518]/12 text-[#543B0B] dark:border-[#D4A84F] dark:bg-[#D4A84F]/15 dark:text-[#F5E2B5]'
                                : 'border-line-input text-ink-muted hover:border-line hover:text-ink'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3" aria-hidden="true" />}
                            {p.title}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <input
                    type="text"
                    value={activeChapter.plotNotes ?? ''}
                    onChange={(e) =>
                      updateChapter(activeChapter.id, { plotNotes: e.target.value })
                    }
                    placeholder="Nota rápida sobre el avance de las tramas en este capítulo…"
                    className="mt-3 w-full rounded-[2px] border border-line-soft bg-recessed px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              {/* Minimal Chapter Writing Pad */}
              <div className="border border-line-soft bg-surface p-5 sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="chapter-content-pad"
                    className="font-display text-lg font-semibold tracking-tight text-ink"
                  >
                    Borrador del capítulo
                  </label>
                  <span className="font-mono text-xs tabular-nums text-ink-muted">
                    {countWords(activeChapter.content)} palabras
                  </span>
                </div>
                <textarea
                  id="chapter-content-pad"
                  rows={12}
                  value={activeChapter.content}
                  onChange={(e) =>
                    handleContentChange(activeChapter, e.target.value)
                  }
                  placeholder="Escribe aquí con calma… Cada palabra nueva suma automáticamente a tus logros de hoy."
                  className="mt-3 w-full resize-y rounded-[2px] border border-line-soft bg-recessed p-4 text-[15px] leading-[1.75] text-ink placeholder:text-ink-placeholder focus:border-accent focus:outline-none"
                />
              </div>
            </section>
          )}
        </div>
      ) : lens === 'personaje' ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(filterCharId === 'all'
            ? story.characters
            : story.characters.filter((c) => c.id === filterCharId)
          ).map((char) => {
            const appearsIn = chapters.filter((ch) =>
              ch.characterIds.includes(char.id)
            );
            return (
              <div
                key={char.id}
                className="border border-line-soft bg-surface p-5"
              >
                <div className="flex items-center gap-3">
                  <AvatarPlate
                    name={char.name}
                    image={char.image}
                    tone={char.avatarTone}
                    size="md"
                  />
                  <div className="min-w-0">
                    <h2 className="font-display truncate text-base font-semibold text-ink sm:text-lg">
                      {char.name}
                    </h2>
                    <p className="text-xs text-ink-muted tabular-nums">
                      {appearsIn.length}{' '}
                      {appearsIn.length === 1 ? 'capítulo' : 'capítulos'}
                    </p>
                  </div>
                </div>
                <div className="mt-4 space-y-1.5 border-t border-line-soft pt-3.5">
                  {appearsIn.length === 0 ? (
                    <p className="text-xs text-ink-placeholder">
                      Aún no está asignado a ningún capítulo.
                    </p>
                  ) : (
                    appearsIn.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setSelectedChapterId(ch.id);
                          setLens('capitulo');
                        }}
                        className="flex w-full items-center justify-between rounded-[2px] border border-line-soft px-3 py-2 text-left text-xs transition-colors hover:border-accent"
                      >
                        <span className="truncate font-medium text-ink">
                          Cap. {ch.number} · {ch.title}
                        </span>
                        <span className="shrink-0 text-ink-muted">
                          {ch.status}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
          {story.characters.length === 0 && (
            <p className="col-span-full text-sm text-ink-muted">
              Crea personajes primero para ver en qué capítulos participan.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(filterPlotId === 'all'
            ? story.plots
            : story.plots.filter((p) => p.id === filterPlotId)
          ).map((plot) => {
            const appearsIn = chapters.filter((ch) =>
              ch.plotIds.includes(plot.id)
            );
            return (
              <div
                key={plot.id}
                className="border border-line-soft bg-surface p-5"
              >
                <p className="text-xs text-ink-muted">{plot.category}</p>
                <h2 className="font-display mt-1 text-base font-semibold text-ink sm:text-lg">
                  {plot.title}
                </h2>
                <p className="mt-0.5 text-xs text-ink-placeholder tabular-nums">
                  Presente en {appearsIn.length}{' '}
                  {appearsIn.length === 1 ? 'capítulo' : 'capítulos'}
                </p>

                <div className="mt-4 space-y-1.5 border-t border-line-soft pt-3.5">
                  {appearsIn.length === 0 ? (
                    <p className="text-xs text-ink-placeholder">
                      Aún no está vinculada a ningún capítulo.
                    </p>
                  ) : (
                    appearsIn.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setSelectedChapterId(ch.id);
                          setLens('capitulo');
                        }}
                        className="flex w-full items-center justify-between rounded-[2px] border border-line-soft px-3 py-2 text-left text-xs transition-colors hover:border-accent"
                      >
                        <span className="truncate font-medium text-ink">
                          Cap. {ch.number} · {ch.title}
                        </span>
                        <span className="shrink-0 text-ink-muted">
                          {ch.status}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
          {story.plots.length === 0 && (
            <p className="col-span-full text-sm text-ink-muted">
              Crea tramas primero para ver en qué capítulos avanzan.
            </p>
          )}
        </div>
      )}
    </main>
  );
}
