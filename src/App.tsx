/**
 * App root.
 *
 * There is no sign-in step: the wiki is open, so the shell renders on the first
 * paint instead of after an auth round-trip.
 */
import { ProgressProvider } from './lib/useProgress';
import { NavProvider } from './wiki/nav';
import { WikiShell } from './wiki/WikiShell';
import { AppBoundary } from './ui/ErrorBoundary';

export function App() {
  return (
    <AppBoundary>
      <ProgressProvider>
        <NavProvider>
          <WikiShell />
        </NavProvider>
      </ProgressProvider>
    </AppBoundary>
  );
}
