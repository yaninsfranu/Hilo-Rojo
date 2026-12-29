import { SEED_STORIES } from '../data/seedStories';
import {
  ACCENT_PALETTES,
  AccentPaletteId,
  RELATION_META,
  Story,
  ThemeMode,
  WritingProgress,
} from '../types/story';

const STORIES_KEY = 'hilo-rojo-stories-v2';
const ACTIVE_STORY_KEY = 'hilo-rojo-active-story-v2';
const THEME_KEY = 'hilo-rojo-theme-v2';
const ACCENT_KEY = 'hilo-rojo-accent-v2';
const PROGRESS_KEY = 'hilo-rojo-progress-v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function loadProgress(): WritingProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { dailyWords: {}, dailyGoal: 100 };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.dailyWords === 'object' && parsed.dailyWords !== null) {
      return {
        dailyWords: parsed.dailyWords,
        dailyGoal: typeof parsed.dailyGoal === 'number' && parsed.dailyGoal > 0 ? parsed.dailyGoal : 100,
      };
    }
  } catch {
    // ignore
  }
  return { dailyWords: {}, dailyGoal: 100 };
}

export function saveProgress(progress: WritingProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export function loadStories(): Story[] {
  try {
    const raw = localStorage.getItem(STORIES_KEY);
    if (!raw) return SEED_STORIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return SEED_STORIES;
  } catch {
    return SEED_STORIES;
  }
}

export function saveStories(stories: Story[]): void {
  try {
    localStorage.setItem(STORIES_KEY, JSON.stringify(stories));
  } catch {
    // Ignore quota issues silently
  }
}

export function loadActiveStoryId(stories: Story[]): string {
  try {
    const saved = localStorage.getItem(ACTIVE_STORY_KEY);
    if (saved && stories.some((s) => s.id === saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return stories[0]?.id ?? '';
}

export function saveActiveStoryId(storyId: string): void {
  try {
    localStorage.setItem(ACTIVE_STORY_KEY, storyId);
  } catch {
    // ignore
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

export function saveTheme(mode: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    // ignore
  }
  if (mode === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  syncMetaThemeColor(loadAccent(), mode);
}

export function loadAccent(): AccentPaletteId {
  try {
    const saved = localStorage.getItem(ACCENT_KEY);
    if (ACCENT_PALETTES.some((p) => p.id === saved)) {
      return saved as AccentPaletteId;
    }
  } catch {
    // ignore
  }
  return 'cobalto';
}

export function saveAccent(accent: AccentPaletteId, mode?: ThemeMode): void {
  try {
    localStorage.setItem(ACCENT_KEY, accent);
  } catch {
    // ignore
  }
  document.documentElement.setAttribute('data-accent', accent);
  const resolvedMode =
    mode ?? (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  syncMetaThemeColor(accent, resolvedMode);
}

function syncMetaThemeColor(accent: AccentPaletteId, mode: ThemeMode): void {
  const palette = ACCENT_PALETTES.find((p) => p.id === accent) ?? ACCENT_PALETTES[0];
  const color = mode === 'dark' ? palette.bgPreviewDark : palette.swatchLight;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', color);
  }
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function exportStoryAsMarkdown(story: Story): void {
  const lines: string[] = [];
  lines.push(`# ${story.title}`);
  if (story.subtitle) lines.push(`*${story.subtitle}*`);
  lines.push('');
  lines.push(`- **Género:** ${story.genre}`);
  lines.push(`- **Estado:** ${story.status}`);
  if (story.setting) lines.push(`- **Ambientación:** ${story.setting}`);
  lines.push('');
  lines.push('## Premisa');
  lines.push(story.logline || 'Sin premisa definida.');
  lines.push('');
  lines.push(`## Personajes (${story.characters.length})`);
  story.characters.forEach((c) => {
    lines.push(`### ${c.name}${c.alias ? ` — "${c.alias}"` : ''}`);
    lines.push(`${c.role} · ${c.occupation}${c.age ? ` · ${c.age} años` : ''}`);
    lines.push('');
    if (c.facade) lines.push(`- **Lo que muestra:** ${c.facade}`);
    if (c.truth) lines.push(`- **Lo que guarda:** ${c.truth}`);
    if (c.desire) lines.push(`- **Qué busca:** ${c.desire}`);
    if (c.flaw) lines.push(`- **Qué le cuesta:** ${c.flaw}`);
    if (c.notes) lines.push(`- **Notas:** ${c.notes}`);
    lines.push('');
  });

  lines.push(`## Telaraña de conexiones (${story.connections.length})`);
  story.connections.forEach((conn) => {
    const src = story.characters.find((c) => c.id === conn.sourceId)?.name ?? 'Desconocido';
    const tgt = story.characters.find((c) => c.id === conn.targetId)?.name ?? 'Desconocido';
    const rel = conn.tag?.trim() || RELATION_META[conn.type].label;
    const arrow = conn.directed ? '→' : '↔';
    lines.push(`- **${src} ${arrow} ${tgt}** (${rel} · ${conn.intensity}): *${conn.label}*`);
    if (conn.detail) lines.push(`  ${conn.detail}`);
  });
  lines.push('');

  lines.push(`## Tramas principales (${story.plots.length})`);
  story.plots.forEach((plot) => {
    lines.push(`### ${plot.title}`);
    lines.push(`${plot.category} · ${plot.status}`);
    if (plot.question) lines.push(`**Pregunta principal:** ${plot.question}`);
    if (plot.summary) lines.push(plot.summary);
    lines.push('');
    plot.beats.forEach((beat, idx) => {
      const done = beat.completed ? '[x]' : '[ ]';
      lines.push(
        `${idx + 1}. ${done} **${beat.stage}: ${beat.title}** (Intensidad ${beat.tension}/10)`
      );
      if (beat.summary) lines.push(`   ${beat.summary}`);
      if (beat.clue) lines.push(`   *Detalle:* ${beat.clue}`);
    });
    lines.push('');
  });

  const chapters = story.chapters ?? [];
  if (chapters.length > 0) {
    lines.push(`## Capítulos (${chapters.length})`);
    chapters.forEach((ch, idx) => {
      lines.push(`### Capítulo ${idx + 1}: ${ch.title} (${ch.status})`);
      if (ch.summary) lines.push(`*${ch.summary}*`);
      const chChars = story.characters
        .filter((c) => ch.characterIds.includes(c.id))
        .map((c) => c.name);
      const chPlots = story.plots
        .filter((p) => ch.plotIds.includes(p.id))
        .map((p) => p.title);
      if (chChars.length > 0) lines.push(`- **Personajes:** ${chChars.join(', ')}`);
      if (chPlots.length > 0) lines.push(`- **Tramas:** ${chPlots.join(', ')}`);
      if (ch.content) {
        lines.push('');
        lines.push(ch.content);
      }
      lines.push('');
    });
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${story.title.toLowerCase().replace(/[^a-z0-9áéíóúñ]+/gi, '-')}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
