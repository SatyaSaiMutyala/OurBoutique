import AppProviders from './AppProviders';
import AppRoutes from '../routes/AppRoutes';
import { SeoHead } from '../services/seo/SeoHead';

export default function App() {
  return (
    <AppProviders>
      <SeoHead />
      <AppRoutes />
    </AppProviders>
  );
}
