/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award } from 'lucide-react';
import {
  AchievementsModal,
  computeAchievements,
} from './components/AchievementsSection';
import { ChaptersView } from './components/ChaptersView';
import { CharactersView } from './components/CharactersView';
import { HomeView } from './components/HomeView';
import { NewStoryModal, pickCoverTone } from './components/NewStoryModal';
import { PlotsView } from './components/PlotsView';
import { ThreadWebView } from './components/ThreadWebView';
import { TopBar } from './components/TopBar';
import { WorkspaceBar } from './components/WorkspaceBar';
import {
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
  loadActiveStoryId,
  loadProgress,
  loadStories,
  loadTheme,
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

  const [newStoryModalOpen, setNewStoryModalOpen] = useState(false);
  const [editingStoryModal, setEditingStoryModal] = useState<Story | null>(null);
  const [initialPrompt, setInitialPrompt] = useState<StoryPrompt | null>(null);
  const [achievementsModalOpen, setAchievementsModalOpen] = useState(false);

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
    if (view !== 'inicio' && !activeStory) {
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
    <div className="flex min-h-screen flex-col bg-[#F2EEE5] text-[#1B1916] transition-colors duration-200 dark:bg-[#12110F] dark:text-[#FAF6EE]">
      <TopBar
        currentView={currentView}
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
        unlockedAchievements={achievementSummary.unlockedCount}
        totalAchievements={achievementSummary.items.length}
        onSelectStory={(id) => {
          setActiveStoryId(id);
          setHighlightedPlotId(null);
        }}
        onToggleTheme={setTheme}
        onEditStory={() => {
          if (!activeStory) return;
          setInitialPrompt(null);
          setEditingStoryModal(activeStory);
          setNewStoryModalOpen(true);
        }}
        onExportMarkdown={() => {
          if (activeStory) exportStoryAsMarkdown(activeStory);
        }}
        onOpenAchievements={() => setAchievementsModalOpen(true)}
      />

      <div className="flex-1">
        {currentView === 'inicio' && (
          <HomeView
            stories={stories}
            activeStoryId={activeStoryId}
            progress={progress}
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
            onLogWords={handleLogWords}
            onChangeDailyGoal={handleChangeDailyGoal}
          />
        )}

        {currentView === 'telarana' && activeStory && (
          <ThreadWebView
            story={activeStory}
            theme={theme}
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
      </div>

      {currentView !== 'telarana' && (
        <footer className="border-t border-[#CFC6B4] py-6 dark:border-[#474036]">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-5 text-xs text-[#524C42] sm:px-8 dark:text-[#BEB4A4]">
            <p className="font-display text-sm font-medium text-[#1B1916] dark:text-[#FAF6EE]">
              Hilo Rojo
            </p>
            <p>Guardado automáticamente en tu navegador.</p>
          </div>
        </footer>
      )}

      {/* Subtle achievement toast */}
      {unlockedToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-[#1E5B42]/50 bg-[#FFFFFF] px-4 py-3 text-sm shadow-lg dark:border-[#7CD0A1]/50 dark:bg-[#231F1B]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1E5B42] text-[#FFFFFF] dark:bg-[#7CD0A1] dark:text-[#0E2016]">
            <Award className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] text-[#524C42] dark:text-[#BEB4A4]">
              Logro completado
            </p>
            <p className="font-display font-semibold text-[#1B1916] dark:text-[#FAF6EE]">
              {unlockedToast}
            </p>
          </div>
        </div>
      )}

      <AchievementsModal
        open={achievementsModalOpen}
        stories={stories}
        progress={progress}
        onClose={() => setAchievementsModalOpen(false)}
        onLogWords={handleLogWords}
        onChangeDailyGoal={handleChangeDailyGoal}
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
