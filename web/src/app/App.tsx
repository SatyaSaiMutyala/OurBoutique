import AppProviders from './AppProviders';
import AppRoutes from '../routes/AppRoutes';
import { SeoHead } from '../services/seo/SeoHead';
import { StartupGate } from '../services/startup/StartupGate';

export default function App() {
  return (
    <AppProviders>
      <StartupGate>
        <SeoHead />
      </StartupGate>
      <AppRoutes />
    </AppProviders>
  );
}
