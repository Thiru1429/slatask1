import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { Download, Share2 } from 'lucide-react';
import '../styles/Summary.css';

export default function Summary() {
  const { room, placedFurniture, getRealTimeBudget, resetAll } = useStore();

  const groupedItems = placedFurniture.reduce((acc, item) => {
    if (!acc[item.id]) acc[item.id] = { ...item, count: 1 };
    else acc[item.id].count += 1;
    return acc;
  }, {});
  const itemsList = Object.values(groupedItems);
  
  const budget = getRealTimeBudget();

  return (
    <div className="summary-page gradient-bg noise">
      <div className="summary-inner">
        <motion.div
          className="summary-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="badge badge-gold" style={{ marginBottom: '1rem' }}>Design Complete</div>
          <h1 className="section-title">
            Your New <span className="text-gold">Space</span>
          </h1>
        </motion.div>

        <div className="summary-content">
          <motion.div className="spec-col" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            {/* Specs... (Same as before but reading computed budget) */}
            <div className="glass spec-card">
              <h3>Finishes & Core</h3>
              <div className="spec-grid">
                <div className="spec-item"><span className="spec-label">Type</span><span className="spec-val">{room.type}</span></div>
                <div className="spec-item"><span className="spec-label">Floor Cost</span><span className="spec-val">${(room.floorMaterial === 'marble' ? 1200 : room.floorMaterial === 'wood' ? 800 : 400)}</span></div>
                <div className="spec-item"><span className="spec-label">Wall Cost</span><span className="spec-val">${(room.wallTexture === 'wood-panel' ? 900 : room.wallTexture === 'concrete' ? 600 : 200)}</span></div>
              </div>
            </div>
          </motion.div>

          {/* Budget */}
          <motion.div className="budget-col" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="glass bill-card">
              <div className="bill-header"><h3>Investment Summary</h3></div>
              <div className="bill-items">
                <div className="bill-row" style={{color:'var(--clr-gold)'}}>
                  <div className="bill-item-name">Architectural Finishes</div>
                  <div className="bill-item-price">${budget.materialCost.toLocaleString()}</div>
                </div>
                {itemsList.map((item) => (
                  <div key={item.id} className="bill-row">
                    <div className="bill-item-name">{item.count > 1 && <span className="bill-qty">{item.count}x </span>}{item.name}</div>
                    <div className="bill-item-price">${(item.price * item.count).toLocaleString()}</div>
                  </div>
                ))}
              </div>
              <div className="bill-total">
                <span>Total Budget</span>
                <span className="total-val">${budget.spent.toLocaleString()}</span>
              </div>
            </div>
            
            <div className="export-actions">
              <button className="btn btn-gold w-full"><Download size={18} /> Export PDF Render</button>
              <button className="btn btn-ghost w-full" onClick={resetAll}>Start New Project</button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
