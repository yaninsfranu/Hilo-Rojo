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
    <main className="mx-auto max-w-[1280px] px-4 pb-20 pt-6 sm:px-8 sm:pt-9">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Personajes
          </h1>
          <p className="mt-1 max-w-[54ch] text-xs text-ink-muted sm:text-sm">
            Anota quién es cada persona, qué busca y qué detalles la hacen única.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddCharacter}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] bg-accent px-4 py-2 text-xs font-semibold text-accent-on transition-colors hover:bg-accent-hover sm:text-sm"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nuevo personaje
        </button>
      </div>

      {story.characters.length > 0 && (
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-placeholder"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar personaje…"
              className="w-full rounded-[2px] border border-line-input bg-recessed py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-placeholder focus:border-accent focus:outline-none"
            />
          </div>

          <div
            className="no-scrollbar flex items-center gap-1 overflow-x-auto border border-line-soft bg-recessed p-1"
            role="group"
            aria-label="Filtrar por papel"
          >
            <button
              type="button"
              onClick={() => setRoleFilter('all')}
              className={`shrink-0 whitespace-nowrap rounded-[2px] px-3 py-1.5 text-xs font-medium transition-colors ${
                roleFilter === 'all'
                  ? 'bg-surface text-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Todos
            </button>
            {CHARACTER_ROLES.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`shrink-0 whitespace-nowrap rounded-[2px] px-3 py-1.5 text-xs font-medium transition-colors ${
                  roleFilter === role
                    ? 'bg-surface text-ink'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      )}

      {filteredCharacters.length === 0 ? (
        <div className="mt-8 border border-dashed border-line-input bg-surface-soft px-6 py-12 text-center">
          <p className="font-display text-lg font-semibold text-ink sm:text-xl">
            {story.characters.length === 0
              ? 'Todavía no hay personajes en esta historia'
              : 'Ningún personaje coincide con tu búsqueda'}
          </p>
          <p className="mt-1.5 text-xs text-ink-muted sm:text-sm">
            {story.characters.length === 0
              ? 'Crea el primero y aparecerá también en tu tablero de conexiones.'
              : 'Prueba otro filtro o añade un personaje nuevo.'}
          </p>
          {story.characters.length === 0 && (
            <button
              type="button"
              onClick={handleAddCharacter}
              className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] bg-accent px-4 py-2 text-xs font-semibold text-accent-on hover:bg-accent-hover sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              Añadir primer personaje
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredCharacters.map((char) => {
            const count = connectionCounts.get(char.id) ?? 0;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => setSelectedId(char.id)}
                className="group flex flex-col border border-line-soft bg-surface p-5 text-left transition-colors duration-150 hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="flex items-start gap-4">
                  <AvatarPlate
                    name={char.name}
                    image={char.image}
                    tone={char.avatarTone}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-ink-muted">
                      {char.role}
                      {char.age ? ` · ${char.age} años` : ''}
                    </p>
                    <h2 className="font-display mt-0.5 truncate text-lg font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">
                      {char.name}
                    </h2>
                    <p className="truncate text-xs text-ink-muted">
                      {char.occupation}
                    </p>
                    <p className="font-mono mt-1.5 text-xs tabular-nums text-ink-placeholder">
                      {count} {count === 1 ? 'hilo' : 'hilos'}
                    </p>
                  </div>
                </div>

                {(char.truth || char.desire) && (
                  <p className="mt-4 line-clamp-2 border-t border-line-soft pt-3 text-xs leading-relaxed text-ink-body sm:text-sm">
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="studio-scroll flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-y-auto rounded-none border border-line bg-surface p-5 pb-safe sm:rounded-[2px] sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line-soft pb-5">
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
                    className="font-display w-full bg-transparent text-2xl font-semibold tracking-tight text-ink focus:outline-none"
                  />
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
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
                              className={`h-3.5 w-3.5 rounded-[1px] transition-transform ${
                                activeChar.avatarTone === t.bg
                                  ? 'scale-125 ring-2 ring-accent ring-offset-1 ring-offset-surface'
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
                className="rounded-[2px] p-2 text-ink-muted hover:bg-sub hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-ink-muted">
                      Papel
                    </label>
                    <select
                      value={activeChar.role}
                      onChange={(e) =>
                        updateChar(activeChar.id, {
                          role: e.target.value as CharacterRole,
                        })
                      }
                      className="mt-1 w-full rounded-[2px] border border-line-input bg-recessed px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                    >
                      {CHARACTER_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-muted">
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
                      className="mt-1 w-full rounded-[2px] border border-line-input bg-recessed px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-muted">
                      Edad
                    </label>
                    <input
                      type="text"
                      value={activeChar.age ?? ''}
                      onChange={(e) =>
                        updateChar(activeChar.id, { age: e.target.value })
                      }
                      placeholder="Ej. 32"
                      className="mt-1 w-full rounded-[2px] border border-line-input bg-recessed px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-ink-muted">
                      Lo que muestra
                    </label>
                    <textarea
                      rows={3}
                      value={activeChar.facade}
                      onChange={(e) =>
                        updateChar(activeChar.id, { facade: e.target.value })
                      }
                      placeholder="Cómo lo perciben los demás."
                      className="mt-1 w-full resize-none rounded-[2px] border border-line-input bg-recessed p-3 text-sm leading-relaxed text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-accent">
                      Lo que guarda
                    </label>
                    <textarea
                      rows={3}
                      value={activeChar.truth}
                      onChange={(e) =>
                        updateChar(activeChar.id, { truth: e.target.value })
                      }
                      placeholder="Un secreto, miedo o recuerdo importante."
                      className="mt-1 w-full resize-none rounded-[2px] border border-accent-border bg-accent-soft p-3 text-sm leading-relaxed text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-ink-muted">
                      Qué busca
                    </label>
                    <textarea
                      rows={2}
                      value={activeChar.desire}
                      onChange={(e) =>
                        updateChar(activeChar.id, { desire: e.target.value })
                      }
                      className="mt-1 w-full resize-none rounded-[2px] border border-line-input bg-recessed p-2.5 text-sm leading-relaxed text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-muted">
                      Qué le cuesta
                    </label>
                    <textarea
                      rows={2}
                      value={activeChar.flaw}
                      onChange={(e) =>
                        updateChar(activeChar.id, { flaw: e.target.value })
                      }
                      className="mt-1 w-full resize-none rounded-[2px] border border-line-input bg-recessed p-2.5 text-sm leading-relaxed text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-muted">
                    Notas libres
                  </label>
                  <textarea
                    rows={4}
                    value={activeChar.notes}
                    onChange={(e) =>
                      updateChar(activeChar.id, { notes: e.target.value })
                    }
                    placeholder="Detalles de voz, gestos, frases o ideas de escenas…"
                    className="mt-1 w-full resize-y rounded-[2px] border border-line-input bg-recessed p-3 text-sm leading-relaxed text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-6 lg:col-span-4 lg:border-l lg:border-line-soft lg:pl-6">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-ink">
                      Hilos conectados
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(null);
                        onJumpToWeb();
                      }}
                      className="text-xs font-medium text-accent hover:underline"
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
                            className="w-full rounded-[2px] border border-line-soft p-2.5 text-left transition-colors hover:border-accent"
                          >
                            <p className="text-xs font-medium text-ink">
                              {other.name}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-muted">
                              <span
                                aria-hidden="true"
                                className="inline-block h-2 w-2 shrink-0 rounded-[1px]"
                                style={{
                                  backgroundColor:
                                    cn.color || RELATION_META[cn.type].darkColor,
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
                      <p className="text-xs text-ink-placeholder">Sin conexiones todavía.</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-ink">
                    Tramas donde aparece
                  </h3>
                  <div className="mt-3 space-y-2">
                    {story.plots.map((plot) => {
                      const checked = plot.characterIds.includes(activeChar.id);
                      return (
                        <label
                          key={plot.id}
                          className="flex cursor-pointer items-start gap-2.5 rounded-[2px] border border-line-soft p-2.5 text-xs transition-colors hover:bg-recessed"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleCharInPlot(plot.id, activeChar.id)
                            }
                            className="mt-0.5 accent-[var(--accent)]"
                          />
                          <div>
                            <p className="font-medium text-ink">
                              {plot.title}
                            </p>
                            <p className="text-[11px] text-ink-muted">
                              {plot.category}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                    {story.plots.length === 0 && (
                      <p className="text-xs text-ink-placeholder">No hay tramas aún.</p>
                    )}
                  </div>
                </div>

                <div className="border-t border-line-soft pt-4">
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
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E0705A] hover:underline"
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
