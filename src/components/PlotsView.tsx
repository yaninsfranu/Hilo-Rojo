import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Network,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  BeatStage,
  PlotArc,
  PlotBeat,
  PlotCategory,
  Story,
  ThemeMode,
} from '../types/story';
import { createId } from '../utils/storage';

interface PlotsViewProps {
  story: Story;
  theme: ThemeMode;
  onUpdateStory: (updater: (prev: Story) => Story) => void;
  onInspectPlotInWeb: (plotId: string) => void;
}

const PLOT_CATEGORIES: PlotCategory[] = [
  'Trama principal',
  'Subtrama',
  'Misterio',
  'Arco personal',
];

const BEAT_STAGES: BeatStage[] = [
  'Inicio',
  'Detonante',
  'Desarrollo',
  'Giro',
  'Clímax',
  'Desenlace',
];

function TensionCurveChart({
  beats,
  theme,
}: {
  beats: PlotBeat[];
  theme: ThemeMode;
}) {
  if (beats.length === 0) return null;

  const width = 760;
  const height = 148;
  const padX = 36;
  const padY = 22;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = beats.map((beat, idx) => {
    const x =
      beats.length === 1
        ? width / 2
        : padX + (idx / (beats.length - 1)) * innerW;
    const y = padY + (1 - (beat.tension - 1) / 9) * innerH;
    return { x, y, beat, idx };
  });

  const lineD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');
  const areaD = `${lineD} L ${points[points.length - 1].x} ${height - padY} L ${
    points[0].x
  } ${height - padY} Z`;

  const accent = theme === 'dark' ? '#7CD0A1' : '#1E5B42';
  const gridColor =
    theme === 'dark' ? 'rgba(250,246,238,0.16)' : 'rgba(44,39,32,0.16)';
  const labelColor = theme === 'dark' ? '#BEB4A4' : '#524C42';

  return (
    <div className="rounded-xl border border-[#CFC6B4] bg-[#FBF9F4] p-4 dark:border-[#474036] dark:bg-[#1B1815]">
      <div className="mb-2 flex items-center justify-between text-xs text-[#524C42] dark:text-[#BEB4A4]">
        <span>Ritmo de la trama</span>
        <span className="font-mono tabular-nums">1 – 10</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[140px] w-full overflow-visible"
        role="img"
        aria-label="Curva de ritmo de las escenas"
      >
        {[1, 5, 10].map((val) => {
          const y = padY + (1 - (val - 1) / 9) * innerH;
          return (
            <g key={val}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke={gridColor}
                strokeDasharray="3 4"
              />
              <text
                x={padX - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill={labelColor}
                fontFamily="IBM Plex Mono, monospace"
              >
                {val}
              </text>
            </g>
          );
        })}

        {points.length > 1 && (
          <path d={areaD} fill={accent} fillOpacity={theme === 'dark' ? 0.14 : 0.1} />
        )}
        {points.length > 1 && (
          <path
            d={lineD}
            fill="none"
            stroke={accent}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((p) => (
          <g key={p.beat.id}>
            <circle
              cx={p.x}
              cy={p.y}
              r={4.5}
              fill={p.beat.completed ? accent : theme === 'dark' ? '#231F1B' : '#FFFFFF'}
              stroke={accent}
              strokeWidth={2}
            />
            <text
              x={p.x}
              y={height - 4}
              textAnchor="middle"
              fontSize="10"
              fill={labelColor}
            >
              {String(p.idx + 1).padStart(2, '0')}
            </text>
            <title>
              {`${p.beat.stage}: ${p.beat.title} (Intensidad ${p.beat.tension}/10)`}
            </title>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function PlotsView({
  story,
  theme,
  onUpdateStory,
  onInspectPlotInWeb,
}: PlotsViewProps) {
  const [selectedPlotId, setSelectedPlotId] = useState<string | null>(
    story.plots[0]?.id ?? null
  );

  useEffect(() => {
    if (!selectedPlotId || !story.plots.some((p) => p.id === selectedPlotId)) {
      setSelectedPlotId(story.plots[0]?.id ?? null);
    }
  }, [story.plots, selectedPlotId]);

  const activePlot =
    story.plots.find((p) => p.id === selectedPlotId) ?? null;

  const handleAddPlot = () => {
    const newPlot: PlotArc = {
      id: createId('plot'),
      title: 'Nueva trama',
      category: story.plots.length === 0 ? 'Trama principal' : 'Subtrama',
      question: '',
      summary: '',
      status: 'Activa',
      characterIds: [],
      beats: [
        {
          id: createId('beat'),
          stage: 'Inicio',
          title: 'Primera escena',
          summary: '',
          tension: 3,
          characterIds: [],
          completed: false,
        },
      ],
    };
    onUpdateStory((prev) => ({
      ...prev,
      updatedAt: 'Ahora mismo',
      plots: [...prev.plots, newPlot],
    }));
    setSelectedPlotId(newPlot.id);
  };

  const updatePlot = (plotId: string, patch: Partial<PlotArc>) => {
    onUpdateStory((prev) => ({
      ...prev,
      updatedAt: 'Ahora mismo',
      plots: prev.plots.map((p) => (p.id === plotId ? { ...p, ...patch } : p)),
    }));
  };

  const handleAddBeat = (plot: PlotArc) => {
    const nextStage =
      BEAT_STAGES[Math.min(plot.beats.length, BEAT_STAGES.length - 1)];
    const newBeat: PlotBeat = {
      id: createId('beat'),
      stage: nextStage,
      title: 'Nueva escena',
      summary: '',
      tension: Math.min(10, (plot.beats[plot.beats.length - 1]?.tension ?? 4) + 1),
      characterIds: [],
      completed: false,
    };
    updatePlot(plot.id, { beats: [...plot.beats, newBeat] });
  };

  const updateBeat = (
    plot: PlotArc,
    beatId: string,
    patch: Partial<PlotBeat>
  ) => {
    updatePlot(plot.id, {
      beats: plot.beats.map((b) => (b.id === beatId ? { ...b, ...patch } : b)),
    });
  };

  const moveBeat = (plot: PlotArc, index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= plot.beats.length) return;
    const copy = [...plot.beats];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    updatePlot(plot.id, { beats: copy });
  };

  const toggleCharacterInPlot = (plot: PlotArc, charId: string) => {
    const exists = plot.characterIds.includes(charId);
    updatePlot(plot.id, {
      characterIds: exists
        ? plot.characterIds.filter((id) => id !== charId)
        : [...plot.characterIds, charId],
    });
  };

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#CFC6B4] pb-6 dark:border-[#474036]">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1B1916] sm:text-4xl dark:text-[#FAF6EE]">
            Tramas principales
          </h1>
          <p className="mt-1.5 max-w-[54ch] text-sm text-[#524C42] dark:text-[#BEB4A4]">
            Organiza las líneas de tu historia, anota pistas y ordena tus escenas con calma.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddPlot}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1E5B42] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#154531] dark:bg-[#7CD0A1] dark:text-[#0E2016] dark:hover:bg-[#98DDB6]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nueva trama
        </button>
      </div>

      {story.plots.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[#BBAE9A] bg-[#FBF9F4] px-6 py-14 text-center dark:border-[#544B3F] dark:bg-[#1B1815]">
          <h2 className="font-display text-2xl font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
            Aún no hay tramas en esta historia
          </h2>
          <p className="mt-2 text-sm text-[#524C42] dark:text-[#BEB4A4]">
            Empieza con una pregunta sencilla y añade las escenas que la van desarrollando.
          </p>
          <button
            type="button"
            onClick={handleAddPlot}
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#1E5B42] px-4 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#154531] dark:bg-[#7CD0A1] dark:text-[#0E2016]"
          >
            <Plus className="h-4 w-4" />
            Crear primera trama
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="space-y-3 lg:col-span-4">
            {story.plots.map((plot, index) => {
              const active = plot.id === activePlot?.id;
              const doneCount = plot.beats.filter((b) => b.completed).length;
              return (
                <button
                  key={plot.id}
                  type="button"
                  onClick={() => setSelectedPlotId(plot.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-[#1E5B42] bg-[#FFFFFF] dark:border-[#7CD0A1] dark:bg-[#231F1B]'
                      : 'border-[#CFC6B4] bg-[#FBF9F4] hover:border-[#AEA38F] hover:bg-[#FFFFFF] dark:border-[#474036] dark:bg-[#1B1815] dark:hover:border-[#695E50] dark:hover:bg-[#231F1B]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#524C42] dark:text-[#BEB4A4]">
                    <span>
                      <span className="font-mono tabular-nums">
                        {String(index + 1).padStart(2, '0')}
                      </span>{' '}
                      · {plot.category}
                    </span>
                    <span className="font-mono tabular-nums">
                      {doneCount}/{plot.beats.length}
                    </span>
                  </div>
                  <h2 className="font-display mt-1.5 text-lg font-semibold leading-snug text-[#1B1916] dark:text-[#FAF6EE]">
                    {plot.title}
                  </h2>
                </button>
              );
            })}
          </aside>

          {activePlot && (
            <section className="space-y-6 lg:col-span-8">
              <div className="rounded-2xl border border-[#CFC6B4] bg-[#FFFFFF] p-6 sm:p-7 dark:border-[#474036] dark:bg-[#231F1B]">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <input
                      type="text"
                      aria-label="Título de la trama"
                      value={activePlot.title}
                      onChange={(e) =>
                        updatePlot(activePlot.id, { title: e.target.value })
                      }
                      className="font-display w-full bg-transparent text-2xl font-semibold tracking-tight text-[#1B1916] focus:outline-none sm:text-3xl dark:text-[#FAF6EE]"
                    />
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <select
                        aria-label="Categoría"
                        value={activePlot.category}
                        onChange={(e) =>
                          updatePlot(activePlot.id, {
                            category: e.target.value as PlotCategory,
                          })
                        }
                        className="rounded-md border border-[#C5BBAA] bg-[#FBF9F4] px-2.5 py-1 text-xs font-medium text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                      >
                        {PLOT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label="Estado"
                        value={activePlot.status}
                        onChange={(e) =>
                          updatePlot(activePlot.id, {
                            status: e.target.value as PlotArc['status'],
                          })
                        }
                        className="rounded-md border border-[#C5BBAA] bg-[#FBF9F4] px-2.5 py-1 text-xs font-medium text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                      >
                        <option value="Activa">Activa</option>
                        <option value="En pausa">En pausa</option>
                        <option value="Resuelta">Resuelta</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => onInspectPlotInWeb(activePlot.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E5B42] hover:underline dark:text-[#7CD0A1]"
                      >
                        <Network className="h-3.5 w-3.5" aria-hidden="true" />
                        Ver en Telaraña
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStory((prev) => ({
                        ...prev,
                        updatedAt: 'Ahora mismo',
                        plots: prev.plots.filter((p) => p.id !== activePlot.id),
                      }))
                    }
                    aria-label="Eliminar trama"
                    className="rounded-lg p-2 text-[#645C50] transition-colors hover:bg-[#E6E0D3] hover:text-[#A23B22] dark:hover:bg-[#332E27] dark:hover:text-[#EC8F75]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1E5B42] dark:text-[#7CD0A1]">
                      Pregunta principal
                    </label>
                    <input
                      type="text"
                      value={activePlot.question}
                      onChange={(e) =>
                        updatePlot(activePlot.id, { question: e.target.value })
                      }
                      placeholder="¿Qué quieres descubrir o resolver en esta línea?"
                      className="mt-1 w-full rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3.5 py-2 text-sm text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#524C42] dark:text-[#BEB4A4]">
                      Resumen
                    </label>
                    <textarea
                      rows={2}
                      value={activePlot.summary}
                      onChange={(e) =>
                        updatePlot(activePlot.id, { summary: e.target.value })
                      }
                      placeholder="Resume brevemente hacia dónde camina esta trama."
                      className="mt-1 w-full resize-none rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] p-3 text-sm leading-relaxed text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                    />
                  </div>

                  {story.characters.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-[#524C42] dark:text-[#BEB4A4]">
                        Personajes implicados
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {story.characters.map((c) => {
                          const selected = activePlot.characterIds.includes(c.id);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() =>
                                toggleCharacterInPlot(activePlot, c.id)
                              }
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                                selected
                                  ? 'border-[#1E5B42] bg-[#1E5B42]/10 text-[#133D2B] dark:border-[#7CD0A1] dark:bg-[#7CD0A1]/18 dark:text-[#D1F2DF]'
                                  : 'border-[#C5BBAA] text-[#524C42] hover:border-[#968A76] dark:border-[#544B3F] dark:text-[#BEB4A4]'
                              }`}
                            >
                              {selected && (
                                <Check className="h-3 w-3" aria-hidden="true" />
                              )}
                              {c.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <TensionCurveChart beats={activePlot.beats} theme={theme} />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
                    Escenas ({activePlot.beats.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleAddBeat(activePlot)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#C5BBAA] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1B1916] transition-colors hover:border-[#1E5B42] hover:text-[#1E5B42] dark:border-[#544B3F] dark:bg-[#231F1B] dark:text-[#FAF6EE] dark:hover:border-[#7CD0A1] dark:hover:text-[#7CD0A1]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Añadir escena
                  </button>
                </div>

                <div className="space-y-3">
                  {activePlot.beats.map((beat, idx) => (
                    <article
                      key={beat.id}
                      className={`rounded-xl border p-5 transition-colors ${
                        beat.completed
                          ? 'border-[#C5BBAA] bg-[#FBF9F4] dark:border-[#3A342C] dark:bg-[#1B1815]'
                          : 'border-[#CFC6B4] bg-[#FFFFFF] dark:border-[#474036] dark:bg-[#231F1B]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              updateBeat(activePlot, beat.id, {
                                completed: !beat.completed,
                              })
                            }
                            aria-label={
                              beat.completed
                                ? 'Marcar como pendiente'
                                : 'Marcar como escrita'
                            }
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              beat.completed
                                ? 'border-[#1E5B42] bg-[#1E5B42] text-[#FFFFFF] dark:border-[#7CD0A1] dark:bg-[#7CD0A1] dark:text-[#0E2016]'
                                : 'border-[#B3A793] text-transparent hover:border-[#1E5B42] dark:border-[#5F5548]'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>

                          <span className="font-mono text-xs tabular-nums text-[#645C50]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>

                          <select
                            aria-label="Etapa"
                            value={beat.stage}
                            onChange={(e) =>
                              updateBeat(activePlot, beat.id, {
                                stage: e.target.value as BeatStage,
                              })
                            }
                            className="rounded-md border border-[#C5BBAA] bg-transparent px-2 py-1 text-xs font-medium text-[#524C42] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:text-[#EBE4D7]"
                          >
                            {BEAT_STAGES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-2 text-xs text-[#524C42] dark:text-[#BEB4A4]">
                            <span>Intensidad</span>
                            <input
                              type="range"
                              min={1}
                              max={10}
                              value={beat.tension}
                              onChange={(e) =>
                                updateBeat(activePlot, beat.id, {
                                  tension: Number(e.target.value),
                                })
                              }
                              className="w-20 accent-[#1E5B42] dark:accent-[#7CD0A1]"
                            />
                            <span className="font-mono w-4 text-right tabular-nums text-[#1B1916] dark:text-[#FAF6EE]">
                              {beat.tension}
                            </span>
                          </label>

                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveBeat(activePlot, idx, -1)}
                            aria-label="Mover arriba"
                            className="rounded p-1 text-[#645C50] hover:bg-[#E6E0D3] hover:text-[#1B1916] disabled:opacity-30 dark:hover:bg-[#332E27] dark:hover:text-[#FAF6EE]"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === activePlot.beats.length - 1}
                            onClick={() => moveBeat(activePlot, idx, 1)}
                            aria-label="Mover abajo"
                            className="rounded p-1 text-[#645C50] hover:bg-[#E6E0D3] hover:text-[#1B1916] disabled:opacity-30 dark:hover:bg-[#332E27] dark:hover:text-[#FAF6EE]"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updatePlot(activePlot.id, {
                                beats: activePlot.beats.filter(
                                  (b) => b.id !== beat.id
                                ),
                              })
                            }
                            aria-label="Eliminar escena"
                            className="rounded p-1 text-[#645C50] hover:bg-[#E6E0D3] hover:text-[#A23B22] dark:hover:bg-[#332E27] dark:hover:text-[#EC8F75]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={beat.title}
                        onChange={(e) =>
                          updateBeat(activePlot, beat.id, {
                            title: e.target.value,
                          })
                        }
                        placeholder="Título de la escena"
                        className={`font-display mt-3 w-full bg-transparent text-lg font-semibold focus:outline-none ${
                          beat.completed
                            ? 'text-[#5B5449] line-through decoration-[#1E5B42]/45 dark:text-[#B0A695]'
                            : 'text-[#1B1916] dark:text-[#FAF6EE]'
                        }`}
                      />

                      <textarea
                        rows={2}
                        value={beat.summary}
                        onChange={(e) =>
                          updateBeat(activePlot, beat.id, {
                            summary: e.target.value,
                          })
                        }
                        placeholder="¿Qué sucede en esta escena?"
                        className="mt-2 w-full resize-none rounded-lg border border-[#DDD5C6] bg-transparent p-2.5 text-sm leading-relaxed text-[#3D3830] focus:border-[#1E5B42] focus:outline-none dark:border-[#3A342C] dark:text-[#B3A793]"
                      />

                      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                        <label className="shrink-0 text-xs font-medium text-[#9A5B12] dark:text-[#ECB361]">
                          Detalle o pista:
                        </label>
                        <input
                          type="text"
                          value={beat.clue ?? ''}
                          onChange={(e) =>
                            updateBeat(activePlot, beat.id, {
                              clue: e.target.value,
                            })
                          }
                          placeholder="Un objeto, frase o pista para retomar más adelante…"
                          className="w-full rounded-md border border-[#DDD5C6] bg-transparent px-2.5 py-1.5 text-xs text-[#1B1916] focus:border-[#9A5B12] focus:outline-none dark:border-[#3A342C] dark:text-[#FAF6EE]"
                        />
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
