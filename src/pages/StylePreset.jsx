import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import '../styles/StylePreset.css';

export default function StylePreset() {
  const { stylePresets, selectedPreset, setPreset, nextStep, prevStep } = useStore();

  const handleSelect = (id) => {
    setPreset(id);
  };

  return (
    <div className="style-preset gradient-bg">
      <div className="preset-inner">
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="badge badge-accent">Step 2 of 5</div>
          <h1 className="section-title" style={{ marginTop: '1rem' }}>
            Choose Your <span className="text-accent">Vibe</span>
          </h1>
          <p className="section-sub" style={{ marginTop: '0.75rem', margin: '0.75rem auto 0' }}>
            Select a starting aesthetic. Don't worry, you can always change individual elements later in the studio.
          </p>
        </motion.div>

        <div className="preset-grid">
          {stylePresets.map((preset, i) => (
            <motion.div
              key={preset.id}
              className={`preset-card glass ${selectedPreset === preset.id ? 'selected' : ''}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              onClick={() => handleSelect(preset.id)}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
            >
              <div className="preset-visual" style={{ background: `linear-gradient(135deg, ${preset.colors[0]}, ${preset.colors[1]})` }}>
                <span className="preset-emoji">{preset.thumb}</span>
                {selectedPreset === preset.id && (
                  <div className="preset-check">✓</div>
                )}
              </div>
              
              <div className="preset-content">
                <h3 className="preset-name">{preset.name}</h3>
                <p className="preset-desc">{preset.desc}</p>
                
                <div className="preset-palette">
                  {preset.colors.map((color, idx) => (
                    <div
                      key={idx}
                      className="palette-swatch"
                      style={{ background: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="page-nav">
          <button className="btn btn-ghost" onClick={prevStep}>← Back</button>
          <button
            className="btn btn-accent"
            onClick={nextStep}
            disabled={!selectedPreset}
            style={{ opacity: selectedPreset ? 1 : 0.4 }}
          >
            Take AI Quiz (Optional) →
          </button>
        </div>
      </div>
    </div>
  );
}
