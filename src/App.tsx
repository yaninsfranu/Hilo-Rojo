/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award } from 'lucide-react';
import {
  AchievementsView,
  computeAchievements,
} from './components/AchievementsSection';
import { AppearanceSheet } from './components/AppearanceSheet';
import { ChaptersView } from './components/ChaptersView';
import { CharactersView } from './components/CharactersView';
import { HomeView } from './components/HomeView';
import { NewStoryModal, pickCoverTone } from './components/NewStoryModal';
import { PlotsView } from './components/PlotsView';
import { OfflineIndicator } from './components/PWAInstallButton';
import { SideMenuDrawer } from './components/SideMenuDrawer';
import { ThreadWebView } from './components/ThreadWebView';
import { TopBar } from './components/TopBar';
import { WorkspaceBar } from './components/WorkspaceBar';
import {
  AccentPaletteId,
  AppView,
  Story,
  StoryPrompt,
  StoryStatus,
  ThemeMode,
  WritingProgress,
} from './types/story';
import {
  createId,
  exportStoryAsMarkdown,
  getTodayKey,
  loadAccent,
  loadActiveStoryId,
  loadProgress,
  loadStories,
  loadTheme,
  saveAccent,
  saveActiveStoryId,
  saveProgress,
  saveStories,
  saveTheme,
} from './utils/storage';

export default function App() {
  const [stories, setStories] = useState<Story[]>(() => loadStories());
  const [activeStoryId, setActiveStoryId] = useState<string>(() =>
    loadActiveStoryId(loadStories())
  );
  const [progress, setProgress] = useState<WritingProgress>(() => loadProgress());
  const [currentView, setCurrentView] = useState<AppView>('inicio');
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [accent, setAccent] = useState<AccentPaletteId>(() => loadAccent());

  const [menuOpen, setMenuOpen] = useState(false);
  const [newStoryModalOpen, setNewStoryModalOpen] = useState(false);
  const [editingStoryModal, setEditingStoryModal] = useState<Story | null>(null);
  const [initialPrompt, setInitialPrompt] = useState<StoryPrompt | null>(null);
  const [appearanceOpen, setAppearanceOpen] = useState(false);

  const [focusCharacterId, setFocusCharacterId] = useState<string | null>(null);
  const [highlightedPlotId, setHighlightedPlotId] = useState<string | null>(null);
  const [unlockedToast, setUnlockedToast] = useState<string | null>(null);

  const achievementSummary = useMemo(
    () => computeAchievements(stories, progress),
    [stories, progress]
  );

  // Track newly unlocked achievements gently (skip initial mount)
  const prevUnlockedIdsRef = useRef<Set<string> | null>(null);
  useEffect(() => {
    const currentUnlocked = new Set(
      achievementSummary.items.filter((a) => a.unlocked).map((a) => a.id)
    );
    if (prevUnlockedIdsRef.current === null) {
      prevUnlockedIdsRef.current = currentUnlocked;
      return;
    }
    const newlyUnlocked = achievementSummary.items.find(
      (a) => a.unlocked && !prevUnlockedIdsRef.current!.has(a.id)
    );
    prevUnlockedIdsRef.current = currentUnlocked;
    if (newlyUnlocked) {
      setUnlockedToast(newlyUnlocked.title);
      const timer = window.setTimeout(() => setUnlockedToast(null), 4200);
      return () => window.clearTimeout(timer);
    }
  }, [achievementSummary]);

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveAccent(accent, theme);
  }, [accent, theme]);

  useEffect(() => {
    saveStories(stories);
  }, [stories]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    if (activeStoryId) saveActiveStoryId(activeStoryId);
  }, [activeStoryId]);

  const activeStory =
    stories.find((s) => s.id === activeStoryId) ?? stories[0] ?? undefined;

  const updateActiveStory = useCallback(
    (updater: (prev: Story) => Story) => {
      if (!activeStory) return;
      const targetId = activeStory.id;
      setStories((prevList) =>
        prevList.map((s) =>
          s.id === targetId
            ? { ...updater(s), updatedTimestamp: Date.now() }
            : s
        )
      );
    },
    [activeStory]
  );

  const handleLogWords = useCallback((amount: number) => {
    if (amount <= 0) return;
    const today = getTodayKey();
    setProgress((prev) => ({
      ...prev,
      dailyWords: {
        ...prev.dailyWords,
        [today]: (prev.dailyWords[today] ?? 0) + amount,
      },
    }));
  }, []);

  const handleChangeDailyGoal = useCallback((goal: number) => {
    setProgress((prev) => ({ ...prev, dailyGoal: goal }));
  }, []);

  const handleNavigate = (view: AppView) => {
    if (view !== 'inicio' && view !== 'logros' && !activeStory) {
      setInitialPrompt(null);
      setEditingStoryModal(null);
      setNewStoryModalOpen(true);
      return;
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStory = (storyId: string, view: AppView = 'telarana') => {
    setActiveStoryId(storyId);
    setHighlightedPlotId(null);
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveStory = (payload: {
    title: string;
    subtitle: string;
    genre: string;
    status: StoryStatus;
    setting: string;
    logline: string;
  }) => {
    if (editingStoryModal) {
      setStories((prev) =>
        prev.map((s) =>
          s.id === editingStoryModal.id
            ? {
                ...s,
                ...payload,
                updatedAt: 'Ahora mismo',
                updatedTimestamp: Date.now(),
              }
            : s
        )
      );
      setEditingStoryModal(null);
      setNewStoryModalOpen(false);
      return;
    }

    const newStory: Story = {
      id: createId('story'),
      ...payload,
      coverTone: pickCoverTone(payload.title),
      updatedAt: 'Creada ahora',
      updatedTimestamp: Date.now(),
      characters: [],
      connections: [],
      chapters: [],
      plots: payload.logline
        ? [
            {
              id: createId('plot'),
              title: 'Trama principal',
              category: 'Trama principal',
              question: payload.logline,
              summary: '',
              status: 'Activa',
              characterIds: [],
              beats: [
                {
                  id: createId('beat'),
                  stage: 'Inicio',
                  title: 'Punto de partida',
                  summary: payload.logline,
                  tension: 3,
                  characterIds: [],
                  completed: false,
                },
              ],
            },
          ]
        : [],
      notes: [],
    };

    setStories((prev) => [newStory, ...prev]);
    setActiveStoryId(newStory.id);
    setHighlightedPlotId(null);
    setInitialPrompt(null);
    setNewStoryModalOpen(false);
    setCurrentView('telarana');
  };

  const handleDeleteStory = (storyId: string) => {
    setStories((prev) => {
      const next = prev.filter((s) => s.id !== storyId);
      if (activeStoryId === storyId) {
        setActiveStoryId(next[0]?.id ?? '');
      }
      if (next.length === 0) {
        setCurrentView('inicio');
      }
      return next;
    });
  };

  const handleImportJson = (story: Story) => {
    setStories((prev) => [story, ...prev]);
    setActiveStoryId(story.id);
    setCurrentView('telarana');
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink transition-colors duration-200">
      <TopBar
        currentView={currentView}
        onOpenMenu={() => setMenuOpen(true)}
        onNavigate={handleNavigate}
        onOpenNewStory={() => {
          setEditingStoryModal(null);
          setInitialPrompt(null);
          setNewStoryModalOpen(true);
        }}
      />

      <WorkspaceBar
        currentView={currentView}
        stories={stories}
        activeStory={activeStory}
        theme={theme}
        accent={accent}
        onSelectStory={(id) => {
          setActiveStoryId(id);
          setHighlightedPlotId(null);
        }}
        onToggleTheme={setTheme}
        onOpenAppearance={() => setAppearanceOpen(true)}
        onEditStory={() => {
          if (!activeStory) return;
          setInitialPrompt(null);
          setEditingStoryModal(activeStory);
          setNewStoryModalOpen(true);
        }}
        onExportMarkdown={() => {
          if (activeStory) exportStoryAsMarkdown(activeStory);
        }}
      />

      <div className="flex-1">
        {currentView === 'inicio' && (
          <HomeView
            stories={stories}
            activeStoryId={activeStoryId}
            unlockedAchievements={achievementSummary.unlockedCount}
            totalAchievements={achievementSummary.items.length}
            onOpenStory={handleOpenStory}
            onCreateNew={() => {
              setEditingStoryModal(null);
              setInitialPrompt(null);
              setNewStoryModalOpen(true);
            }}
            onStartFromPrompt={(prompt) => {
              setEditingStoryModal(null);
              setInitialPrompt(prompt);
              setNewStoryModalOpen(true);
            }}
            onDeleteStory={handleDeleteStory}
            onImportJson={handleImportJson}
            onOpenAppearance={() => setAppearanceOpen(true)}
            onOpenAchievements={() => handleNavigate('logros')}
          />
        )}

        {currentView === 'telarana' && activeStory && (
          <ThreadWebView
            story={activeStory}
            theme={theme}
            accent={accent}
            highlightedPlotId={highlightedPlotId}
            onHighlightPlotChange={setHighlightedPlotId}
            onUpdateStory={updateActiveStory}
            onOpenCharacterDossier={(charId) => {
              setFocusCharacterId(charId);
              setCurrentView('personajes');
            }}
          />
        )}

        {currentView === 'personajes' && activeStory && (
          <CharactersView
            story={activeStory}
            initialCharacterId={focusCharacterId}
            onClearInitialCharacter={() => setFocusCharacterId(null)}
            onUpdateStory={updateActiveStory}
            onJumpToWeb={() => setCurrentView('telarana')}
          />
        )}

        {currentView === 'tramas' && activeStory && (
          <PlotsView
            story={activeStory}
            theme={theme}
            accent={accent}
            onUpdateStory={updateActiveStory}
            onInspectPlotInWeb={(plotId) => {
              setHighlightedPlotId(plotId);
              setCurrentView('telarana');
            }}
          />
        )}

        {currentView === 'capitulos' && activeStory && (
          <ChaptersView
            story={activeStory}
            onUpdateStory={updateActiveStory}
            onWordsDelta={handleLogWords}
          />
        )}

        {currentView === 'logros' && (
          <AchievementsView
            stories={stories}
            progress={progress}
            onLogWords={handleLogWords}
            onChangeDailyGoal={handleChangeDailyGoal}
          />
        )}
      </div>

      {currentView !== 'telarana' && (
        <footer className="border-t border-line-soft py-5">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 text-[11px] text-ink-muted sm:px-8 sm:text-xs">
            <p className="font-display text-sm font-semibold tracking-tight text-ink">
              Hilo Rojo
            </p>
            <p>Guardado automáticamente en este dispositivo.</p>
          </div>
        </footer>
      )}

      <SideMenuDrawer
        open={menuOpen}
        currentView={currentView}
        activeStory={activeStory}
        theme={theme}
        accent={accent}
        unlockedAchievements={achievementSummary.unlockedCount}
        totalAchievements={achievementSummary.items.length}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleNavigate}
        onToggleTheme={setTheme}
        onOpenAppearance={() => setAppearanceOpen(true)}
      />

      <OfflineIndicator />

      {/* Subtle editorial achievement toast */}
      {unlockedToast && (
        <button
          type="button"
          role="status"
          onClick={() => {
            setUnlockedToast(null);
            handleNavigate('logros');
          }}
          className="fixed bottom-4 left-4 right-4 z-50 flex items-center gap-3 rounded-[2px] border border-accent-border bg-surface px-4 py-3 text-left text-sm sm:bottom-5 sm:left-auto sm:right-5 sm:min-w-[272px]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] bg-accent text-accent-on">
            <Award className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] text-ink-muted">Logro completado · Ver</p>
            <p className="font-display font-semibold text-ink">
              {unlockedToast}
            </p>
          </div>
        </button>
      )}

      <AppearanceSheet
        open={appearanceOpen}
        theme={theme}
        accent={accent}
        onChangeTheme={setTheme}
        onChangeAccent={setAccent}
        onClose={() => setAppearanceOpen(false)}
      />

      <NewStoryModal
        open={newStoryModalOpen}
        editingStory={editingStoryModal}
        initialPrompt={initialPrompt}
        onClose={() => {
          setNewStoryModalOpen(false);
          setEditingStoryModal(null);
          setInitialPrompt(null);
        }}
        onSave={handleSaveStory}
      />
    </div>
  );
}
