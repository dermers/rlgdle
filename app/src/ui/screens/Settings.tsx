import { Segmented } from '../components/Segmented';
import { saveTheme, useTheme } from '../theme';
import { useMediaQuery } from '../useMediaQuery';

export function Settings() {
  const theme = useTheme();
  const systemIsDark = useMediaQuery('(prefers-color-scheme: dark)');
  return (
    <div className="settings">
      <header className="page-head">
        <h1 tabIndex={-1}>Settings</h1>
      </header>
      <Segmented
        legend="Theme"
        options={[
          { value: 'light', label: 'Light' },
          { value: 'dark', label: 'Dark' },
          { value: 'system', label: 'System' },
        ]}
        value={theme}
        onChange={saveTheme}
      />
      <p className="hint">System follows your device, which is set to {systemIsDark ? 'dark' : 'light'} now.</p>
    </div>
  );
}
