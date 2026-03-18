import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { WALL_COLORS, WALL_TEXTURES, FLOOR_MATERIALS, FURNITURE_CATALOG } from '../data/catalog';
import { HexColorPicker } from 'react-colorful';
import { Palette, Grid, Lamp, Sofa } from 'lucide-react';
import '../styles/Sidebar.css';

const TABS = [
  { id: 'walls', icon: <Palette size={20} />, label: 'Walls' },
  { id: 'floors', icon: <Grid size={20} />, label: 'Floors' },
  { id: 'lighting', icon: <Lamp size={20} />, label: 'Lighting' },
  { id: 'furniture', icon: <Sofa size={20} />, label: 'Catalog' },
];

export default function Sidebar() {
  const { activePanel, setActivePanel } = useStore();

  return (
    <aside className="sidebar-container glass-2">
      <div className="sidebar-nav">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`nav-btn ${activePanel === tab.id ? 'active' : ''}`}
            onClick={() => setActivePanel(tab.id)}
            data-tooltip={tab.label}
          >
            {tab.icon}
          </button>
        ))}
      </div>

      <div className="sidebar-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePanel}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.2 }}
            className="panel-content"
          >
            {activePanel === 'walls' && <WallPanel />}
            {activePanel === 'floors' && <FloorPanel />}
            {activePanel === 'lighting' && <LightingPanel />}
            {activePanel === 'furniture' && <FurniturePanel />}
          </motion.div>
        </AnimatePresence>
      </div>
    </aside>
  );
}

function WallPanel() {
  const { room, setRoom } = useStore();
  const [customColor, setCustomColor] = useState(room.wallColor);

  return (
    <div className="panel-inner">
      <h3 className="panel-title">Wall Finishes</h3>
      <div className="panel-section">
        <span className="label">Curated Colors</span>
        <div className="swatch-grid">
          {WALL_COLORS.map((c) => (
            <button
              key={c.value}
              className={`color-swatch ${room.wallColor === c.value ? 'selected' : ''}`}
              style={{ background: c.value }}
              onClick={() => setRoom({ wallColor: c.value, wallTexture: 'paint' })}
              title={c.name}
            />
          ))}
        </div>
      </div>
      <div className="panel-section">
        <span className="label">Custom Color</span>
        <div className="custom-color-picker">
          <HexColorPicker 
            color={customColor} 
            onChange={(val) => {
              setCustomColor(val);
              setRoom({ wallColor: val, wallTexture: 'paint' });
            }}
          />
        </div>
      </div>
      <div className="panel-section">
        <span className="label">Textures</span>
        <div className="texture-grid">
          {WALL_TEXTURES.map((t) => (
            <button
              key={t.id}
              className={`texture-btn ${room.wallTexture === t.id ? 'selected' : ''}`}
              onClick={() => setRoom({ wallTexture: t.id })}
            >
              <span className="tex-icon">{t.icon}</span>
              <span className="tex-name">{t.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function FloorPanel() {
  const { room, setRoom } = useStore();
  return (
    <div className="panel-inner">
      <h3 className="panel-title">Flooring</h3>
      <p className="panel-desc">Select a material for the base level.</p>
      <div className="panel-section">
        <div className="list-grid">
          {FLOOR_MATERIALS.map((f) => (
            <button
              key={f.id}
              className={`list-item ${room.floorMaterial === f.id ? 'selected' : ''}`}
              onClick={() => setRoom({ floorMaterial: f.id, floorColor: f.color })}
            >
              <div className="list-swatch" style={{ background: f.color }} />
              <div className="list-info">
                <span className="list-name">{f.name}</span>
                <span className="list-desc">{f.pattern} pattern</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function LightingPanel() {
  const { room, setRoom } = useStore();
  return (
    <div className="panel-inner">
      <h3 className="panel-title">Lighting Setup</h3>
      <p className="panel-desc">Control ambient spread and intensity.</p>
      <div className="panel-section">
        <span className="label">Time of Day</span>
        <div className="toggle-group">
          <button 
            className={`toggle-btn ${room.dayMode === 'day' ? 'active' : ''}`}
            onClick={() => setRoom({ dayMode: 'day' })}
          >Day</button>
          <button 
            className={`toggle-btn ${room.dayMode === 'night' ? 'active' : ''}`}
            onClick={() => setRoom({ dayMode: 'night' })}
          >Night</button>
        </div>
      </div>
      <div className="panel-section">
        <div className="range-header">
          <span className="label">Global Intensity</span>
          <span className="range-val">{Math.round(room.lightingIntensity * 100)}%</span>
        </div>
        <input 
          type="range" 
          min="0" max="2" step="0.1" 
          value={room.lightingIntensity}
          onChange={(e) => setRoom({ lightingIntensity: parseFloat(e.target.value) })}
        />
      </div>
      <div className="panel-section">
        <span className="label">Color Temperature</span>
        <div className="toggle-group">
          <button 
            className={`toggle-btn ${room.lightingMode === 'cool' ? 'active' : ''}`}
            onClick={() => setRoom({ lightingMode: 'cool' })}
          >Cool</button>
          <button 
            className={`toggle-btn ${room.lightingMode === 'neutral' ? 'active' : ''}`}
            onClick={() => setRoom({ lightingMode: 'neutral' })}
          >Neutral</button>
          <button 
            className={`toggle-btn ${room.lightingMode === 'warm' ? 'active' : ''}`}
            onClick={() => setRoom({ lightingMode: 'warm' })}
          >Warm</button>
        </div>
      </div>
    </div>
  );
}

function FurniturePanel() {
  const { room, addFurniture } = useStore();
  const [activeCat, setActiveCat] = useState('All');
  
  const items = FURNITURE_CATALOG[room.type] || FURNITURE_CATALOG['living-room'];
  const categories = ['All', ...new Set(items.map(i => i.category))];
  const filtered = activeCat === 'All' ? items : items.filter(i => i.category === activeCat);

  return (
    <div className="panel-inner catalog-panel">
      <h3 className="panel-title">Catalog</h3>
      <div className="catalog-filters">
        {categories.map((c) => (
          <button 
            key={c}
            className={`filter-chip ${activeCat === c ? 'active' : ''}`}
            onClick={() => setActiveCat(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="catalog-grid">
        {filtered.map((item) => (
          <motion.div key={item.id} className="furniture-card" whileHover={{ y: -4 }}>
            <div className="f-card-visual" style={{ background: `linear-gradient(135deg, ${item.color}40, transparent)` }}>
              <span className="f-emoji">{item.emoji}</span>
              <button className="add-btn" onClick={() => addFurniture(item)} title="Add to room">+</button>
            </div>
            <div className="f-card-info">
              <span className="f-brand">{item.brand}</span>
              <span className="f-name">{item.name}</span>
              <span className="f-price">${item.price}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
