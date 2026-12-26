import { MenuBarDivider, MenuBarDropdown, MenuBarItem, MenuBarSection } from '../MenuBarDropdown';
import { desktopIcons } from '../iconConfig';
import { useOS } from '@/hooks/useOS';
import { copyEmail, shareSite, visit } from '@/lib/actions';
import { profile } from '@/data/portfolio';

const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
const searchKey = isMac ? '⌘K' : 'Ctrl K';

/** The File, Edit, View, Go and Help menus. Everything in them does something. */
export function AppMenus() {
  const os = useOS();
  const active = os.activeWindow;

  return (
    <>
      <MenuBarDropdown trigger="File">
        <MenuBarSection>
          <MenuBarItem onClick={() => visit(profile.resumePdf)}>Open Resume PDF</MenuBarItem>
          <MenuBarItem onClick={shareSite}>Share This Site...</MenuBarItem>
        </MenuBarSection>
        <MenuBarDivider />
        <MenuBarSection>
          <MenuBarItem disabled={!active} shortcut="Esc" onClick={() => active && os.closeApp(active)}>
            Close Window
          </MenuBarItem>
          <MenuBarItem disabled={!active} onClick={os.closeAll}>
            Close All
          </MenuBarItem>
        </MenuBarSection>
      </MenuBarDropdown>

      <MenuBarDropdown trigger="Edit">
        <MenuBarSection>
          <MenuBarItem onClick={copyEmail}>Copy Email Address</MenuBarItem>
        </MenuBarSection>
        <MenuBarDivider />
        <MenuBarSection>
          <MenuBarItem shortcut={searchKey} onClick={os.openSearch}>
            Find...
          </MenuBarItem>
        </MenuBarSection>
      </MenuBarDropdown>

      <MenuBarDropdown trigger="View">
        <MenuBarSection>
          <MenuBarItem onClick={os.toggleDark}>{os.dark ? 'Light Appearance' : 'Dark Appearance'}</MenuBarItem>
        </MenuBarSection>
        <MenuBarDivider />
        <MenuBarSection>
          <MenuBarItem disabled={!active} onClick={() => active && os.zoomApp(active)}>
            Zoom Window
          </MenuBarItem>
          <MenuBarItem disabled={!active} onClick={() => active && os.minimizeApp(active)}>
            Minimize Window
          </MenuBarItem>
        </MenuBarSection>
      </MenuBarDropdown>

      <MenuBarDropdown trigger="Go">
        <MenuBarSection>
          {desktopIcons.map((app) => (
            <MenuBarItem key={app.id} icon={app.icon} onClick={() => os.openApp(app.id)}>
              {app.label}
            </MenuBarItem>
          ))}
        </MenuBarSection>
        <MenuBarDivider />
        <MenuBarSection>
          <MenuBarItem onClick={() => visit(profile.linkedin)}>LinkedIn</MenuBarItem>
          <MenuBarItem onClick={() => visit(profile.github)}>GitHub</MenuBarItem>
        </MenuBarSection>
      </MenuBarDropdown>

      <MenuBarDropdown trigger="Help">
        <MenuBarSection title="Things to try">
          <MenuBarItem shortcut={searchKey} onClick={os.openSearch}>
            Search everything
          </MenuBarItem>
          <MenuBarItem onClick={() => os.openApp('contact')}>Type in the Terminal</MenuBarItem>
          <MenuBarItem disabled={!active} onClick={() => active && os.minimizeApp(active)}>
            Pour a window into the dock
          </MenuBarItem>
        </MenuBarSection>
        <MenuBarDivider />
        <p className="px-3.5 py-2.5 text-xs leading-relaxed text-foreground/65 max-w-[250px]">
          Drag a window to the side of the screen to fill half of it. Pull any edge to resize.
        </p>
      </MenuBarDropdown>
    </>
  );
}
