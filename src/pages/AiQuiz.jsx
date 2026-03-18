import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import '../styles/AiQuiz.css';

const QUESTIONS = [
  {
    id: 'budget',
    q: "What's your estimated budget for this room?",
    options: [
      { label: 'Under $2,000', value: 'budget' },
      { label: '$2,000 - $5,000', value: 'mid' },
      { label: '$5,000 - $10,000', value: 'premium' },
      { label: 'No limit (Luxury)', value: 'luxury' },
    ],
  },
  {
    id: 'purpose',
    q: "How will you primarily use this space?",
    options: [
      { label: 'Relaxing & Winding Down', value: 'relax' },
      { label: 'Entertaining Guests', value: 'entertain' },
      { label: 'Working & Productivity', value: 'work' },
      { label: 'Family Time & Play', value: 'family' },
    ],
  },
  {
    id: 'feature',
    q: "What's the most important feature?",
    options: [
      { label: 'Comfort & Coziness', value: 'comfort' },
      { label: 'Sleek Aesthetic', value: 'aesthetic' },
      { label: 'Storage & Organization', value: 'storage' },
      { label: 'Natural Light & Openness', value: 'light' },
    ],
  },
];

export default function AiQuiz() {
  const { setAiAnswers, setAiSuggestions, nextStep, prevStep } = useStore();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setLocalAnswers] = useState({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleSelect = (qId, val) => {
    const newAnswers = { ...answers, [qId]: val };
    setLocalAnswers(newAnswers);

    if (currentQ < QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQ((c) => c + 1), 400);
    } else {
      finalizeQuiz(newAnswers);
    }
  };

  const finalizeQuiz = (finalAnswers) => {
    setIsAnalyzing(true);
    setAiAnswers(finalAnswers);
    
    // Simulate AI thinking
    setTimeout(() => {
      // Mock AI suggestions based on answers
      setAiSuggestions({
        layout: 'Optimized for flow',
        palette: 'Warm neutrals with bold accents',
        mustHaves: ['Arc Floor Lamp', 'Modular Sectional', 'Abstract Canvas'],
      });
      setIsAnalyzing(false);
      nextStep();
    }, 2500);
  };

  const skipQuiz = () => {
    nextStep();
  };

  const q = QUESTIONS[currentQ];

  return (
    <div className="ai-quiz gradient-bg">
      <div className="quiz-inner">
        <div className="quiz-header">
          <div className="badge badge-accent">Step 3 of 5</div>
          <button className="btn btn-ghost btn-sm skip-btn" onClick={skipQuiz} disabled={isAnalyzing}>
            Skip for now
          </button>
        </div>

        <div className="quiz-content">
          <AnimatePresence mode="wait">
            {!isAnalyzing ? (
              <motion.div
                key={`q-${currentQ}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="question-container"
              >
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${((currentQ + 1) / QUESTIONS.length) * 100}%` }}
                  />
                </div>
                <h2 className="question-text">{q.q}</h2>
                
                <div className="options-grid">
                  {q.options.map((opt) => (
                    <button
                      key={opt.value}
                      className={`option-btn ${answers[q.id] === opt.value ? 'selected' : ''}`}
                      onClick={() => handleSelect(q.id, opt.value)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="ai-analyzing"
              >
                <div className="ai-spinner" />
                <h2>Our AI is designing your room...</h2>
                <p>Analyzing style preferences, budget, and functional needs.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {!isAnalyzing && (
           <div className="page-nav" style={{marginTop:'auto'}}>
             <button className="btn btn-ghost" onClick={() => currentQ > 0 ? setCurrentQ(c=>c-1) : prevStep()}>
               ← Back
             </button>
           </div>
        )}
      </div>
    </div>
  );
}
