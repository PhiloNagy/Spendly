import * as React from 'react';
import { useEffect } from 'react';
import { Routes, Route, BrowserRouter } from 'react-router-dom';
import { useAppStore } from './store';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Transactions from './pages/Transactions';
import Analytics from './pages/Analytics';
import Budgets from './pages/Budgets';
import Accounts from './pages/Accounts';
import Settings from './pages/Settings';
import Recurring from './pages/Recurring';
import Onboarding from './pages/Onboarding';
import LoadingScreen from './components/ui/LoadingScreen';
import PWAInstallPrompt from './components/PWAInstallPrompt';

const AppContent: React.FC = () => {
  const { initialize, isLoading, userPreferences } = useAppStore();
  const { setTheme } = useTheme();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (userPreferences?.theme) {
      setTheme(userPreferences.theme);
    }
  }, [userPreferences?.theme, setTheme]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  // Show onboarding if no user preferences exist
  if (!userPreferences) {
    return <Onboarding />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/budgets" element={<Budgets />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/recurring" element={<Recurring />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Layout>
  );
};

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppContent />
        <PWAInstallPrompt />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
