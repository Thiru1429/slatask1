import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import ThreeScene from '../components/ThreeScene';
import Sidebar from '../components/Sidebar';
import BudgetTracker from '../components/BudgetTracker';
import { Camera, Sun, Moon, Maximize2, Check } from 'lucide-react';
import '../styles/Configurator.css';

export default function Configurator() {
  const { room, setRoom, aiSuggestions, nextStep } = useStore();
  const [showAiFlyout, setShowAiFlyout] = useState(!!aiSuggestions);

  const toggleDayMode = () => {
    setRoom({ dayMode: room.dayMode === 'day' ? 'night' : 'day' });
  };

  const toggleCamera = () => {
    setRoom({ cameraMode: room.cameraMode === 'perspective' ? 'top' : 'perspective' });
  };

  return (
    <div className="configurator-layout">
      {/* ── Top Bar ── */}
      <header className="config-header glass-2">
        <div className="header-left">
          <div className="badge badge-gold">Design Studio</div>
          <h2 className="room-title">
            Your {room.type.replace('-', ' ')}
          </h2>
        </div>

        <div className="header-actions">
          <button className="icon-btn" onClick={toggleCamera} data-tooltip="Switch View">
            {room.cameraMode === 'perspective' ? <Maximize2 size={18} /> : <Camera size={18} />}
          </button>
          <button className="icon-btn" onClick={toggleDayMode} data-tooltip="Time of Day">
            {room.dayMode === 'day' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div className="divider-v" />
          <button className="btn btn-gold btn-sm" onClick={nextStep}>
            <Check size={16} /> Finish Design
          </button>
        </div>
      </header>

      {/* ── Main Workspace ── */}
      <div className="config-workspace">
        
        {/* Left Sidebar (Tools) */}
        <Sidebar className="workspace-sidebar" />

        {/* 3D Canvas */}
        <main className="workspace-canvas">
          <ThreeScene />

          {/* Floating UI over Canvas */}
          <BudgetTracker className="floating-budget" />

          {/* AI Suggestion Flyout */}
          <AnimatePresence>
            {showAiFlyout && aiSuggestions && (
              <motion.div
                initial={{ opacity: 0, x: -20, y: 20 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="ai-flyout glass"
              >
                <div className="flyout-header">
                  <span className="badge badge-accent">AI Insights</span>
                  <button className="close-btn" onClick={() => setShowAiFlyout(false)}>×</button>
                </div>
                <h4>Suggested for you</h4>
                <p><strong>Layout:</strong> {aiSuggestions.layout}</p>
                <p><strong>Palette:</strong> {aiSuggestions.palette}</p>
                <div className="flyout-tags">
                  {aiSuggestions.mustHaves.map((m) => (
                    <span key={m} className="tag">{m}</span>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

      </div>
    </div>
  );
}
