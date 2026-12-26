import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type TouchEvent } from 'react';
import { flushSync } from 'react-dom';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { Toaster } from 'sonner';
import { useWindowManager } from '@/hooks/useWindowManager';
import { readHash, usePhoneHistory } from '@/hooks/usePhoneHistory';
import { useAppearance } from '@/hooks/useAppearance';
import { useSelectionBox } from '@/hooks/useSelectionBox';
import { PHONE, useMedia } from '@/hooks/useMedia';
import { OSContext, type OS } from '@/hooks/useOS';
import { DesktopIcon } from '@/components/os/DesktopIcon';
import { MacWindow } from '@/components/os/MacWindow';
import { PhoneApp } from '@/components/os/PhoneApp';
import { Dock } from '@/components/os/Dock';
import { MenuBar } from '@/components/os/MenuBar';
import { desktopIcons, windowTitles } from '@/components/os/iconConfig';
import { itemTitle } from '@/data/portfolio';
import { WindowId } from '@/types/os';

const loaders = {
  resume: () => import('@/components/windows/ResumeContent'),
  experience: () => import('@/components/windows/ExperienceContent'),
  projects: () => import('@/components/windows/ProjectsContent'),
  about: () => import('@/components/windows/AboutContent'),
  contact: () => import('@/components/windows/ContactContent'),
};
const loadSpotlight = () => import('@/components/os/Spotlight').then((m) => ({ default: m.Spotlight }));

const windowContent: Record<WindowId, ComponentType> = {
  resume: lazy(() => loaders.resume().then((m) => ({ default: m.ResumeContent }))),
  experience: lazy(() => loaders.experience().then((m) => ({ default: m.ExperienceContent }))),
  projects: lazy(() => loaders.projects().then((m) => ({ default: m.ProjectsContent }))),
  about: lazy(() => loaders.about().then((m) => ({ default: m.AboutContent }))),
  contact: lazy(() => loaders.contact().then((m) => ({ default: m.ContactContent }))),
};
const Spotlight = lazy(loadSpotlight);

const withSidebar: WindowId[] = ['experience', 'projects'];

interface Origin {
  rect: DOMRect;
  element: HTMLElement | null;
}

export default function Desktop() {
  const isPhone = useMedia(PHONE);
  const [initial] = useState(readHash);
  const [selectedIcon, setSelectedIcon] = useState<WindowId | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [detail, setDetail] = useState<OS['detail']>(() => (initial.app ? { [initial.app]: initial.item } : {}));
  const { dark, toggleDark, brightness, setBrightness } = useAppearance();
  const {
    windows,
    activeWindow,
    openWindow,
    closeWindow,
    closeAll,
    minimizeWindow,
    zoomWindow,
    focusWindow,
    placeWindow,
  } = useWindowManager(initial.app);
  const selection = useSelectionBox();

  // Where each window grew out of. Measured while the home screen is at rest.
  const origins = useRef<Partial<Record<WindowId, Origin>>>({});
  const opened = useRef(false);

  const open = useCallback(
    (id: WindowId, item?: string, icon?: HTMLElement | null) => {
      const element = icon ?? null;
      const atHome = !document.querySelector('.phone-app');
      if (element) {
        origins.current[id] = { rect: element.getBoundingClientRect(), element };
      } else if (isPhone && atHome) {
        const home = document.querySelector<HTMLElement>(`[data-home-icon="${id}"] .desktop-icon-image`);
        if (home) origins.current[id] = { rect: home.getBoundingClientRect(), element: home };
      } else if (!isPhone) {
        const dock = document.querySelector<HTMLElement>(`[data-dock-icon="${id}"]`);
        if (dock) origins.current[id] = { rect: dock.getBoundingClientRect(), element: null };
      }
      opened.current = true;
      setSelectedIcon(null);
      if (item || isPhone) setDetail((prev) => ({ ...prev, [id]: item ?? null }));
      openWindow(id, isPhone);
    },
    [isPhone, openWindow],
  );

  const showItem = useCallback((id: WindowId, item: string | null) => setDetail((prev) => ({ ...prev, [id]: item })), []);

  // autoFocus only brings up a phone's keyboard if the field appears during the tap itself.
  const openSearch = useCallback(() => flushSync(() => setSearchOpen(true)), []);

  usePhoneHistory(isPhone, activeWindow, activeWindow ? (detail[activeWindow] ?? null) : null, (app, item) => {
    if (!app) closeAll();
    else if (app === activeWindow) showItem(app, item);
    else open(app, item ?? undefined);
  });

  const os = useMemo<OS>(
    () => ({
      isPhone,
      dark,
      brightness,
      activeWindow,
      detail,
      openApp: (id, item) => open(id, item),
      closeApp: closeWindow,
      closeAll,
      minimizeApp: minimizeWindow,
      zoomApp: zoomWindow,
      showItem,
      openSearch,
      toggleDark,
      setBrightness,
    }),
    [activeWindow, brightness, closeAll, closeWindow, dark, detail, isPhone, minimizeWindow, open, openSearch, setBrightness, showItem, toggleDark, zoomWindow],
  );

  // While an app covers a phone's screen, keyboards and screen readers skip the home screen behind it.
  const covered = isPhone && activeWindow !== null;
  useLayoutEffect(() => {
    document.querySelectorAll('.desktop-app-grid, .dock-wrap').forEach((el) => {
      el.toggleAttribute('inert', covered);
      if (covered) el.setAttribute('aria-hidden', 'true');
      else el.removeAttribute('aria-hidden');
    });
  }, [covered]);

  // Fetch the windows quietly once the home screen is up, so the first tap opens at once.
  useEffect(() => {
    const warm = () => {
      Object.values(loaders).forEach((load) => void load());
      void loadSpotlight();
    };
    const timer = window.setTimeout(warm, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape' && !searchOpen && activeWindow) {
        closeWindow(activeWindow);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeWindow, closeWindow, searchOpen]);

  // Pull down on the home screen for search, as on an iPhone.
  const pull = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: TouchEvent) => {
    const home = isPhone && !activeWindow && !searchOpen && !(e.target as HTMLElement).closest('.menu-bar');
    pull.current = home ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (!pull.current) return;
    const down = e.changedTouches[0].clientY - pull.current.y;
    const side = Math.abs(e.changedTouches[0].clientX - pull.current.x);
    pull.current = null;
    if (down > 60 && down > side * 1.5) openSearch();
  };

  return (
    <OSContext.Provider value={os}>
      <MotionConfig reducedMotion="user">
        <main
          className="h-[100dvh] w-screen desktop-bg overflow-hidden relative"
          data-phone-app={covered || undefined}
          onClick={(e) => e.target === e.currentTarget && setSelectedIcon(null)}
          onPointerDown={selection.start}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <MenuBar />

          {/* Desktop icons */}
          <motion.div
            className="desktop-app-grid absolute z-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
          >
            {desktopIcons.map((icon, index) => (
              <motion.div
                key={icon.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + index * 0.04, duration: 0.35 }}
              >
                <DesktopIcon
                  id={icon.id}
                  label={icon.label}
                  icon={icon.icon}
                  isSelected={selectedIcon === icon.id}
                  onSelect={() => setSelectedIcon(icon.id)}
                  onOpen={(element) => open(icon.id, undefined, element)}
                />
              </motion.div>
            ))}
          </motion.div>

          {/* Welcome message */}
          <motion.div
            className="absolute bottom-24 right-8 max-w-sm text-right hidden lg:block desktop-intro pointer-events-none"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <h1 className="text-4xl font-semibold text-white mb-2 drop-shadow-lg">Nash Dodti</h1>
            <p className="text-white/90 drop-shadow-md">Senior Data Analyst @ Uber</p>
            <p className="text-sm text-white/70 mt-2 drop-shadow-sm">Double-click an icon to explore →</p>
          </motion.div>

          <motion.section
            className="mobile-home-header sm:hidden"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
          >
            <p className="text-[13px] font-medium text-white/80">Senior Data Analyst @ Uber</p>
            <h1 className="mt-0.5 text-[28px] font-semibold tracking-tight text-white">Nash Dodti</h1>
          </motion.section>

          {/* Windows on a Mac, full-screen apps on a phone */}
          <AnimatePresence>
            {windows
              .filter((w) => !isPhone || w.id === activeWindow)
              .map((w) => {
                const Content = windowContent[w.id];
                const item = itemTitle(w.id, detail[w.id]);
                const content = (
                  <Suspense fallback={<div className="h-full" aria-label="Loading" />}>
                    <Content />
                  </Suspense>
                );

                return isPhone ? (
                  <PhoneApp
                    key={w.id}
                    id={w.id}
                    title={windowTitles[w.id]}
                    heading={item ?? windowTitles[w.id]}
                    backLabel={item && windowTitles[w.id]}
                    icon={desktopIcons.find((i) => i.id === w.id)?.icon}
                    origin={origins.current[w.id] ?? null}
                    instant={!opened.current}
                    onBack={() => showItem(w.id, null)}
                    onClose={() => closeWindow(w.id)}
                  >
                    {content}
                  </PhoneApp>
                ) : (
                  <MacWindow
                    key={w.id}
                    window={w}
                    title={windowTitles[w.id]}
                    isActive={w.id === activeWindow}
                    origin={origins.current[w.id]?.rect ?? null}
                    hasSidebar={withSidebar.includes(w.id)}
                    onClose={() => closeWindow(w.id)}
                    onMinimize={() => minimizeWindow(w.id)}
                    onZoom={() => zoomWindow(w.id)}
                    onFocus={() => focusWindow(w.id)}
                    onPlace={(rect, restoreRect) => placeWindow(w.id, rect, restoreRect)}
                  >
                    {content}
                  </MacWindow>
                );
              })}
          </AnimatePresence>

          {selection.box}
          <Dock windows={windows} onIconClick={(id, element) => open(id, undefined, element)} />

          {/* iPhone home indicator */}
          <div className="ios-home-indicator sm:hidden" />

          <AnimatePresence>
            {searchOpen && (
              <Suspense key="search" fallback={null}>
                <Spotlight onClose={() => setSearchOpen(false)} />
              </Suspense>
            )}
          </AnimatePresence>

          {brightness < 100 && <div className="dimmer" style={{ opacity: (100 - brightness) / 115 }} aria-hidden />}
        </main>
        <Toaster theme={dark ? 'dark' : 'light'} position={isPhone ? 'top-center' : 'top-right'} offset={48} mobileOffset={{ top: 60 }} />
      </MotionConfig>
    </OSContext.Provider>
  );
}
