import React from 'react';
import { useStore } from './store/useStore';
import { AnimatePresence, motion } from 'framer-motion';

// Pages
import Landing from './pages/Landing';
import RoomSelect from './pages/RoomSelect';
import StylePreset from './pages/StylePreset';
import AiQuiz from './pages/AiQuiz';
import Configurator from './pages/Configurator';
import Summary from './pages/Summary';

import './App.css';

export default function App() {
  const step = useStore((s) => s.step);

  return (
    <div className="app-container">
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          className="step-container"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4, ease: [0.2, 0, 0.2, 1] }}
        >
          {step === 0 && <Landing />}
          {step === 1 && <RoomSelect />}
          {step === 2 && <StylePreset />}
          {step === 3 && <AiQuiz />}
          {step === 4 && <Configurator />}
          {step === 5 && <Summary />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
