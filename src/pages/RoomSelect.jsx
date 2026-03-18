import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { ROOM_TYPES, ROOM_SIZES } from '../data/catalog';
import '../styles/RoomSelect.css';

const LAYOUTS = [
  { id: 'standard', name: 'Standard', icon: '▭', desc: 'Traditional rectangular layout' },
  { id: 'L-shape', name: 'L-Shape', icon: '⌐', desc: 'Corner room with alcove' },
  { id: 'open-plan', name: 'Open Plan', icon: '⬜', desc: 'No interior walls, flowing space' },
  { id: 'studio', name: 'Studio', icon: '🏠', desc: 'Compact multi-purpose layout' },
];

export default function RoomSelect() {
  const { room, setRoom, nextStep, prevStep } = useStore();
  const [activeTab, setActiveTab] = useState('type'); // type | size | layout

  const canProceed = room.type && room.size && room.layout;

  return (
    <div className="room-select gradient-bg">
      <div className="room-select-inner">
        {/* Header */}
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="badge badge-gold">Step 1 of 5</div>
          <h1 className="section-title" style={{ marginTop: '1rem' }}>
            Choose Your <span className="text-gold">Room</span>
          </h1>
          <p className="section-sub" style={{ marginTop: '0.75rem', margin: '0.75rem auto 0' }}>
            Every great space starts with a foundation. Pick the type, size, and layout of the room you want to design.
          </p>
        </motion.div>

        {/* Step tabs */}
        <div className="step-tabs">
          {['type', 'size', 'layout'].map((tab, i) => (
            <button
              key={tab}
              className={`step-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              <span className="step-tab-num">{i + 1}</span>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
          className="tab-content"
        >
          {activeTab === 'type' && (
            <div className="card-grid grid-2x2">
              {ROOM_TYPES.map((rt) => (
                <RoomCard
                  key={rt.id}
                  item={rt}
                  selected={room.type === rt.id}
                  onSelect={() => { setRoom({ type: rt.id }); setActiveTab('size'); }}
                />
              ))}
            </div>
          )}

          {activeTab === 'size' && (
            <div className="card-grid grid-4">
              {ROOM_SIZES.map((sz) => (
                <SizeCard
                  key={sz.id}
                  item={sz}
                  selected={room.size === sz.id}
                  onSelect={() => { setRoom({ size: sz.id }); setActiveTab('layout'); }}
                />
              ))}
            </div>
          )}

          {activeTab === 'layout' && (
            <div className="card-grid grid-4">
              {LAYOUTS.map((lt) => (
                <LayoutCard
                  key={lt.id}
                  item={lt}
                  selected={room.layout === lt.id}
                  onSelect={() => setRoom({ layout: lt.id })}
                />
              ))}
            </div>
          )}
        </motion.div>

        {/* Selection summary */}
        <div className="selection-summary glass">
          <SummaryChip label="Type" value={ROOM_TYPES.find(r => r.id === room.type)?.name} />
          <SummaryChip label="Size" value={ROOM_SIZES.find(s => s.id === room.size)?.name} />
          <SummaryChip label="Layout" value={LAYOUTS.find(l => l.id === room.layout)?.name} />
        </div>

        {/* Nav */}
        <div className="page-nav">
          <button className="btn btn-ghost" onClick={prevStep}>← Back</button>
          <button
            className="btn btn-gold"
            onClick={nextStep}
            disabled={!canProceed}
            style={{ opacity: canProceed ? 1 : 0.4 }}
          >
            Choose Style Preset →
          </button>
        </div>
      </div>
    </div>
  );
}

function RoomCard({ item, selected, onSelect }) {
  return (
    <motion.button
      className={`select-card room-card ${selected ? 'selected' : ''}`}
      onClick={onSelect}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <span className="card-icon">{item.icon}</span>
      <span className="card-name">{item.name}</span>
      <span className="card-desc">{item.desc}</span>
      {selected && <div className="selected-badge">✓</div>}
    </motion.button>
  );
}

function SizeCard({ item, selected, onSelect }) {
  return (
    <motion.button
      className={`select-card size-card ${selected ? 'selected' : ''}`}
      onClick={onSelect}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="size-visual">
        <div
          className="size-box"
          style={{ width: `${(item.sqft / 720) * 100 + 30}%` }}
        />
      </div>
      <span className="card-name">{item.name}</span>
      <span className="card-desc">{item.dims}</span>
      <span className="size-sqft">{item.sqft} sqft</span>
      {selected && <div className="selected-badge">✓</div>}
    </motion.button>
  );
}

function LayoutCard({ item, selected, onSelect }) {
  return (
    <motion.button
      className={`select-card layout-card ${selected ? 'selected' : ''}`}
      onClick={onSelect}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <span className="layout-icon">{item.icon}</span>
      <span className="card-name">{item.name}</span>
      <span className="card-desc">{item.desc}</span>
      {selected && <div className="selected-badge">✓</div>}
    </motion.button>
  );
}

function SummaryChip({ label, value }) {
  return (
    <div className="summary-chip">
      <span className="summary-label">{label}</span>
      <span className="summary-value">{value || '—'}</span>
    </div>
  );
}
