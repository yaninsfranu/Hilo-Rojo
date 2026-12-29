import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import {
  AVATAR_TONES,
  CHARACTER_ROLES,
  Character,
  CharacterRole,
  RELATION_META,
  Story,
} from '../types/story';
import { createId } from '../utils/storage';
import { AvatarPlate } from './AvatarPlate';

interface CharactersViewProps {
  story: Story;
  initialCharacterId: string | null;
  onClearInitialCharacter: () => void;
  onUpdateStory: (updater: (prev: Story) => Story) => void;
  onJumpToWeb: () => void;
}

export function CharactersView({
  story,
  initialCharacterId,
  onClearInitialCharacter,
  onUpdateStory,
  onJumpToWeb,
}: CharactersViewProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<CharacterRole | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(initialCharacterId);

  useEffect(() => {
    if (initialCharacterId) {
      setSelectedId(initialCharacterId);
      onClearInitialCharacter();
    }
  }, [initialCharacterId, onClearInitialCharacter]);

  useEffect(() => {
    if (selectedId && !story.characters.some((c) => c.id === selectedId)) {
      setSelectedId(null);
    }
  }, [story.characters, selectedId]);

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId]);

  const connectionCounts = useMemo(() => {
    const map = new Map<string, number>();
    story.connections.forEach((cn) => {
      map.set(cn.sourceId, (map.get(cn.sourceId) ?? 0) + 1);
      map.set(cn.targetId, (map.get(cn.targetId) ?? 0) + 1);
    });
    return map;
  }, [story.connections]);

  const filteredCharacters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return story.characters.filter((c) => {
      const matchesRole = roleFilter === 'all' || c.role === roleFilter;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.alias ?? '').toLowerCase().includes(q) ||
        c.occupation.toLowerCase().includes(q) ||
        c.truth.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [story.characters, search, roleFilter]);

  const activeChar = selectedId
    ? story.characters.find((c) => c.id === selectedId) ?? null
    : null;

  const handleAddCharacter = () => {
    const tone = AVATAR_TONES[story.characters.length % AVATAR_TONES.length].bg;
    const angle = (story.characters.length * 1.1) % (Math.PI * 2);
    const newChar: Character = {
      id: createId('char'),
      name: 'Nuevo personaje',
      role: 'Secundario',
      occupation: 'Por definir',
      avatarTone: tone,
      facade: '',
      truth: '',
      desire: '',
      flaw: '',
      voiceNote: '',
      notes: '',
      x: Math.round(420 + Math.cos(angle) * 220),
      y: Math.round(280 + Math.sin(angle) * 160),
    };
    onUpdateStory((prev) => ({
      ...prev,
      updatedAt: 'Ahora mismo',
      characters: [...prev.characters, newChar],
    }));
    setSelectedId(newChar.id);
  };

  const updateChar = (id: string, patch: Partial<Character>) => {
    onUpdateStory((prev) => ({
      ...prev,
      updatedAt: 'Ahora mismo',
      characters: prev.characters.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
  };

  const toggleCharInPlot = (plotId: string, charId: string) => {
    onUpdateStory((prev) => ({
      ...prev,
      updatedAt: 'Ahora mismo',
      plots: prev.plots.map((p) => {
        if (p.id !== plotId) return p;
        const exists = p.characterIds.includes(charId);
        return {
          ...p,
          characterIds: exists
            ? p.characterIds.filter((id) => id !== charId)
            : [...p.characterIds, charId],
        };
      }),
    }));
  };

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#CFC6B4] pb-6 dark:border-[#474036]">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1B1916] sm:text-4xl dark:text-[#FAF6EE]">
            Personajes
          </h1>
          <p className="mt-1.5 max-w-[54ch] text-sm text-[#524C42] dark:text-[#BEB4A4]">
            Anota quién es cada persona, qué busca y qué detalles la hacen única.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddCharacter}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1E5B42] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#154531] dark:bg-[#7CD0A1] dark:text-[#0E2016] dark:hover:bg-[#98DDB6]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nuevo personaje
        </button>
      </div>

      {story.characters.length > 0 && (
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#645C50]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar personaje…"
              className="w-full rounded-lg border border-[#C5BBAA] bg-[#FFFFFF] py-2 pl-9 pr-3 text-sm text-[#1B1916] placeholder:text-[#736A5D] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#231F1B] dark:text-[#FAF6EE]"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[#E6E0D3] p-1 dark:bg-[#2A2520]"
            role="group"
            aria-label="Filtrar por papel"
          >
            <button
              type="button"
              onClick={() => setRoleFilter('all')}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                roleFilter === 'all'
                  ? 'bg-[#FFFFFF] text-[#1B1916] shadow-xs dark:bg-[#443D33] dark:text-[#FAF6EE]'
                  : 'text-[#524C42] hover:text-[#1B1916] dark:text-[#BEB4A4] dark:hover:text-[#FAF6EE]'
              }`}
            >
              Todos
            </button>
            {CHARACTER_ROLES.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  roleFilter === role
                    ? 'bg-[#FFFFFF] text-[#1B1916] shadow-xs dark:bg-[#443D33] dark:text-[#FAF6EE]'
                    : 'text-[#524C42] hover:text-[#1B1916] dark:text-[#BEB4A4] dark:hover:text-[#FAF6EE]'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      )}

      {filteredCharacters.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[#BBAE9A] bg-[#FBF9F4] px-6 py-14 text-center dark:border-[#544B3F] dark:bg-[#1B1815]">
          <p className="font-display text-xl font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
            {story.characters.length === 0
              ? 'Todavía no hay personajes en esta historia'
              : 'Ningún personaje coincide con tu búsqueda'}
          </p>
          <p className="mt-1.5 text-sm text-[#524C42] dark:text-[#BEB4A4]">
            {story.characters.length === 0
              ? 'Crea el primero y aparecerá también en tu tablero de conexiones.'
              : 'Prueba otro filtro o añade un personaje nuevo.'}
          </p>
          {story.characters.length === 0 && (
            <button
              type="button"
              onClick={handleAddCharacter}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#1E5B42] px-4 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#154531] dark:bg-[#7CD0A1] dark:text-[#0E2016]"
            >
              <Plus className="h-4 w-4" />
              Añadir primer personaje
            </button>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCharacters.map((char) => {
            const count = connectionCounts.get(char.id) ?? 0;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => setSelectedId(char.id)}
                className="group flex flex-col rounded-2xl border border-[#CFC6B4] bg-[#FFFFFF] p-5 text-left transition-colors duration-150 hover:border-[#1E5B42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5B42] dark:border-[#474036] dark:bg-[#231F1B] dark:hover:border-[#7CD0A1]"
              >
                <div className="flex items-start gap-4">
                  <AvatarPlate
                    name={char.name}
                    image={char.image}
                    tone={char.avatarTone}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#524C42] dark:text-[#BEB4A4]">
                      {char.role}
                      {char.age ? ` · ${char.age} años` : ''}
                    </p>
                    <h2 className="font-display mt-0.5 truncate text-xl font-semibold text-[#1B1916] transition-colors group-hover:text-[#1E5B42] dark:text-[#FAF6EE] dark:group-hover:text-[#7CD0A1]">
                      {char.name}
                    </h2>
                    <p className="truncate text-xs text-[#5B5449] dark:text-[#B0A695]">
                      {char.occupation}
                    </p>
                    <p className="font-mono mt-1.5 text-xs tabular-nums text-[#645C50]">
                      {count} {count === 1 ? 'hilo' : 'hilos'}
                    </p>
                  </div>
                </div>

                {(char.truth || char.desire) && (
                  <p className="mt-4 line-clamp-2 border-t border-[#DDD5C6] pt-3.5 text-sm leading-relaxed text-[#3D3830] dark:border-[#3A342C] dark:text-[#DFD7C8]">
                    {char.truth || char.desire}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Character Dossier Modal */}
      {activeChar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#12110F]/50 p-3 backdrop-blur-[2px] sm:p-6 dark:bg-black/70"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="studio-scroll flex max-h-[92vh] w-full max-w-3xl flex-col overflow-y-auto rounded-2xl border border-[#CFC6B4] bg-[#FFFFFF] p-6 shadow-xl sm:p-8 dark:border-[#474036] dark:bg-[#231F1B]"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DDD5C6] pb-5 dark:border-[#3A342C]">
              <div className="flex items-center gap-4">
                <AvatarPlate
                  name={activeChar.name}
                  image={activeChar.image}
                  tone={activeChar.avatarTone}
                  size="lg"
                />
                <div>
                  <input
                    type="text"
                    value={activeChar.name}
                    aria-label="Nombre del personaje"
                    onChange={(e) =>
                      updateChar(activeChar.id, { name: e.target.value })
                    }
                    className="font-display w-full bg-transparent text-2xl font-semibold tracking-tight text-[#1B1916] focus:outline-none dark:text-[#FAF6EE]"
                  />
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#524C42] dark:text-[#BEB4A4]">
                    <span>{activeChar.role}</span>
                    {!activeChar.image && (
                      <>
                        <span aria-hidden="true">·</span>
                        <div className="inline-flex items-center gap-1.5">
                          {AVATAR_TONES.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              aria-label={`Color ${t.id}`}
                              onClick={() =>
                                updateChar(activeChar.id, { avatarTone: t.bg })
                              }
                              style={{ backgroundColor: t.bg }}
                              className={`h-3.5 w-3.5 rounded-full transition-transform ${
                                activeChar.avatarTone === t.bg
                                  ? 'scale-125 ring-2 ring-[#1E5B42] ring-offset-1 dark:ring-[#7CD0A1]'
                                  : ''
                              }`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Cerrar ficha"
                className="rounded-lg p-2 text-[#524C42] hover:bg-[#E6E0D3] dark:text-[#BEB4A4] dark:hover:bg-[#332E27]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-[#524C42] dark:text-[#BEB4A4]">
                      Papel
                    </label>
                    <select
                      value={activeChar.role}
                      onChange={(e) =>
                        updateChar(activeChar.id, {
                          role: e.target.value as CharacterRole,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3 py-2 text-sm text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                    >
                      {CHARACTER_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#524C42] dark:text-[#BEB4A4]">
                      Oficio
                    </label>
                    <input
                      type="text"
                      value={activeChar.occupation}
                      onChange={(e) =>
                        updateChar(activeChar.id, {
                          occupation: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3 py-2 text-sm text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#524C42] dark:text-[#BEB4A4]">
                      Edad
                    </label>
                    <input
                      type="text"
                      value={activeChar.age ?? ''}
                      onChange={(e) =>
                        updateChar(activeChar.id, { age: e.target.value })
                      }
                      placeholder="Ej. 32"
                      className="mt-1 w-full rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] px-3 py-2 text-sm text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#524C42] dark:text-[#BEB4A4]">
                      Lo que muestra
                    </label>
                    <textarea
                      rows={3}
                      value={activeChar.facade}
                      onChange={(e) =>
                        updateChar(activeChar.id, { facade: e.target.value })
                      }
                      placeholder="Cómo lo perciben los demás."
                      className="mt-1 w-full resize-none rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] p-3 text-sm leading-relaxed text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1E5B42] dark:text-[#7CD0A1]">
                      Lo que guarda
                    </label>
                    <textarea
                      rows={3}
                      value={activeChar.truth}
                      onChange={(e) =>
                        updateChar(activeChar.id, { truth: e.target.value })
                      }
                      placeholder="Un secreto, miedo o recuerdo importante."
                      className="mt-1 w-full resize-none rounded-lg border border-[#9FC2AE] bg-[#EBF4EE] p-3 text-sm leading-relaxed text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#417056] dark:bg-[#192820] dark:text-[#FAF6EE]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#524C42] dark:text-[#BEB4A4]">
                      Qué busca
                    </label>
                    <textarea
                      rows={2}
                      value={activeChar.desire}
                      onChange={(e) =>
                        updateChar(activeChar.id, { desire: e.target.value })
                      }
                      className="mt-1 w-full resize-none rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] p-2.5 text-sm leading-relaxed text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#524C42] dark:text-[#BEB4A4]">
                      Qué le cuesta
                    </label>
                    <textarea
                      rows={2}
                      value={activeChar.flaw}
                      onChange={(e) =>
                        updateChar(activeChar.id, { flaw: e.target.value })
                      }
                      className="mt-1 w-full resize-none rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] p-2.5 text-sm leading-relaxed text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524C42] dark:text-[#BEB4A4]">
                    Notas libres
                  </label>
                  <textarea
                    rows={4}
                    value={activeChar.notes}
                    onChange={(e) =>
                      updateChar(activeChar.id, { notes: e.target.value })
                    }
                    placeholder="Detalles de voz, gestos, frases o ideas de escenas…"
                    className="mt-1 w-full resize-y rounded-lg border border-[#C5BBAA] bg-[#FBF9F4] p-3 text-sm leading-relaxed text-[#1B1916] focus:border-[#1E5B42] focus:outline-none dark:border-[#544B3F] dark:bg-[#161412] dark:text-[#FAF6EE]"
                  />
                </div>
              </div>

              <div className="space-y-6 lg:col-span-4 lg:border-l lg:border-[#DDD5C6] lg:pl-6 dark:lg:border-[#3A342C]">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
                      Hilos conectados
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(null);
                        onJumpToWeb();
                      }}
                      className="text-xs font-medium text-[#1E5B42] hover:underline dark:text-[#7CD0A1]"
                    >
                      Ver telaraña
                    </button>
                  </div>
                  <div className="mt-3 space-y-2">
                    {story.connections
                      .filter(
                        (cn) =>
                          cn.sourceId === activeChar.id ||
                          cn.targetId === activeChar.id
                      )
                      .map((cn) => {
                        const otherId =
                          cn.sourceId === activeChar.id
                            ? cn.targetId
                            : cn.sourceId;
                        const other = story.characters.find((c) => c.id === otherId);
                        if (!other) return null;
                        return (
                          <button
                            key={cn.id}
                            type="button"
                            onClick={() => setSelectedId(other.id)}
                            className="w-full rounded-lg border border-[#DDD5C6] p-2.5 text-left transition-colors hover:border-[#1E5B42] dark:border-[#3A342C] dark:hover:border-[#7CD0A1]"
                          >
                            <p className="text-xs font-medium text-[#1B1916] dark:text-[#FAF6EE]">
                              {other.name}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#524C42] dark:text-[#BEB4A4]">
                              <span
                                aria-hidden="true"
                                className="inline-block h-2 w-2 shrink-0 rounded-full"
                                style={{
                                  backgroundColor:
                                    cn.color || RELATION_META[cn.type].lightColor,
                                }}
                              />
                              <span className="truncate">
                                {cn.label}
                                {cn.tag ? ` · ${cn.tag}` : ''}
                              </span>
                            </p>
                          </button>
                        );
                      })}
                    {story.connections.filter(
                      (cn) =>
                        cn.sourceId === activeChar.id ||
                        cn.targetId === activeChar.id
                    ).length === 0 && (
                      <p className="text-xs text-[#645C50]">Sin conexiones todavía.</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
                    Tramas donde aparece
                  </h3>
                  <div className="mt-3 space-y-2">
                    {story.plots.map((plot) => {
                      const checked = plot.characterIds.includes(activeChar.id);
                      return (
                        <label
                          key={plot.id}
                          className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#DDD5C6] p-2.5 text-xs transition-colors hover:bg-[#FBF9F4] dark:border-[#3A342C] dark:hover:bg-[#2A2520]"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleCharInPlot(plot.id, activeChar.id)
                            }
                            className="mt-0.5 accent-[#1E5B42] dark:accent-[#7CD0A1]"
                          />
                          <div>
                            <p className="font-medium text-[#1B1916] dark:text-[#FAF6EE]">
                              {plot.title}
                            </p>
                            <p className="text-[11px] text-[#524C42] dark:text-[#BEB4A4]">
                              {plot.category}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                    {story.plots.length === 0 && (
                      <p className="text-xs text-[#645C50]">No hay tramas aún.</p>
                    )}
                  </div>
                </div>

                <div className="border-t border-[#DDD5C6] pt-4 dark:border-[#3A342C]">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStory((prev) => ({
                        ...prev,
                        updatedAt: 'Ahora mismo',
                        characters: prev.characters.filter(
                          (c) => c.id !== activeChar.id
                        ),
                        connections: prev.connections.filter(
                          (cn) =>
                            cn.sourceId !== activeChar.id &&
                            cn.targetId !== activeChar.id
                        ),
                        plots: prev.plots.map((p) => ({
                          ...p,
                          characterIds: p.characterIds.filter(
                            (id) => id !== activeChar.id
                          ),
                        })),
                      }));
                      setSelectedId(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A23B22] hover:underline dark:text-[#EC8F75]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Eliminar personaje
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
