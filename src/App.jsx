import { useState, useEffect } from 'react';
import './index.css';
import TopBar from './components/TopBar';
import BentoBoard from './screens/BentoBoard';
import TrendsStudio from './screens/TrendsStudio';
import DailyJournal from './screens/DailyJournal';
import Transformation from './screens/Transformation';
import Connections from './screens/Connections';

export default function App() {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('pt_tab') || '0';
  });

  const handleTabChange = (key) => {
    setActiveTab(key);
    localStorage.setItem('pt_tab', key);
  };

  // Apply saved accent on load
  useEffect(() => {
    const saved = localStorage.getItem('pt_accent');
    if (saved) {
      document.documentElement.style.setProperty('--accent', saved);
    }
  }, []);

  const screens = {
    '0': <BentoBoard onTabChange={handleTabChange} />,
    '1': <TrendsStudio />,
    '2': <DailyJournal />,
    '3': <Transformation />,
    '4': <Connections />,
  };

  return (
    <>
      <TopBar activeTab={activeTab} onTabChange={handleTabChange} />
      <div id="stage">
        {screens[activeTab] || screens['0']}
      </div>
    </>
  );
}
