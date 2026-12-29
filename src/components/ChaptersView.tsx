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
    <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#CFC6B4] pb-6 dark:border-[#474036]">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1B1916] sm:text-4xl dark:text-[#FAF6EE]">
            Capítulos
          </h1>
          <p className="mt-1.5 text-sm text-[#524C42] tabular-nums dark:text-[#BEB4A4]">
            Organiza qué personajes y tramas aparecen en cada capítulo · {totalWords} palabras en borrador
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddChapter}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1E5B42] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#154531] dark:bg-[#7CD0A1] dark:text-[#0E2016] dark:hover:bg-[#98DDB6]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nuevo capítulo
        </button>
      </div>

      {/* Perspective Switcher */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Modo de vista de capítulos"
          className="inline-flex items-center gap-1 rounded-lg bg-[#E6E0D3] p-1 dark:bg-[#2A2520]"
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
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                lens === item.id
                  ? 'bg-[#FFFFFF] text-[#1B1916] shadow-xs dark:bg-[#443D33] dark:text-[#FAF6EE]'
                  : 'text-[#524C42] hover:text-[#1B1916] dark:text-[#BEB4A4] dark:hover:text-[#FAF6EE]'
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
            className="rounded-lg border border-[#C5BBAA] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#231F1B] dark:text-[#FAF6EE]"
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
            className="rounded-lg border border-[#C5BBAA] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#231F1B] dark:text-[#FAF6EE]"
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
        <div className="mt-10 rounded-2xl border border-dashed border-[#BBAE9A] bg-[#FBF9F4] px-6 py-14 text-center dark:border-[#544B3F] dark:bg-[#1B1815]">
          <h2 className="font-display text-2xl font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
            Tu índice de capítulos está listo
          </h2>
          <p className="mx-auto mt-2 max-w-[44ch] text-sm text-[#524C42] dark:text-[#BEB4A4]">
            Crea el primer capítulo para decidir qué personajes intervienen, qué tramas avanzan y escribir tu borrador sumando palabras a tus logros diarios.
          </p>
          <button
            type="button"
            onClick={handleAddChapter}
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#1E5B42] px-4 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#154531] dark:bg-[#7CD0A1] dark:text-[#0E2016]"
          >
            <Plus className="h-4 w-4" />
            Crear primer capítulo
          </button>
        </div>
      ) : lens === 'capitulo' ? (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Chapter List */}
          <aside className="space-y-2.5 lg:col-span-4">
            {chapters.map((ch, idx) => {
              const active = ch.id === activeChapter?.id;
              const wc = countWords(ch.content);
              return (
                <div
                  key={ch.id}
                  className={`flex items-start justify-between gap-2 rounded-xl border p-4 transition-colors ${
                    active
                      ? 'border-[#1E5B42] bg-[#FFFFFF] dark:border-[#7CD0A1] dark:bg-[#231F1B]'
                      : 'border-[#CFC6B4] bg-[#FBF9F4] hover:border-[#AEA38F] hover:bg-[#FFFFFF] dark:border-[#474036] dark:bg-[#1B1815] dark:hover:border-[#695E50] dark:hover:bg-[#231F1B]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedChapterId(ch.id)}
                    className="min-w-0 flex-1 text-left focus-visible:outline-none"
                  >
                    <div className="flex items-center gap-2 text-xs text-[#524C42] tabular-nums dark:text-[#BEB4A4]">
                      <span className="font-mono">
                        Cap. {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{ch.status}</span>
                    </div>
                    <h2 className="font-display mt-1 truncate text-base font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
                      {ch.title}
                    </h2>
                    <p className="mt-1 text-[11px] tabular-nums text-[#645C50] dark:text-[#B0A695]">
                      {ch.characterIds.length} personajes · {ch.plotIds.length} tramas · {wc} pal.
                    </p>
                  </button>
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveChapter(idx, -1)}
                      aria-label="Subir capítulo"
                      className="rounded p-1 text-[#645C50] hover:bg-[#E6E0D3] disabled:opacity-25 dark:hover:bg-[#332E27]"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === chapters.length - 1}
                      onClick={() => moveChapter(idx, 1)}
                      aria-label="Bajar capítulo"
                      className="rounded p-1 text-[#645C50] hover:bg-[#E6E0D3] disabled:opacity-25 dark:hover:bg-[#332E27]"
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
            <section className="space-y-6 lg:col-span-8">
              <div className="rounded-2xl border border-[#CFC6B4] bg-[#FFFFFF] p-6 sm:p-7 dark:border-[#474036] dark:bg-[#231F1B]">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-xs text-[#524C42] tabular-nums dark:text-[#BEB4A4]">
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
                        className="rounded-md border border-[#C5BBAA] bg-[#FBF9F4] px-2.5 py-1 text-xs font-medium text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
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
                      className="font-display mt-2 w-full bg-transparent text-2xl font-semibold tracking-tight text-[#1B1916] focus:outline-none sm:text-3xl dark:text-[#FAF6EE]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteChapter(activeChapter.id)}
                    aria-label="Eliminar capítulo"
                    className="rounded-lg p-2 text-[#645C50] transition-colors hover:bg-[#E6E0D3] hover:text-[#A23B22] dark:hover:bg-[#332E27] dark:hover:text-[#EC8F75]"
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
                  className="mt-4 w-full resize-none rounded-lg border border-[#DDD5C6] bg-[#FBF9F4] p-3 text-sm leading-relaxed text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#3A342C] dark:bg-[#161412] dark:text-[#FAF6EE]"
                />

                {/* Characters in this chapter */}
                <div className="mt-6 border-t border-[#DDD5C6] pt-5 dark:border-[#3A342C]">
                  <p className="text-xs font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
                    Personajes en este capítulo
                  </p>
                  {story.characters.length === 0 ? (
                    <p className="mt-2 text-xs text-[#645C50]">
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
                            className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                              checked
                                ? 'border-[#1E5B42] bg-[#1E5B42]/10 text-[#133D2B] dark:border-[#7CD0A1] dark:bg-[#7CD0A1]/18 dark:text-[#D1F2DF]'
                                : 'border-[#C5BBAA] text-[#524C42] hover:border-[#968A76] dark:border-[#544B3F] dark:text-[#BEB4A4]'
                            }`}
                          >
                            <AvatarPlate
                              name={c.name}
                              image={c.image}
                              tone={c.avatarTone}
                              size="sm"
                              className="!h-5 !w-5 !rounded !text-[9px]"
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
                <div className="mt-6 border-t border-[#DDD5C6] pt-5 dark:border-[#3A342C]">
                  <p className="text-xs font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
                    Tramas que avanzan aquí
                  </p>
                  {story.plots.length === 0 ? (
                    <p className="mt-2 text-xs text-[#645C50]">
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
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                              checked
                                ? 'border-[#9A5B12] bg-[#9A5B12]/10 text-[#6E3F09] dark:border-[#ECB361] dark:bg-[#ECB361]/18 dark:text-[#FAE3B4]'
                                : 'border-[#C5BBAA] text-[#524C42] hover:border-[#968A76] dark:border-[#544B3F] dark:text-[#BEB4A4]'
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
                    className="mt-3 w-full rounded-lg border border-[#DDD5C6] bg-[#FBF9F4] px-3 py-2 text-xs text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#3A342C] dark:bg-[#161412] dark:text-[#FAF6EE]"
                  />
                </div>
              </div>

              {/* Cozy Chapter Writing Pad */}
              <div className="rounded-2xl border border-[#CFC6B4] bg-[#FFFFFF] p-6 sm:p-7 dark:border-[#474036] dark:bg-[#231F1B]">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="chapter-content-pad"
                    className="font-display text-lg font-semibold text-[#1B1916] dark:text-[#FAF6EE]"
                  >
                    Borrador del capítulo
                  </label>
                  <span className="font-mono text-xs tabular-nums text-[#524C42] dark:text-[#BEB4A4]">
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
                  className="mt-3 w-full resize-y rounded-xl border border-[#DDD5C6] bg-[#FBF9F4] p-4 text-[15px] leading-[1.75] text-[#1B1916] placeholder:text-[#736A5D] focus:border-[#1E5B42] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#3A342C] dark:bg-[#161412] dark:text-[#FAF6EE] dark:placeholder:text-[#9E9484] dark:focus:border-[#7CD0A1] dark:focus:bg-[#1D1A16]"
                />
              </div>
            </section>
          )}
        </div>
      ) : lens === 'personaje' ? (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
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
                className="rounded-2xl border border-[#CFC6B4] bg-[#FFFFFF] p-5 dark:border-[#474036] dark:bg-[#231F1B]"
              >
                <div className="flex items-center gap-3">
                  <AvatarPlate
                    name={char.name}
                    image={char.image}
                    tone={char.avatarTone}
                    size="md"
                  />
                  <div className="min-w-0">
                    <h2 className="font-display truncate text-lg font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
                      {char.name}
                    </h2>
                    <p className="text-xs text-[#524C42] tabular-nums dark:text-[#BEB4A4]">
                      {appearsIn.length}{' '}
                      {appearsIn.length === 1 ? 'capítulo' : 'capítulos'}
                    </p>
                  </div>
                </div>
                <div className="mt-4 space-y-2 border-t border-[#DDD5C6] pt-3.5 dark:border-[#3A342C]">
                  {appearsIn.length === 0 ? (
                    <p className="text-xs text-[#645C50]">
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
                        className="flex w-full items-center justify-between rounded-lg border border-[#DDD5C6] px-3 py-2 text-left text-xs transition-colors hover:border-[#1E5B42] dark:border-[#3A342C] dark:hover:border-[#7CD0A1]"
                      >
                        <span className="truncate font-medium text-[#1B1916] dark:text-[#FAF6EE]">
                          Cap. {ch.number} · {ch.title}
                        </span>
                        <span className="shrink-0 text-[#524C42] dark:text-[#BEB4A4]">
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
            <p className="col-span-full text-sm text-[#524C42] dark:text-[#BEB4A4]">
              Crea personajes primero para ver en qué capítulos participan.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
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
                className="rounded-2xl border border-[#CFC6B4] bg-[#FFFFFF] p-5 dark:border-[#474036] dark:bg-[#231F1B]"
              >
                <p className="text-xs text-[#524C42] dark:text-[#BEB4A4]">
                  {plot.category}
                </p>
                <h2 className="font-display mt-1 text-lg font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
                  {plot.title}
                </h2>
                <p className="mt-0.5 text-xs text-[#645C50] tabular-nums">
                  Presente en {appearsIn.length}{' '}
                  {appearsIn.length === 1 ? 'capítulo' : 'capítulos'}
                </p>

                <div className="mt-4 space-y-2 border-t border-[#DDD5C6] pt-3.5 dark:border-[#3A342C]">
                  {appearsIn.length === 0 ? (
                    <p className="text-xs text-[#645C50]">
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
                        className="flex w-full items-center justify-between rounded-lg border border-[#DDD5C6] px-3 py-2 text-left text-xs transition-colors hover:border-[#1E5B42] dark:border-[#3A342C] dark:hover:border-[#7CD0A1]"
                      >
                        <span className="truncate font-medium text-[#1B1916] dark:text-[#FAF6EE]">
                          Cap. {ch.number} · {ch.title}
                        </span>
                        <span className="shrink-0 text-[#524C42] dark:text-[#BEB4A4]">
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
            <p className="col-span-full text-sm text-[#524C42] dark:text-[#BEB4A4]">
              Crea tramas primero para ver en qué capítulos avanzan.
            </p>
          )}
        </div>
      )}
    </main>
  );
}
