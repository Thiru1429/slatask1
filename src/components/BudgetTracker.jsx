import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { ShoppingCart, AlertCircle, ChevronDown, ChevronUp, Trash2, Package } from 'lucide-react';
import '../styles/BudgetTracker.css';

export default function BudgetTracker({ className = '' }) {
  const { placedFurniture, removeFurniture, getRealTimeBudget } = useStore();
  const [isOpen, setIsOpen] = useState(false);

  // Group multiple instances of the same item
  const groupedItems = placedFurniture.reduce((acc, item) => {
    if (!acc[item.id]) {
      acc[item.id] = { ...item, count: 1, instances: [item.instanceId] };
    } else {
      acc[item.id].count += 1;
      acc[item.id].instances.push(item.instanceId);
    }
    return acc;
  }, {});

  const itemsList = Object.values(groupedItems);
  
  // Real-time calculation including finishes
  const budget = getRealTimeBudget();

  const percentUsed = (budget.spent / budget.total) * 100;
  const isOverBudget = budget.spent > budget.total;

  return (
    <motion.div 
      className={`budget-tracker glass ${className}`}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <div 
        className="budget-header"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="budget-summary">
          <ShoppingCart size={18} className="text-gold" />
          <div className="budget-amounts">
            <span className="spent-amount">${budget.spent.toLocaleString()}</span>
            <span className="total-amount">/ ${budget.total.toLocaleString()}</span>
          </div>
        </div>
        
        <button className="toggle-expand">
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      <div className="budget-progress-bar">
        <div 
          className="budget-fill" 
          style={{ 
            width: `${Math.min(percentUsed, 100)}%`,
            background: isOverBudget ? 'var(--clr-rose)' : 'var(--clr-gold)'
          }}
        />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="budget-details"
          >
            {isOverBudget && (
              <div className="budget-warning">
                <AlertCircle size={14} />
                <span>You are over budget by ${(budget.spent - budget.total).toLocaleString()}</span>
              </div>
            )}

            <div className="cart-items">
              {/* Materials Cost */}
              <div className="cart-item" style={{ background: 'rgba(201,169,110,0.05)', border: '1px solid rgba(201,169,110,0.2)' }}>
                <div className="cart-item-info">
                  <span className="cart-item-name"><Package size={12} style={{display:'inline', marginRight:'4px'}}/> Architectural Finishes</span>
                  <span className="cart-item-qty">Flooring & Walls</span>
                </div>
                <div className="cart-item-actions">
                  <span className="cart-item-price">${budget.materialCost.toLocaleString()}</span>
                </div>
              </div>

              {/* Furniture List */}
              {itemsList.length === 0 ? (
                <div className="empty-cart">No furniture selected.</div>
              ) : (
                itemsList.map(item => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-info">
                      <span className="cart-item-name">{item.name}</span>
                      <span className="cart-item-qty">x{item.count}</span>
                    </div>
                    <div className="cart-item-actions">
                      <span className="cart-item-price">${(item.price * item.count).toLocaleString()}</span>
                      <button 
                        className="remove-btn"
                        onClick={(e) => { e.stopPropagation(); removeFurniture(item.instances[item.instances.length - 1]); }}
                        title="Remove one"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {itemsList.length > 0 && (
              <button className="btn btn-gold btn-sm w-full" style={{ marginTop: '1rem' }}>
                Total: ${budget.spent.toLocaleString()}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
