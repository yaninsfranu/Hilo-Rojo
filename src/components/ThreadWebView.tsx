import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Crosshair,
  Link2,
  Maximize2,
  Minus,
  Move,
  Plus,
  StickyNote,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  ACCENT_PALETTES,
  AccentPaletteId,
  AVATAR_TONES,
  BoardNote,
  CHARACTER_ROLES,
  Character,
  Connection,
  RELATION_META,
  RelationIntensity,
  Story,
  THREAD_COLOR_PRESETS,
  ThemeMode,
  ThreadLineStyle,
} from '../types/story';
import { createId } from '../utils/storage';
import { AvatarPlate } from './AvatarPlate';

interface ThreadWebViewProps {
  story: Story;
  theme: ThemeMode;
  accent: AccentPaletteId;
  highlightedPlotId: string | null;
  onHighlightPlotChange: (plotId: string | null) => void;
  onUpdateStory: (updater: (prev: Story) => Story) => void;
  onOpenCharacterDossier: (characterId: string) => void;
}

type Selection =
  | { kind: 'character'; id: string }
  | { kind: 'connection'; id: string }
  | { kind: 'note'; id: string }
  | null;

const CARD_WIDTH = 208;
const CARD_HEIGHT = 88;
const PIN_OFFSET_Y = 12;

function getPinPoint(c: Character) {
  return { x: c.x + CARD_WIDTH / 2, y: c.y + PIN_OFFSET_Y };
}

function getSmartAnchors(src: Character, tgt: Character) {
  const sCx = src.x + CARD_WIDTH / 2;
  const sCy = src.y + CARD_HEIGHT / 2;
  const tCx = tgt.x + CARD_WIDTH / 2;
  const tCy = tgt.y + CARD_HEIGHT / 2;
  const dx = tCx - sCx;
  const dy = tCy - sCy;

  if (Math.abs(dx) * 0.72 >= Math.abs(dy)) {
    return dx >= 0
      ? {
          p1: { x: src.x + CARD_WIDTH + 3, y: sCy },
          p2: { x: tgt.x - 3, y: tCy },
          axis: 'h' as const,
        }
      : {
          p1: { x: src.x - 3, y: sCy },
          p2: { x: tgt.x + CARD_WIDTH + 3, y: tCy },
          axis: 'h' as const,
        };
  }

  return dy >= 0
    ? {
        p1: { x: sCx, y: src.y + CARD_HEIGHT + 3 },
        p2: { x: tCx, y: tgt.y - 12 },
        axis: 'v' as const,
      }
    : {
        p1: { x: sCx, y: src.y - 12 },
        p2: { x: tCx, y: tgt.y + CARD_HEIGHT + 3 },
        axis: 'v' as const,
      };
}

function getThreadGeometry(
  src: Character,
  tgt: Character,
  spreadOffset: number
) {
  const { p1, p2, axis } = getSmartAnchors(src, tgt);
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.hypot(dx, dy);
  const nx = dist > 0 ? -dy / dist : 0;
  const ny = dist > 0 ? dx / dist : 0;
  const sag = axis === 'h' ? Math.min(26, Math.max(8, dist * 0.05)) : 0;
  const cx = (p1.x + p2.x) / 2 + nx * spreadOffset;
  const cy = (p1.y + p2.y) / 2 + sag + ny * spreadOffset;

  const endDx = p2.x - cx;
  const endDy = p2.y - cy;
  const endLen = Math.hypot(endDx, endDy) || 1;
  const ux = endDx / endLen;
  const uy = endDy / endLen;
  const angleDeg = (Math.atan2(uy, ux) * 180) / Math.PI;

  const mid = getBezierMidpoint(p1.x, p1.y, cx, cy, p2.x, p2.y);

  return { p1, p2, cx, cy, ux, uy, angleDeg, mid, dist };
}

function getBezierMidpoint(
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number
) {
  return {
    x: 0.25 * x1 + 0.5 * cx + 0.25 * x2,
    y: 0.25 * y1 + 0.5 * cy + 0.25 * y2,
  };
}

function getThreadColor(conn: Connection, theme: ThemeMode): string {
  if (conn.color) return conn.color;
  const meta = RELATION_META[conn.type] ?? RELATION_META.alianza;
  return theme === 'dark' ? meta.darkColor : meta.lightColor;
}

function getThreadDash(conn: Connection): string | undefined {
  if (conn.lineStyle === 'solid') return undefined;
  if (conn.lineStyle === 'dashed') return '8 6';
  if (conn.lineStyle === 'dotted') return '2.5 5.5';
  return RELATION_META[conn.type]?.dash;
}

function getThreadStrokeWidth(intensity: RelationIntensity): number {
  if (intensity === 'Central') return 5.5;
  if (intensity === 'Fuerte') return 3;
  return 1.6;
}

function getArrowMetrics(strokeWidth: number) {
  if (strokeWidth >= 5) return { length: 16, halfWidth: 8.5 };
  if (strokeWidth >= 2.8) return { length: 13, halfWidth: 6.5 };
  return { length: 10.5, halfWidth: 5 };
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function ThreadWebView({
  story,
  theme,
  accent,
  highlightedPlotId,
  onHighlightPlotChange,
  onUpdateStory,
  onOpenCharacterDossier,
}: ThreadWebViewProps) {
  const palette =
    ACCENT_PALETTES.find((p) => p.id === accent) ?? ACCENT_PALETTES[0];
  const activeAccentHex =
    theme === 'dark' ? palette.swatchDark : palette.swatchLight;
  const boardRef = useRef<HTMLDivElement>(null);
  const connLabelInputRef = useRef<HTMLInputElement>(null);
  const noteTextAreaRef = useRef<HTMLTextAreaElement>(null);

  const [pan, setPan] = useState({ x: 80, y: 20 });
  const [zoom, setZoom] = useState(0.96);
  const [connectMode, setConnectMode] = useState(false);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [cursorWorld, setCursorWorld] = useState<{ x: number; y: number } | null>(null);
  const [hoveredCharId, setHoveredCharId] = useState<string | null>(null);
  const [selection, setSelection] = useState<Selection>(null);
  const [filterKey, setFilterKey] = useState<string>('all'); // 'all' | 'color:<hex>' | 'tag:<name>'

  const dragStateRef = useRef<
    | {
        kind: 'pan';
        startX: number;
        startY: number;
        origPanX: number;
        origPanY: number;
      }
    | {
        kind: 'char';
        id: string;
        startX: number;
        startY: number;
        origX: number;
        origY: number;
        moved: boolean;
      }
    | {
        kind: 'note';
        id: string;
        startX: number;
        startY: number;
        origX: number;
        origY: number;
      }
    | {
        kind: 'thread';
        sourceId: string;
      }
    | null
  >(null);

  // Quick-connect fields inside character inspector
  const [quickConnTarget, setQuickConnTarget] = useState('');
  const [quickConnLabel, setQuickConnLabel] = useState('');
  const [quickConnTag, setQuickConnTag] = useState('');
  const [quickConnColor, setQuickConnColor] = useState(THREAD_COLOR_PRESETS[0].hex);

  // Default color for newly dragged threads
  const [newCharOpen, setNewCharOpen] = useState(false);
  const [newCharName, setNewCharName] = useState('');
  const [newCharRole, setNewCharRole] = useState<Character['role']>('Protagonista');
  const [newCharOcc, setNewCharOcc] = useState('');
  const [focusTitlePending, setFocusTitlePending] = useState(false);
  const [focusNotePending, setFocusNotePending] = useState(false);

  useEffect(() => {
    setSelection(null);
    setConnectFromId(null);
    setConnectMode(false);
    setFilterKey('all');
  }, [story.id]);

  useEffect(() => {
    if (focusTitlePending && selection?.kind === 'connection') {
      const t = window.setTimeout(() => {
        connLabelInputRef.current?.focus();
        connLabelInputRef.current?.select();
      }, 40);
      setFocusTitlePending(false);
      return () => window.clearTimeout(t);
    }
  }, [focusTitlePending, selection]);

  useEffect(() => {
    if (focusNotePending && selection?.kind === 'note') {
      const t = window.setTimeout(() => {
        noteTextAreaRef.current?.focus();
        noteTextAreaRef.current?.select();
      }, 40);
      setFocusNotePending(false);
      return () => window.clearTimeout(t);
    }
  }, [focusNotePending, selection]);

  const fitBoard = useCallback(() => {
    const el = boardRef.current;
    if (!el || story.characters.length === 0) {
      setPan({ x: 80, y: 40 });
      setZoom(1);
      return;
    }
    const rect = el.getBoundingClientRect();
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    story.characters.forEach((c) => {
      minX = Math.min(minX, c.x);
      minY = Math.min(minY, c.y);
      maxX = Math.max(maxX, c.x + CARD_WIDTH);
      maxY = Math.max(maxY, c.y + 115);
    });
    story.notes.forEach((n) => {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + 200);
      maxY = Math.max(maxY, n.y + 100);
    });

    const contentW = Math.max(maxX - minX, 320);
    const contentH = Math.max(maxY - minY, 240);
    const padding = 90;
    const scaleX = (rect.width - padding * 2) / contentW;
    const scaleY = (rect.height - padding * 2) / contentH;
    const nextZoom = Math.min(1.06, Math.max(0.5, Math.min(scaleX, scaleY)));

    setZoom(nextZoom);
    setPan({
      x: rect.width / 2 - ((minX + maxX) / 2) * nextZoom,
      y: rect.height / 2 - ((minY + maxY) / 2) * nextZoom,
    });
  }, [story.characters, story.notes]);

  useEffect(() => {
    const timer = window.setTimeout(() => fitBoard(), 40);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'Escape') {
        setConnectFromId(null);
        setConnectMode(false);
        setSelection(null);
        setNewCharOpen(false);
      } else if (e.key.toLowerCase() === 'c') {
        setConnectMode((prev) => {
          if (prev) setConnectFromId(null);
          return !prev;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const screenToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const rect = boardRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return {
        x: (clientX - rect.left - pan.x) / zoom,
        y: (clientY - rect.top - pan.y) / zoom,
      };
    },
    [pan, zoom]
  );

  const createConnection = useCallback(
    (
      sourceId: string,
      targetId: string,
      opts?: { label?: string; color?: string; tag?: string; focusTitle?: boolean }
    ) => {
      if (sourceId === targetId) return;
      const chosenColor = opts?.color || THREAD_COLOR_PRESETS[0].hex;
      const newConn: Connection = {
        id: createId('conn'),
        sourceId,
        targetId,
        type: 'alianza',
        label: opts?.label?.trim() || 'Nuevo hilo',
        tag: opts?.tag?.trim() || '',
        color: chosenColor,
        lineStyle: 'solid',
        detail: '',
        intensity: 'Fuerte',
        directed: false,
      };
      onUpdateStory((prev) => ({
        ...prev,
        updatedAt: 'Ahora mismo',
        connections: [...prev.connections, newConn],
      }));
      setSelection({ kind: 'connection', id: newConn.id });
      if (opts?.focusTitle) setFocusTitlePending(true);
    },
    [onUpdateStory]
  );

  const handleBoardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('[data-board-item="true"]')) return;

    setSelection(null);
    if (connectFromId) {
      setConnectFromId(null);
      return;
    }

    dragStateRef.current = {
      kind: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (connectFromId || drag?.kind === 'thread') {
      setCursorWorld(screenToWorld(e.clientX, e.clientY));
    }
    if (!drag) return;

    if (drag.kind === 'pan') {
      setPan({
        x: drag.origPanX + (e.clientX - drag.startX),
        y: drag.origPanY + (e.clientY - drag.startY),
      });
    } else if (drag.kind === 'char') {
      const dx = (e.clientX - drag.startX) / zoom;
      const dy = (e.clientY - drag.startY) / zoom;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true;
      const nx = Math.round(drag.origX + dx);
      const ny = Math.round(drag.origY + dy);
      onUpdateStory((prev) => ({
        ...prev,
        characters: prev.characters.map((c) =>
          c.id === drag.id ? { ...c, x: nx, y: ny } : c
        ),
      }));
    } else if (drag.kind === 'note') {
      const dx = (e.clientX - drag.startX) / zoom;
      const dy = (e.clientY - drag.startY) / zoom;
      const nx = Math.round(drag.origX + dx);
      const ny = Math.round(drag.origY + dy);
      onUpdateStory((prev) => ({
        ...prev,
        notes: prev.notes.map((n) => (n.id === drag.id ? { ...n, x: nx, y: ny } : n)),
      }));
    }
  };

  const handleBoardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (drag?.kind === 'thread') {
      const targetEl = document.elementFromPoint(e.clientX, e.clientY);
      const cardEl = targetEl?.closest('[data-character-id]') as HTMLElement | null;
      const targetId = cardEl?.getAttribute('data-character-id');
      if (targetId && targetId !== drag.sourceId) {
        createConnection(drag.sourceId, targetId, { focusTitle: true });
      }
      setConnectFromId(null);
      setCursorWorld(null);
    }
    if (drag?.kind === 'char' && drag.moved) {
      onUpdateStory((prev) => ({ ...prev, updatedAt: 'Ahora mismo' }));
    }
    dragStateRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const factor = e.deltaY < 0 ? 1.09 : 0.92;
    const nextZoom = Math.min(1.8, Math.max(0.42, zoom * factor));
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const wx = (mx - pan.x) / zoom;
    const wy = (my - pan.y) / zoom;

    setZoom(nextZoom);
    setPan({
      x: mx - wx * nextZoom,
      y: my - wy * nextZoom,
    });
  };

  const handleCharPointerDown = (e: React.PointerEvent, char: Character) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (
      target.closest('[data-pin-handle="true"]') ||
      target.closest('[data-move-handle="true"]')
    ) {
      return;
    }
    e.stopPropagation();

    if (connectMode) {
      if (!connectFromId) {
        setConnectFromId(char.id);
        setCursorWorld(getPinPoint(char));
      } else if (connectFromId === char.id) {
        setConnectFromId(null);
        setCursorWorld(null);
      } else {
        createConnection(connectFromId, char.id, { focusTitle: true });
        setConnectFromId(null);
        setCursorWorld(null);
      }
      return;
    }

    setSelection({ kind: 'character', id: char.id });
    dragStateRef.current = {
      kind: 'char',
      id: char.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: char.x,
      origY: char.y,
      moved: false,
    };
    boardRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePinPointerDown = (e: React.PointerEvent, char: Character) => {
    e.stopPropagation();
    e.preventDefault();
    setConnectFromId(char.id);
    setCursorWorld(getPinPoint(char));
    dragStateRef.current = {
      kind: 'thread',
      sourceId: char.id,
    };
    boardRef.current?.setPointerCapture(e.pointerId);
  };

  const handleCharMoveHandleDown = (e: React.PointerEvent, char: Character) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    dragStateRef.current = {
      kind: 'char',
      id: char.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: char.x,
      origY: char.y,
      moved: false,
    };
    boardRef.current?.setPointerCapture(e.pointerId);
  };

  const handleNoteMoveHandleDown = (e: React.PointerEvent, note: BoardNote) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    dragStateRef.current = {
      kind: 'note',
      id: note.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: note.x,
      origY: note.y,
    };
    boardRef.current?.setPointerCapture(e.pointerId);
  };

  const handleAutoArrange = () => {
    const count = story.characters.length;
    if (count === 0) return;
    const radius = Math.max(220, count * 50);
    const cx = 440;
    const cy = 320;
    onUpdateStory((prev) => ({
      ...prev,
      updatedAt: 'Ahora mismo',
      characters: prev.characters.map((c, idx) => {
        const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
        return {
          ...c,
          x: Math.round(cx + Math.cos(angle) * radius - CARD_WIDTH / 2),
          y: Math.round(cy + Math.sin(angle) * (radius * 0.78) - 55),
        };
      }),
    }));
    window.setTimeout(() => fitBoard(), 60);
  };

  const handleAddNote = () => {
    const rect = boardRef.current?.getBoundingClientRect();
    const center = rect
      ? screenToWorld(rect.left + rect.width / 2, rect.top + rect.height / 2)
      : { x: 280, y: 190 };

    const newNote: BoardNote = {
      id: createId('note'),
      text: 'Nueva idea o detalle para recordar…',
      x: Math.round(center.x - 100),
      y: Math.round(center.y - 40),
      tone: 'paper',
    };
    onUpdateStory((prev) => ({
      ...prev,
      updatedAt: 'Ahora mismo',
      notes: [...prev.notes, newNote],
    }));
    setSelection({ kind: 'note', id: newNote.id });
    setFocusNotePending(true);
  };

  const handleQuickAddCharacter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCharName.trim()) return;
    const rect = boardRef.current?.getBoundingClientRect();
    const center = rect
      ? screenToWorld(rect.left + rect.width / 2, rect.top + rect.height / 2)
      : { x: 340, y: 240 };

    const tone = AVATAR_TONES[story.characters.length % AVATAR_TONES.length].bg;
    const spread = story.characters.length * 36;

    const char: Character = {
      id: createId('char'),
      name: newCharName.trim(),
      role: newCharRole,
      occupation: newCharOcc.trim() || 'Por definir',
      avatarTone: tone,
      facade: '',
      truth: '',
      desire: '',
      flaw: '',
      voiceNote: '',
      notes: '',
      x: Math.round(center.x - CARD_WIDTH / 2 + ((spread % 160) - 60)),
      y: Math.round(center.y - 55 + (Math.floor(spread / 160) * 40 - 20)),
    };

    onUpdateStory((prev) => ({
      ...prev,
      updatedAt: 'Ahora mismo',
      characters: [...prev.characters, char],
    }));
    setNewCharName('');
    setNewCharOcc('');
    setNewCharOpen(false);
    setSelection({ kind: 'character', id: char.id });
  };

  // Dynamic filters generated from the user's own tags and colors
  const existingTags = useMemo(() => {
    const map = new Map<string, string>();
    story.connections.forEach((conn) => {
      const t = conn.tag?.trim();
      if (t && !map.has(t.toLowerCase())) {
        map.set(t.toLowerCase(), getThreadColor(conn, theme));
      }
    });
    return Array.from(map.entries()).map(([key, color]) => {
      const original =
        story.connections.find((c) => c.tag?.trim().toLowerCase() === key)?.tag?.trim() ??
        key;
      return { name: original, key, color };
    });
  }, [story.connections, theme]);

  const existingColors = useMemo(() => {
    const set = new Set<string>();
    story.connections.forEach((c) => set.add(getThreadColor(c, theme).toLowerCase()));
    return Array.from(set);
  }, [story.connections, theme]);

  const highlightedPlot = story.plots.find((p) => p.id === highlightedPlotId) ?? null;
  const focusCharId =
    hoveredCharId || (selection?.kind === 'character' ? selection.id : null);

  const visibleConnections = useMemo(() => {
    if (filterKey === 'all') return story.connections;
    if (filterKey.startsWith('tag:')) {
      const target = filterKey.slice(4);
      return story.connections.filter(
        (c) => (c.tag?.trim().toLowerCase() ?? '') === target
      );
    }
    if (filterKey.startsWith('color:')) {
      const target = filterKey.slice(6);
      return story.connections.filter(
        (c) => getThreadColor(c, theme).toLowerCase() === target
      );
    }
    return story.connections;
  }, [story.connections, filterKey, theme]);

  // Ensure active filter still exists after deletions/edits
  useEffect(() => {
    if (filterKey.startsWith('tag:')) {
      const key = filterKey.slice(4);
      if (!existingTags.some((t) => t.key === key)) setFilterKey('all');
    } else if (filterKey.startsWith('color:')) {
      const key = filterKey.slice(6);
      if (!existingColors.includes(key)) setFilterKey('all');
    }
  }, [filterKey, existingTags, existingColors]);

  const connectedCharIds = useMemo(() => {
    if (!focusCharId) return null;
    const set = new Set<string>([focusCharId]);
    visibleConnections.forEach((conn) => {
      if (conn.sourceId === focusCharId) set.add(conn.targetId);
      if (conn.targetId === focusCharId) set.add(conn.sourceId);
    });
    return set;
  }, [focusCharId, visibleConnections]);

  const activeThreadPairCounts = useMemo(() => {
    const pairIndex = new Map<string, number>();
    const map = new Map<string, { idx: number; total: number }>();
    const totals = new Map<string, number>();
    visibleConnections.forEach((c) => {
      const key = [c.sourceId, c.targetId].sort().join('::');
      totals.set(key, (totals.get(key) ?? 0) + 1);
    });
    visibleConnections.forEach((c) => {
      const key = [c.sourceId, c.targetId].sort().join('::');
      const idx = pairIndex.get(key) ?? 0;
      pairIndex.set(key, idx + 1);
      map.set(c.id, { idx, total: totals.get(key) ?? 1 });
    });
    return map;
  }, [visibleConnections]);

  const selectedChar =
    selection?.kind === 'character'
      ? story.characters.find((c) => c.id === selection.id) ?? null
      : null;
  const selectedConn =
    selection?.kind === 'connection'
      ? story.connections.find((c) => c.id === selection.id) ?? null
      : null;
  const selectedNote =
    selection?.kind === 'note'
      ? story.notes.find((n) => n.id === selection.id) ?? null
      : null;

  const liveFromChar = connectFromId
    ? story.characters.find((c) => c.id === connectFromId) ?? null
    : null;

  const connCountByChar = useMemo(() => {
    const counts = new Map<string, number>();
    story.connections.forEach((conn) => {
      counts.set(conn.sourceId, (counts.get(conn.sourceId) ?? 0) + 1);
      counts.set(conn.targetId, (counts.get(conn.targetId) ?? 0) + 1);
    });
    return counts;
  }, [story.connections]);

  return (
    <div className="flex h-[calc(100vh-110px)] min-h-[580px] flex-col">
      {/* Shared datalist for custom thread groups */}
      <datalist id="hilo-tag-suggestions">
        {existingTags.map((t) => (
          <option key={t.key} value={t.name} />
        ))}
      </datalist>

      {/* Simple, Orderly Toolbar */}
      <div className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setNewCharOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] bg-accent px-3 py-1.5 text-xs font-medium text-accent-on transition-colors hover:bg-accent-hover"
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir personaje
            </button>

            <button
              type="button"
              onClick={() => {
                setConnectMode((prev) => {
                  if (prev) setConnectFromId(null);
                  return !prev;
                });
              }}
              aria-pressed={connectMode}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                connectMode
                  ? 'border-accent bg-accent-soft text-accent-deep'
                  : 'border-line-input bg-surface text-ink-control hover:border-accent hover:text-accent'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              {connectMode ? 'Conectando…' : 'Conectar'}
            </button>

            <button
              type="button"
              onClick={handleAddNote}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] border border-line-input bg-surface px-3 py-1.5 text-xs font-medium text-ink-control transition-colors hover:border-accent hover:text-ink"
            >
              <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
              Nota
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {story.plots.length > 0 && (
              <select
                aria-label="Resaltar trama"
                value={highlightedPlotId ?? ''}
                onChange={(e) => onHighlightPlotChange(e.target.value || null)}
                className="max-w-[180px] truncate rounded-[2px] border border-line-input bg-recessed px-2.5 py-1.5 text-xs text-ink focus:border-accent focus:outline-none"
              >
                <option value="">Todas las tramas</option>
                {story.plots.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={handleAutoArrange}
              title="Ordenar personajes en círculo"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[2px] border border-line-input bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-control transition-colors hover:bg-sub hover:text-ink"
            >
              <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
              Ordenar
            </button>

            <button
              type="button"
              onClick={fitBoard}
              title="Centrar vista"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[2px] border border-line-input bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-control transition-colors hover:bg-sub hover:text-ink"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              Centrar
            </button>

            <div className="flex items-center rounded-[2px] border border-line-input bg-recessed">
              <button
                type="button"
                aria-label="Alejar"
                onClick={() => setZoom((z) => Math.max(0.42, z - 0.12))}
                className="p-1.5 text-ink-muted hover:text-ink"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono min-w-[40px] text-center text-[11px] tabular-nums text-ink-muted">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                aria-label="Acercar"
                onClick={() => setZoom((z) => Math.min(1.8, z + 0.12))}
                className="p-1.5 text-ink-muted hover:text-ink"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Filter Strip built from the writer's own custom groups & colors */}
        {story.connections.length > 0 && (
          <div className="border-t border-line-soft bg-recessed">
            <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
              <div
                className="flex flex-wrap items-center gap-1"
                role="group"
                aria-label="Filtrar hilos"
              >
                <button
                  type="button"
                  onClick={() => setFilterKey('all')}
                  className={`whitespace-nowrap rounded-[2px] border px-2.5 py-1 text-xs font-medium transition-colors ${
                    filterKey === 'all'
                      ? 'border-accent-border bg-accent-soft text-accent-deep'
                      : 'border-transparent text-ink-muted hover:border-line hover:text-ink'
                  }`}
                >
                  Todos ({story.connections.length})
                </button>

                {existingTags.map((tag) => {
                  const active = filterKey === `tag:${tag.key}`;
                  return (
                    <button
                      key={`tag-${tag.key}`}
                      type="button"
                      onClick={() => setFilterKey(`tag:${tag.key}`)}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] border px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'border-accent-border bg-accent-soft text-accent-deep'
                          : 'border-transparent text-ink-muted hover:border-line hover:text-ink'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-[1px]"
                        style={{ backgroundColor: tag.color }}
                      />
                      {tag.name}
                    </button>
                  );
                })}

                {existingColors.length > 1 && existingTags.length === 0 && (
                  <div className="ml-1 flex items-center gap-1.5 border-l border-line pl-2">
                    {existingColors.map((hex) => {
                      const active = filterKey === `color:${hex}`;
                      return (
                        <button
                          key={hex}
                          type="button"
                          title={`Filtrar por color ${hex}`}
                          aria-label={`Filtrar por color ${hex}`}
                          onClick={() =>
                            setFilterKey(active ? 'all' : `color:${hex}`)
                          }
                          style={{ backgroundColor: hex }}
                          className={`h-4 w-4 rounded-[1px] transition-transform ${
                            active
                              ? 'scale-115 ring-1 ring-ink ring-offset-1 ring-offset-recessed'
                              : 'opacity-80 hover:scale-105 hover:opacity-100'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>

              <p className="hidden text-xs text-ink-muted lg:block">
                {connectMode
                  ? 'Pulsa dos personajes para unirlos · Esc para salir'
                  : 'Pulsa cualquier hilo para escribir notas y ajustar su aspecto'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Cork-Linen Board + Optional Inspector */}
      <div className="relative flex flex-1 overflow-hidden">
        <div
          ref={boardRef}
          onPointerDown={handleBoardPointerDown}
          onPointerMove={handleBoardPointerMove}
          onPointerUp={handleBoardPointerUp}
          onPointerCancel={handleBoardPointerUp}
          onWheel={handleWheel}
          className={`board-dots-light relative flex-1 overflow-hidden select-none ${
            connectMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          {story.characters.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
              <div className="pointer-events-auto max-w-sm rounded-[2px] border border-line bg-surface p-7 text-center">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
                  Tu tablero está vacío
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Añade tus primeros personajes para colocarlos aquí y unirlos con hilos de tus propios colores y títulos.
                </p>
                <button
                  type="button"
                  onClick={() => setNewCharOpen(true)}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-[2px] bg-accent px-4 py-2 text-sm font-medium text-accent-on transition-colors hover:bg-accent-hover"
                >
                  <UserPlus className="h-4 w-4" />
                  Añadir primer personaje
                </button>
              </div>
            </div>
          )}

          {/* World Transform Layer */}
          <div
            className="pointer-events-none absolute left-0 top-0 origin-top-left"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            }}
          >
            {/* SVG Threads */}
            <svg
              className="pointer-events-none absolute left-0 top-0 overflow-visible"
              width="1"
              height="1"
            >
              {visibleConnections.map((conn) => {
                const src = story.characters.find((c) => c.id === conn.sourceId);
                const tgt = story.characters.find((c) => c.id === conn.targetId);
                if (!src || !tgt) return null;

                const pairInfo = activeThreadPairCounts.get(conn.id) ?? {
                  idx: 0,
                  total: 1,
                };
                const spreadOffset =
                  pairInfo.total > 1
                    ? (pairInfo.idx - (pairInfo.total - 1) / 2) * 54
                    : 0;

                const { p1, p2, cx, cy, ux, uy, angleDeg } = getThreadGeometry(
                  src,
                  tgt,
                  spreadOffset
                );

                const strokeColor = getThreadColor(conn, theme);
                const dash = getThreadDash(conn);
                const strokeWidth = getThreadStrokeWidth(conn.intensity);
                const arrow = getArrowMetrics(strokeWidth);
                const lineEndX = conn.directed
                  ? p2.x - ux * (arrow.length * 0.72)
                  : p2.x;
                const lineEndY = conn.directed
                  ? p2.y - uy * (arrow.length * 0.72)
                  : p2.y;

                const pathD = `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${lineEndX} ${lineEndY}`;
                const hitPathD = `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;

                const isSelected =
                  selection?.kind === 'connection' && selection.id === conn.id;
                const involvesFocus =
                  !focusCharId ||
                  conn.sourceId === focusCharId ||
                  conn.targetId === focusCharId;
                const involvesPlot =
                  !highlightedPlot ||
                  (highlightedPlot.characterIds.includes(conn.sourceId) &&
                    highlightedPlot.characterIds.includes(conn.targetId));

                const dimmed = !(involvesFocus && involvesPlot) && !isSelected;

                return (
                  <g
                    key={conn.id}
                    style={{
                      opacity: dimmed ? 0.16 : 1,
                      transition: 'opacity 160ms ease',
                    }}
                  >
                    {isSelected && (
                      <path
                        d={hitPathD}
                        fill="none"
                        stroke={strokeColor}
                        strokeOpacity={theme === 'dark' ? 0.24 : 0.2}
                        strokeWidth={strokeWidth + 8}
                        strokeLinecap="round"
                      />
                    )}
                    <path
                      d={pathD}
                      fill="none"
                      stroke={
                        theme === 'dark'
                          ? 'rgba(0,0,0,0.65)'
                          : 'rgba(15,20,30,0.16)'
                      }
                      strokeWidth={strokeWidth + 1.4}
                      transform="translate(0, 2)"
                    />
                    <path
                      d={hitPathD}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={20}
                      data-board-item="true"
                      className="pointer-events-auto cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelection({ kind: 'connection', id: conn.id });
                      }}
                    />
                    <path
                      d={pathD}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      strokeDasharray={dash}
                      strokeLinecap={dash ? 'butt' : 'round'}
                    />
                    {conn.directed && (
                      <g
                        transform={`translate(${p2.x}, ${p2.y}) rotate(${angleDeg})`}
                      >
                        <path
                          d={`M 0 0 L ${-arrow.length} ${-arrow.halfWidth} L ${
                            -arrow.length * 0.78
                          } 0 L ${-arrow.length} ${arrow.halfWidth} Z`}
                          fill={strokeColor}
                          stroke={strokeColor}
                          strokeWidth={0.75}
                          strokeLinejoin="miter"
                        />
                      </g>
                    )}
                  </g>
                );
              })}

              {liveFromChar && cursorWorld && (
                <path
                  d={`M ${getPinPoint(liveFromChar).x} ${getPinPoint(liveFromChar).y} Q ${
                    (getPinPoint(liveFromChar).x + cursorWorld.x) / 2
                  } ${(getPinPoint(liveFromChar).y + cursorWorld.y) / 2 + 22} ${
                    cursorWorld.x
                  } ${cursorWorld.y}`}
                  fill="none"
                  stroke={activeAccentHex}
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                />
              )}
            </svg>

            {/* Midpoint Thread Labels */}
            {visibleConnections.map((conn) => {
              const src = story.characters.find((c) => c.id === conn.sourceId);
              const tgt = story.characters.find((c) => c.id === conn.targetId);
              if (!src || !tgt) return null;

              const pairInfo = activeThreadPairCounts.get(conn.id) ?? {
                idx: 0,
                total: 1,
              };
              const spreadOffset =
                pairInfo.total > 1
                  ? (pairInfo.idx - (pairInfo.total - 1) / 2) * 54
                  : 0;
              const { mid } = getThreadGeometry(src, tgt, spreadOffset);

              const color = getThreadColor(conn, theme);
              const isSelected =
                selection?.kind === 'connection' && selection.id === conn.id;
              const involvesFocus =
                !focusCharId ||
                conn.sourceId === focusCharId ||
                conn.targetId === focusCharId;
              const involvesPlot =
                !highlightedPlot ||
                (highlightedPlot.characterIds.includes(conn.sourceId) &&
                  highlightedPlot.characterIds.includes(conn.targetId));
              const dimmed = !(involvesFocus && involvesPlot) && !isSelected;

              return (
                <button
                  key={`label-${conn.id}`}
                  type="button"
                  data-board-item="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelection({ kind: 'connection', id: conn.id });
                  }}
                  style={{
                    left: mid.x,
                    top: mid.y,
                    opacity: dimmed ? 0.2 : 1,
                    transform: 'translate(-50%, -50%)',
                    borderColor: isSelected ? color : undefined,
                  }}
                  className={`pointer-events-auto absolute inline-flex max-w-[196px] items-center gap-1.5 truncate rounded-[2px] border px-2 py-0.5 text-[11px] font-medium transition-colors duration-150 ${
                    isSelected
                      ? 'z-30 bg-surface text-ink ring-1 ring-ink/35'
                      : 'z-10 border-line bg-surface/95 text-ink-control hover:border-line-input hover:text-ink'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-[1px]"
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate">{conn.label || 'Sin título'}</span>
                  {conn.directed && (
                    <ArrowRight
                      className="h-3 w-3 shrink-0 opacity-75"
                      style={{ color }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}

            {/* Board Notes */}
            {story.notes.map((note) => {
              const isSelected =
                selection?.kind === 'note' && selection.id === note.id;
              const toneClass =
                note.tone === 'sage'
                  ? 'border-accent-border bg-accent-soft text-accent-deep'
                  : note.tone === 'sand'
                    ? 'border-[#D8C08A] bg-[#F6EFE0] text-[#543B0B] dark:border-[#665127] dark:bg-[#241D11] dark:text-[#F5E2B5]'
                    : 'border-line bg-surface text-ink';

              return (
                <div
                  key={note.id}
                  data-board-item="true"
                  onPointerDown={(e) => {
                    if (e.button !== 0) return;
                    if (
                      (e.target as HTMLElement).closest(
                        '[data-move-handle="true"]'
                      )
                    ) {
                      return;
                    }
                    e.stopPropagation();
                    setSelection({ kind: 'note', id: note.id });
                    dragStateRef.current = {
                      kind: 'note',
                      id: note.id,
                      startX: e.clientX,
                      startY: e.clientY,
                      origX: note.x,
                      origY: note.y,
                    };
                    boardRef.current?.setPointerCapture(e.pointerId);
                  }}
                  style={{ left: note.x, top: note.y, width: 200 }}
                  className={`pointer-events-auto absolute z-10 cursor-move rounded-[2px] border p-3.5 pr-9 transition-colors ${toneClass} ${
                    isSelected ? 'ring-1 ring-accent' : ''
                  }`}
                >
                  <button
                    type="button"
                    data-move-handle="true"
                    title="Arrastra para mover sin editar"
                    aria-label="Mover nota sin editar"
                    onPointerDown={(e) => handleNoteMoveHandleDown(e, note)}
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 cursor-grab touch-none items-center justify-center rounded-[2px] border border-current/20 bg-black/5 opacity-75 transition-all hover:opacity-100 active:cursor-grabbing dark:bg-white/5"
                  >
                    <Move className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.06em] opacity-65">Nota</p>
                  <p className="text-xs leading-relaxed whitespace-pre-wrap">{note.text}</p>
                </div>
              );
            })}

            {/* Pinned Character Cards */}
            {story.characters.map((char) => {
              const isSelected =
                selection?.kind === 'character' && selection.id === char.id;
              const isConnectSource = connectFromId === char.id;
              const isDimmedByFocus =
                connectedCharIds !== null && !connectedCharIds.has(char.id);
              const isDimmedByPlot =
                highlightedPlot !== null &&
                !highlightedPlot.characterIds.includes(char.id);
              const dimmed =
                (isDimmedByFocus || isDimmedByPlot) &&
                !isSelected &&
                !isConnectSource;
              const connCount = connCountByChar.get(char.id) ?? 0;

              return (
                <article
                  key={char.id}
                  data-board-item="true"
                  data-character-id={char.id}
                  onPointerEnter={() => {
                    if (!dragStateRef.current) setHoveredCharId(char.id);
                  }}
                  onPointerLeave={() => setHoveredCharId(null)}
                  onPointerDown={(e) => handleCharPointerDown(e, char)}
                  style={{
                    left: char.x,
                    top: char.y,
                    width: CARD_WIDTH,
                    opacity: dimmed ? 0.28 : 1,
                    transition: 'opacity 160ms ease, border-color 160ms ease',
                  }}
                  className={`pointer-events-auto absolute z-20 min-h-[88px] rounded-[2px] border bg-surface p-3.5 ${
                    connectMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
                  } ${
                    isSelected || isConnectSource
                      ? 'border-accent ring-1 ring-accent'
                      : 'border-line hover:border-line-input'
                  }`}
                >
                  <button
                    type="button"
                    data-pin-handle="true"
                    title="Arrastra desde aquí para conectar con otro personaje"
                    aria-label={`Conectar hilo desde ${char.name}`}
                    onPointerDown={(e) => handlePinPointerDown(e, char)}
                    className="group/pin absolute -top-2.5 left-1/2 flex h-6 w-6 -translate-x-1/2 cursor-crosshair items-center justify-center rounded-[2px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
                  >
                    <span className="h-3 w-3 rounded-[1px] border-2 border-surface bg-accent transition-transform duration-150 group-hover/pin:scale-125" />
                  </button>

                  <button
                    type="button"
                    data-move-handle="true"
                    title="Arrastra para mover sin abrir cambios"
                    aria-label={`Mover tarjeta de ${char.name}`}
                    onPointerDown={(e) => handleCharMoveHandleDown(e, char)}
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 cursor-grab touch-none items-center justify-center rounded-[2px] border border-line-soft bg-recessed text-ink-muted opacity-80 transition-all hover:border-accent hover:text-accent hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent active:cursor-grabbing"
                  >
                    <Move className="h-3 w-3" aria-hidden="true" />
                  </button>

                  <div className="mt-1 flex items-center gap-3 pr-5">
                    <AvatarPlate
                      name={char.name}
                      image={char.image}
                      tone={char.avatarTone}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display truncate text-[15px] font-semibold leading-snug text-ink">
                        {char.name}
                      </h3>
                      <p className="truncate text-[11px] text-ink-muted">
                        {char.role}
                      </p>
                      <p className="font-mono mt-0.5 text-[11px] tabular-nums text-ink-placeholder">
                        {connCount} {connCount === 1 ? 'hilo' : 'hilos'}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Writing-First Slide-Over Inspector */}
        {selection && (
          <aside
            aria-label="Panel de detalles"
            className="studio-scroll absolute inset-y-0 right-0 z-30 w-full max-w-[400px] overflow-y-auto border-l border-line bg-surface p-5 sm:static"
          >
            {selectedChar && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <AvatarPlate
                      name={selectedChar.name}
                      image={selectedChar.image}
                      tone={selectedChar.avatarTone}
                      size="md"
                    />
                    <div className="min-w-0">
                      <h2 className="font-display truncate text-lg font-semibold text-ink">
                        {selectedChar.name}
                      </h2>
                      <p className="text-xs text-ink-muted">
                        {selectedChar.role} · {selectedChar.occupation}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelection(null)}
                    aria-label="Cerrar panel"
                    className="rounded-[2px] p-1.5 text-ink-muted transition-colors hover:bg-sub hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-3.5 border-t border-line-soft pt-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-ink">
                        Notas de escritura
                      </label>
                      <span className="font-mono text-[10px] tabular-nums text-ink-placeholder">
                        {countWords(selectedChar.notes)} pal.
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      value={selectedChar.notes}
                      onChange={(e) =>
                        onUpdateStory((prev) => ({
                          ...prev,
                          updatedAt: 'Ahora mismo',
                          characters: prev.characters.map((c) =>
                            c.id === selectedChar.id
                              ? { ...c, notes: e.target.value }
                              : c
                          ),
                        }))
                      }
                      placeholder="Escribe ideas, escenas clave o rasgos de este personaje…"
                      className="mt-1.5 w-full resize-y rounded-[2px] border border-line-input bg-recessed p-3 text-sm leading-relaxed text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-muted">
                      Lo que guarda
                    </label>
                    <textarea
                      rows={3}
                      value={selectedChar.truth}
                      onChange={(e) =>
                        onUpdateStory((prev) => ({
                          ...prev,
                          updatedAt: 'Ahora mismo',
                          characters: prev.characters.map((c) =>
                            c.id === selectedChar.id
                              ? { ...c, truth: e.target.value }
                              : c
                          ),
                        }))
                      }
                      placeholder="¿Qué pensamiento o secreto guarda este personaje?"
                      className="mt-1 w-full resize-y rounded-[2px] border border-line-input bg-recessed p-2.5 text-sm leading-relaxed text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-muted">
                      Qué busca
                    </label>
                    <textarea
                      rows={3}
                      value={selectedChar.desire}
                      onChange={(e) =>
                        onUpdateStory((prev) => ({
                          ...prev,
                          updatedAt: 'Ahora mismo',
                          characters: prev.characters.map((c) =>
                            c.id === selectedChar.id
                              ? { ...c, desire: e.target.value }
                              : c
                          ),
                        }))
                      }
                      placeholder="¿Qué desea conseguir en esta historia?"
                      className="mt-1 w-full resize-y rounded-[2px] border border-line-input bg-recessed p-2.5 text-sm leading-relaxed text-ink focus:border-accent focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenCharacterDossier(selectedChar.id)}
                    className="text-xs font-medium text-accent hover:underline"
                  >
                    Abrir ficha completa para escribir más →
                  </button>
                </div>

                <div className="border-t border-line-soft pt-4">
                  <p className="text-xs font-medium text-ink">
                    Conexiones
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {story.connections
                      .filter(
                        (cn) =>
                          cn.sourceId === selectedChar.id ||
                          cn.targetId === selectedChar.id
                      )
                      .map((cn) => {
                        const otherId =
                          cn.sourceId === selectedChar.id
                            ? cn.targetId
                            : cn.sourceId;
                        const other = story.characters.find((c) => c.id === otherId);
                        if (!other) return null;
                        const arrowSymbol = !cn.directed
                          ? '↔'
                          : cn.sourceId === selectedChar.id
                            ? '→'
                            : '←';
                        return (
                          <button
                            key={cn.id}
                            type="button"
                            onClick={() =>
                              setSelection({ kind: 'connection', id: cn.id })
                            }
                            className="flex w-full items-center justify-between rounded-[2px] border border-line-soft px-3 py-2 text-left text-xs transition-colors hover:border-accent"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="h-2.5 w-2.5 shrink-0 rounded-[1px]"
                                style={{ backgroundColor: getThreadColor(cn, theme) }}
                              />
                              <div className="min-w-0">
                                <p className="truncate font-medium text-ink">
                                  {arrowSymbol} {other.name}
                                </p>
                                <p className="truncate text-[11px] text-ink-muted">
                                  {cn.label}
                                  {cn.tag ? ` · ${cn.tag}` : ''}
                                </p>
                              </div>
                            </div>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-placeholder" />
                          </button>
                        );
                      })}
                    {story.connections.filter(
                      (cn) =>
                        cn.sourceId === selectedChar.id ||
                        cn.targetId === selectedChar.id
                    ).length === 0 && (
                      <p className="text-xs text-ink-placeholder">Sin hilos todavía.</p>
                    )}
                  </div>
                </div>

                {/* Freeform Quick-Connect */}
                {story.characters.length > 1 && (
                  <div className="border-t border-line-soft pt-4">
                    <p className="text-xs font-medium text-ink">
                      Crear nuevo hilo
                    </p>
                    <div className="mt-2.5 space-y-2.5">
                      <select
                        value={quickConnTarget}
                        onChange={(e) => setQuickConnTarget(e.target.value)}
                        className="w-full rounded-[2px] border border-line-input bg-recessed px-2.5 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                      >
                        <option value="">Conectar con…</option>
                        {story.characters
                          .filter((c) => c.id !== selectedChar.id)
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                      </select>

                      <input
                        type="text"
                        value={quickConnLabel}
                        onChange={(e) => setQuickConnLabel(e.target.value)}
                        placeholder="Título del hilo (ej. Promesa de infancia)"
                        className="w-full rounded-[2px] border border-line-input bg-recessed px-2.5 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                      />

                      <input
                        type="text"
                        list="hilo-tag-suggestions"
                        value={quickConnTag}
                        onChange={(e) => setQuickConnTag(e.target.value)}
                        placeholder="Grupo opcional (ej. Vecinos)"
                        className="w-full rounded-[2px] border border-line-input bg-recessed px-2.5 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                      />

                      <div className="flex flex-wrap items-center gap-1.5">
                        {THREAD_COLOR_PRESETS.slice(0, 7).map((preset) => (
                          <button
                            key={preset.hex}
                            type="button"
                            title={preset.name}
                            aria-label={preset.name}
                            onClick={() => setQuickConnColor(preset.hex)}
                            style={{ backgroundColor: preset.hex }}
                            className={`h-5 w-5 rounded-[2px] transition-transform ${
                              quickConnColor.toLowerCase() === preset.hex.toLowerCase()
                                ? 'scale-110 ring-1 ring-ink ring-offset-1 ring-offset-surface'
                                : 'opacity-80 hover:opacity-100'
                            }`}
                          />
                        ))}
                        <label
                          title="Elegir cualquier color"
                          className="relative flex h-5 w-5 cursor-pointer items-center justify-center overflow-hidden rounded-[2px] border border-line-input"
                          style={{ backgroundColor: quickConnColor }}
                        >
                          <input
                            type="color"
                            value={quickConnColor}
                            onChange={(e) => setQuickConnColor(e.target.value)}
                            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                            aria-label="Color personalizado"
                          />
                        </label>
                      </div>

                      <button
                        type="button"
                        disabled={!quickConnTarget}
                        onClick={() => {
                          if (!quickConnTarget) return;
                          createConnection(selectedChar.id, quickConnTarget, {
                            label: quickConnLabel || 'Nuevo hilo',
                            color: quickConnColor,
                            tag: quickConnTag,
                          });
                          setQuickConnTarget('');
                          setQuickConnLabel('');
                        }}
                        className="w-full rounded-[2px] bg-accent px-3 py-2 text-xs font-medium text-accent-on transition-colors hover:bg-accent-hover disabled:opacity-40"
                      >
                        Unir con hilo
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex justify-end border-t border-line-soft pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStory((prev) => ({
                        ...prev,
                        updatedAt: 'Ahora mismo',
                        characters: prev.characters.filter(
                          (c) => c.id !== selectedChar.id
                        ),
                        connections: prev.connections.filter(
                          (cn) =>
                            cn.sourceId !== selectedChar.id &&
                            cn.targetId !== selectedChar.id
                        ),
                      }));
                      setSelection(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-ink-placeholder transition-colors hover:text-[#E0705A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Quitar personaje
                  </button>
                </div>
              </div>
            )}

            {selectedConn && (() => {
              const src = story.characters.find((c) => c.id === selectedConn.sourceId);
              const tgt = story.characters.find((c) => c.id === selectedConn.targetId);
              const currentColor = getThreadColor(selectedConn, theme);
              const currentLineStyle: ThreadLineStyle =
                selectedConn.lineStyle ??
                (RELATION_META[selectedConn.type]?.dash ? 'dashed' : 'solid');
              const previewStroke = getThreadStrokeWidth(selectedConn.intensity);
              const previewDash = getThreadDash({
                ...selectedConn,
                lineStyle: currentLineStyle,
              });
              const previewArrow = getArrowMetrics(previewStroke);

              const updateConn = (patch: Partial<Connection>) =>
                onUpdateStory((prev) => ({
                  ...prev,
                  updatedAt: 'Ahora mismo',
                  connections: prev.connections.map((cn) =>
                    cn.id === selectedConn.id ? { ...cn, ...patch } : cn
                  ),
                }));

              return (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                        Vínculo
                      </p>
                      <h2 className="font-display mt-0.5 text-lg font-semibold leading-snug text-ink">
                        {src?.name}{' '}
                        <span className="font-normal text-accent">
                          {selectedConn.directed ? '→' : '↔'}
                        </span>{' '}
                        {tgt?.name}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelection(null)}
                      aria-label="Cerrar panel"
                      className="rounded-[2px] p-1.5 text-ink-muted transition-colors hover:bg-sub hover:text-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Writing-first fields */}
                  <div className="space-y-3.5 border-t border-line-soft pt-4">
                    <div>
                      <label className="block text-xs font-medium text-ink">
                        Título del vínculo
                      </label>
                      <input
                        ref={connLabelInputRef}
                        type="text"
                        value={selectedConn.label}
                        onChange={(e) => updateConn({ label: e.target.value })}
                        placeholder="Escribe el título del vínculo…"
                        className="mt-1 w-full rounded-[2px] border border-line-input bg-recessed px-3 py-2 text-sm font-medium text-ink focus:border-accent focus:outline-none"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-ink">
                          Notas y desarrollo del vínculo
                        </label>
                        <span className="font-mono text-[10px] tabular-nums text-ink-placeholder">
                          {countWords(selectedConn.detail)} pal.
                        </span>
                      </div>
                      <textarea
                        rows={7}
                        value={selectedConn.detail}
                        onChange={(e) => updateConn({ detail: e.target.value })}
                        placeholder="Cuenta cómo se conocieron, qué secreto comparten, cómo evoluciona su relación o qué escenas los definen…"
                        className="mt-1.5 w-full resize-y rounded-[2px] border border-line-input bg-recessed p-3 text-sm leading-relaxed text-ink focus:border-accent focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Visual Appearance Controls + Live Preview */}
                  <div className="space-y-3.5 border-t border-line-soft pt-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                        Apariencia del hilo
                      </p>
                      <span className="font-mono text-[10px] uppercase text-ink-placeholder">
                        {currentColor}
                      </span>
                    </div>

                    {/* Live Line Preview */}
                    <div className="flex h-9 items-center justify-center rounded-[2px] border border-line-soft bg-recessed px-4">
                      <svg
                        viewBox="0 0 220 28"
                        className="h-7 w-full overflow-visible"
                        aria-hidden="true"
                      >
                        <line
                          x1="8"
                          y1="14"
                          x2={selectedConn.directed ? 212 - previewArrow.length * 0.72 : 212}
                          y2="14"
                          stroke={currentColor}
                          strokeWidth={previewStroke}
                          strokeDasharray={previewDash}
                          strokeLinecap={previewDash ? 'butt' : 'round'}
                        />
                        {selectedConn.directed && (
                          <path
                            d={`M 212 14 L ${212 - previewArrow.length} ${
                              14 - previewArrow.halfWidth
                            } L ${212 - previewArrow.length * 0.78} 14 L ${
                              212 - previewArrow.length
                            } ${14 + previewArrow.halfWidth} Z`}
                            fill={currentColor}
                          />
                        )}
                      </svg>
                    </div>

                    {/* Sentido del vínculo */}
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-ink-muted">
                          Sentido del vínculo
                        </label>
                        {selectedConn.directed && (
                          <button
                            type="button"
                            onClick={() =>
                              updateConn({
                                sourceId: selectedConn.targetId,
                                targetId: selectedConn.sourceId,
                              })
                            }
                            className="text-[11px] font-medium text-accent hover:underline"
                          >
                            Invertir dirección
                          </button>
                        )}
                      </div>
                      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          aria-pressed={!selectedConn.directed}
                          onClick={() => updateConn({ directed: false })}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-[2px] border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            !selectedConn.directed
                              ? 'border-accent bg-accent-soft text-accent-deep'
                              : 'border-line-input bg-surface text-ink-muted hover:text-ink'
                          }`}
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                          Mutuo
                        </button>
                        <button
                          type="button"
                          aria-pressed={selectedConn.directed}
                          onClick={() => updateConn({ directed: true })}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-[2px] border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            selectedConn.directed
                              ? 'border-accent bg-accent-soft text-accent-deep'
                              : 'border-line-input bg-surface text-ink-muted hover:text-ink'
                          }`}
                        >
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          Una dirección
                        </button>
                      </div>
                    </div>

                    {/* Grosor de la línea */}
                    <div>
                      <label className="block text-xs font-medium text-ink-muted">
                        Grosor de la línea
                      </label>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: 'Sutil', label: 'Sutil' },
                            { id: 'Fuerte', label: 'Normal' },
                            { id: 'Central', label: 'Marcado' },
                          ] as const
                        ).map((opt) => {
                          const active = selectedConn.intensity === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => updateConn({ intensity: opt.id })}
                              className={`rounded-[2px] border px-2 py-1.5 text-xs font-medium transition-colors ${
                                active
                                  ? 'border-accent bg-accent-soft text-accent-deep'
                                  : 'border-line-input bg-surface text-ink-muted hover:text-ink'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Estilo de línea */}
                    <div>
                      <label className="block text-xs font-medium text-ink-muted">
                        Estilo de línea
                      </label>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: 'solid', label: 'Continua' },
                            { id: 'dashed', label: 'Guiones' },
                            { id: 'dotted', label: 'Puntos' },
                          ] as const
                        ).map((opt) => {
                          const active = currentLineStyle === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => updateConn({ lineStyle: opt.id })}
                              className={`rounded-[2px] border px-2 py-1.5 text-xs font-medium transition-colors ${
                                active
                                  ? 'border-accent bg-accent-soft text-accent-deep'
                                  : 'border-line-input bg-surface text-ink-muted hover:text-ink'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Custom Color Swatches + Native Color Picker */}
                    <div>
                      <label className="block text-xs font-medium text-ink-muted">
                        Color del hilo
                      </label>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {THREAD_COLOR_PRESETS.map((preset) => {
                          const active =
                            currentColor.toLowerCase() === preset.hex.toLowerCase();
                          return (
                            <button
                              key={preset.hex}
                              type="button"
                              title={preset.name}
                              aria-label={`Color ${preset.name}`}
                              onClick={() => updateConn({ color: preset.hex })}
                              style={{ backgroundColor: preset.hex }}
                              className={`h-6 w-6 rounded-[2px] transition-transform ${
                                active
                                  ? 'scale-110 ring-1 ring-ink ring-offset-2 ring-offset-surface'
                                  : 'opacity-85 hover:scale-105 hover:opacity-100'
                              }`}
                            />
                          );
                        })}

                        <label
                          title="Elegir otro color libre"
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-line-input bg-recessed px-2.5 py-1 text-[11px] font-medium text-ink-control transition-colors hover:border-accent"
                        >
                          <span
                            className="h-3 w-3 rounded-[1px] border border-white/15"
                            style={{ backgroundColor: currentColor }}
                          />
                          Otro
                          <input
                            type="color"
                            value={currentColor}
                            onChange={(e) => updateConn({ color: e.target.value })}
                            className="sr-only"
                            aria-label="Selector de color libre"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Freeform Group/Tag */}
                    <div>
                      <label className="block text-xs font-medium text-ink-muted">
                        Grupo o categoría <span className="font-normal">(opcional, para filtrar)</span>
                      </label>
                      <input
                        type="text"
                        list="hilo-tag-suggestions"
                        value={selectedConn.tag ?? ''}
                        onChange={(e) => updateConn({ tag: e.target.value })}
                        placeholder="Ej. Familia, Trabajo, Infancia…"
                        className="mt-1 w-full rounded-[2px] border border-line-input bg-recessed px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-line-soft pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStory((prev) => ({
                          ...prev,
                          updatedAt: 'Ahora mismo',
                          connections: prev.connections.filter(
                            (cn) => cn.id !== selectedConn.id
                          ),
                        }));
                        setSelection(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-[#E0705A] hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Quitar hilo
                    </button>
                  </div>
                </div>
              );
            })()}

            {selectedNote && (
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-ink">
                      Nota
                    </h2>
                    <p className="font-mono text-[10px] tabular-nums text-ink-placeholder">
                      {countWords(selectedNote.text)} palabras
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelection(null)}
                    aria-label="Cerrar panel"
                    className="rounded-[2px] p-1.5 text-ink-muted transition-colors hover:bg-sub hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <textarea
                  ref={noteTextAreaRef}
                  rows={9}
                  value={selectedNote.text}
                  onChange={(e) =>
                    onUpdateStory((prev) => ({
                      ...prev,
                      updatedAt: 'Ahora mismo',
                      notes: prev.notes.map((n) =>
                        n.id === selectedNote.id
                          ? { ...n, text: e.target.value }
                          : n
                      ),
                    }))
                  }
                  placeholder="Escribe tu idea, apunte de escena o recordatorio…"
                  className="w-full resize-y rounded-[2px] border border-line-input bg-recessed p-3 text-sm leading-relaxed text-ink focus:border-accent focus:outline-none"
                />

                <div>
                  <p className="text-xs font-medium text-ink-muted">
                    Color de nota
                  </p>
                  <div className="mt-2 flex gap-2">
                    {(
                      [
                        { id: 'paper', label: 'Papel' },
                        { id: 'sage', label: 'Acento' },
                        { id: 'sand', label: 'Oro' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          onUpdateStory((prev) => ({
                            ...prev,
                            notes: prev.notes.map((n) =>
                              n.id === selectedNote.id
                                ? { ...n, tone: t.id }
                                : n
                            ),
                          }))
                        }
                        className={`rounded-[2px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                          selectedNote.tone === t.id
                            ? 'border-accent bg-accent-soft text-accent-deep'
                            : 'border-line-input bg-surface text-ink-muted hover:text-ink'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-line-soft pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStory((prev) => ({
                        ...prev,
                        updatedAt: 'Ahora mismo',
                        notes: prev.notes.filter((n) => n.id !== selectedNote.id),
                      }));
                      setSelection(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#E0705A] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Eliminar nota
                  </button>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Add Character Modal */}
      {newCharOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setNewCharOpen(false)}
        >
          <form
            onSubmit={handleQuickAddCharacter}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-none border border-line bg-surface p-6 sm:rounded-[2px]"
          >
            <div className="flex items-start justify-between">
              <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
                Añadir personaje
              </h2>
              <button
                type="button"
                onClick={() => setNewCharOpen(false)}
                className="rounded-[2px] p-1.5 text-ink-muted transition-colors hover:bg-sub hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-ink">
                  Nombre
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newCharName}
                  onChange={(e) => setNewCharName(e.target.value)}
                  placeholder="Ej. Lucía Navarro"
                  className="mt-1 w-full rounded-[2px] border border-line-input bg-recessed px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-ink">
                    Papel
                  </label>
                  <select
                    value={newCharRole}
                    onChange={(e) =>
                      setNewCharRole(e.target.value as Character['role'])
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
                  <label className="block text-xs font-medium text-ink">
                    Oficio
                  </label>
                  <input
                    type="text"
                    value={newCharOcc}
                    onChange={(e) => setNewCharOcc(e.target.value)}
                    placeholder="Ej. Botánica"
                    className="mt-1 w-full rounded-[2px] border border-line-input bg-recessed px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewCharOpen(false)}
                className="rounded-[2px] border border-line-input px-4 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-sub hover:text-ink"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-[2px] bg-accent px-4 py-2 text-sm font-medium text-accent-on transition-colors hover:bg-accent-hover"
              >
                Añadir al tablero
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
