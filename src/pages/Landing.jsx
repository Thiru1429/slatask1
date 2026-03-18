import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import '../styles/Landing.css';

const features = [
  { icon: '🏠', title: 'Design Any Room', desc: 'Living room, bedroom, office or kitchen — start from a curated base.' },
  { icon: '🎨', title: 'Infinite Customization', desc: 'Walls, floors, lighting, furniture — personalize every pixel.' },
  { icon: '🤖', title: 'AI Style Engine', desc: 'Answer a few questions and let AI suggest the perfect layout for you.' },
  { icon: '💰', title: 'Real Products & Prices', desc: 'Every item links to a real product. Track your budget in real time.' },
];

const stats = [
  { value: '10K+', label: 'Rooms Designed' },
  { value: '500+', label: 'Furniture Pieces' },
  { value: '6', label: 'Style Presets' },
  { value: '4', label: 'Room Types' },
];

export default function Landing() {
  const nextStep = useStore((s) => s.nextStep);

  return (
    <div className="landing gradient-bg noise">
      {/* Hero */}
      <section className="landing-hero">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.2, 0, 0.2, 1] }}
        >
          <div className="badge badge-gold" style={{ marginBottom: '1.5rem' }}>
            <span>✦</span> Premium Interior Design Studio
          </div>

          <h1 className="section-title hero-title">
            Your Dream Space,<br />
            <span className="text-gold">Designed by You</span>
          </h1>
          <div className="divider" style={{ margin: '1.5rem 0' }} />
          <p className="section-sub hero-sub">
            Transform your vision into reality. Craft, style, and furnish your perfect room with our immersive design studio — powered by AI, inspired by the world's finest interiors.
          </p>

          <div className="hero-actions" style={{ marginTop: '2.5rem' }}>
            <button className="btn btn-gold btn-lg" onClick={nextStep}>
              Start Designing ✦
            </button>
            <button className="btn btn-ghost btn-lg" onClick={nextStep}>
              View Gallery
            </button>
          </div>

          <div className="hero-stats">
            {stats.map((s) => (
              <div key={s.label} className="stat-item">
                <span className="stat-value text-gold">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.2, 0, 0.2, 1] }}
        >
          <RoomPreview3D />
        </motion.div>
      </section>

      {/* Features */}
      <section className="landing-features">
        <motion.div
          className="features-header"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title" style={{ textAlign: 'center', fontSize: 'clamp(1.5rem,3vw,2.5rem)' }}>
            Everything You Need to Create
          </h2>
          <p className="section-sub" style={{ textAlign: 'center', margin: '1rem auto 0' }}>
            A complete design toolkit at your fingertips
          </p>
        </motion.div>

        <div className="features-grid">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className="feature-card glass"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
            >
              <div className="feature-icon">{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          style={{ textAlign: 'center', marginTop: '3rem' }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <button className="btn btn-accent btn-lg" onClick={nextStep}>
            Begin Your Journey →
          </button>
        </motion.div>
      </section>

      {/* Testimonial strip */}
      <section className="landing-quote">
        <blockquote>
          <span className="quote-mark">"</span>
          Every detail reflects your style. Every choice tells your story.
          <span className="quote-mark">"</span>
        </blockquote>
        <cite>— The Interior Studio Philosophy</cite>
      </section>
    </div>
  );
}

// ── Isometric 3D Room Preview (pure CSS/SVG) ────────────────────
function RoomPreview3D() {
  return (
    <div className="room3d-container">
      <div className="room3d">
        {/* Floor */}
        <div className="room3d-floor" />
        {/* Left wall */}
        <div className="room3d-wall-left" />
        {/* Right wall */}
        <div className="room3d-wall-right" />
        {/* Furniture pieces */}
        <div className="room3d-sofa" />
        <div className="room3d-table" />
        <div className="room3d-plant" />
        <div className="room3d-lamp" />
        {/* Ambient glow */}
        <div className="room3d-glow" />
      </div>
      {/* Floating labels */}
      <motion.div
        className="floating-chip chip-1"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        🛋️ Custom Sofa · $1,299
      </motion.div>
      <motion.div
        className="floating-chip chip-2"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
      >
        🎨 Linen Walls
      </motion.div>
      <motion.div
        className="floating-chip chip-3"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      >
        💡 Warm Lighting
      </motion.div>
    </div>
  );
}
