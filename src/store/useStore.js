import { create } from 'zustand';

const DEFAULT_ROOM = {
  type: 'living-room',
  size: 'medium',
  layout: 'standard',
  wallColor: '#e8e0d5',
  wallTexture: 'paint',
  wallpaperPattern: null,
  floorMaterial: 'wood',
  floorColor: '#8B6F4E',
  ceilingHeight: 2.8,
  lightingMode: 'warm',
  lightingIntensity: 0.8,
  ambientLight: true,
  accentLights: false,
  dayMode: 'day',
  cameraMode: 'perspective',
};

const DEFAULT_BUDGET = {
  total: 5000,
  currency: 'USD',
};

export const useStore = create((set, get) => ({
  // ── Navigation ────────────────────────────────
  step: 0,
  setStep: (step) => set({ step }),
  nextStep: () => set((s) => ({ step: Math.min(s.step + 1, 5) })),
  prevStep: () => set((s) => ({ step: Math.max(s.step - 1, 0) })),

  // ── Room base ─────────────────────────────────
  room: { ...DEFAULT_ROOM },
  setRoom: (patch) => set((s) => ({ room: { ...s.room, ...patch } })),

  // ── Style preset ─────────────────────────────
  selectedPreset: null,
  setPreset: (preset) => {
    const presets = get().stylePresets;
    const p = presets.find((x) => x.id === preset);
    if (!p) return;
    set((s) => ({
      selectedPreset: preset,
      room: { ...s.room, wallColor: p.wallColor, floorMaterial: p.floor, wallTexture: p.wallTexture },
    }));
  },

  stylePresets: [
    {
      id: 'minimalist', name: 'Minimalist', desc: 'Clean lines, neutral palette',
      wallColor: '#f5f2ee', wallTexture: 'paint', floor: 'concrete',
      accent: '#c9a96e', thumb: '⬜', colors: ['#f5f2ee', '#e8e2da', '#c9a96e', '#2c2c2c'],
    },
    {
      id: 'modern', name: 'Modern', desc: 'Bold contrasts, sleek materials',
      wallColor: '#1a1a2e', wallTexture: 'paint', floor: 'marble',
      accent: '#7c6df0', thumb: '🔷', colors: ['#1a1a2e', '#16213e', '#7c6df0', '#e0e0e0'],
    },
    {
      id: 'scandinavian', name: 'Scandinavian', desc: 'Warmth, natural materials',
      wallColor: '#faf8f5', wallTexture: 'wood-panel', floor: 'wood',
      accent: '#e8b89a', thumb: '🌿', colors: ['#faf8f5', '#f0ebe3', '#e8b89a', '#5c4a3a'],
    },
    {
      id: 'industrial', name: 'Industrial', desc: 'Raw textures, urban loft',
      wallColor: '#4a4a4a', wallTexture: 'concrete', floor: 'concrete',
      accent: '#c9a96e', thumb: '🏭', colors: ['#4a4a4a', '#2d2d2d', '#c9a96e', '#8b7355'],
    },
    {
      id: 'luxury', name: 'Luxury', desc: 'Opulent finishes, timeless glamour',
      wallColor: '#1c1008', wallTexture: 'wood-panel', floor: 'marble',
      accent: '#c9a96e', thumb: '✨', colors: ['#1c1008', '#2a1a0a', '#c9a96e', '#8b1a1a'],
    },
    {
      id: 'bohemian', name: 'Bohemian', desc: 'Eclectic layers, vibrant',
      wallColor: '#d4a96e', wallTexture: 'paint', floor: 'wood',
      accent: '#e84393', thumb: '🌺', colors: ['#d4a96e', '#c16e3a', '#e84393', '#4a3728'],
    },
  ],

  // ── AI Quiz ────────────────────────────────────
  aiAnswers: {},
  setAiAnswers: (answers) => set({ aiAnswers: answers }),
  aiSuggestions: null,
  setAiSuggestions: (s) => set({ aiSuggestions: s }),

  // ── Furniture ─────────────────────────────────
  placedFurniture: [],
  addFurniture: (item) =>
    set((s) => ({
      placedFurniture: [
        ...s.placedFurniture,
        { ...item, instanceId: `${item.id}-${Date.now()}`, x: 0, y: 0, rotation: 0, scale: 1 },
      ]
    })),
  removeFurniture: (instanceId) =>
    set((s) => ({
      placedFurniture: s.placedFurniture.filter((f) => f.instanceId !== instanceId),
      selectedFurnitureId: s.selectedFurnitureId === instanceId ? null : s.selectedFurnitureId
    })),
  updateFurniture: (instanceId, patch) =>
    set((s) => ({
      placedFurniture: s.placedFurniture.map((f) =>
        f.instanceId === instanceId ? { ...f, ...patch } : f
      ),
    })),
  selectedFurnitureId: null,
  selectFurniture: (id) => set({ selectedFurnitureId: id }),

  // ── Budget ────────────────────────────────────
  budgetTotal: 5000,
  setBudgetTotal: (total) => set({ budgetTotal: total }),

  // Computed budget getter (calculates real-time price including room finishes)
  getRealTimeBudget: () => {
    const s = get();
    const furnitureCost = s.placedFurniture.reduce((sum, item) => sum + item.price, 0);
    
    // Dynamic costs for finishes
    const materialCost = 
      (s.room.floorMaterial === 'marble' ? 1200 : s.room.floorMaterial === 'wood' ? 800 : 400) +
      (s.room.wallTexture === 'wood-panel' ? 900 : s.room.wallTexture === 'concrete' ? 600 : 200);

    return {
      total: s.budgetTotal,
      spent: furnitureCost + materialCost,
      furnitureCost,
      materialCost
    };
  },

  // ── Active panel ──────────────────────────────
  activePanel: 'walls', 
  setActivePanel: (p) => set({ activePanel: p }),

  // ── Project meta ──────────────────────────────
  projectName: 'My Dream Room',
  setProjectName: (name) => set({ projectName: name }),

  // ── Reset ─────────────────────────────────────
  resetAll: () =>
    set({
      step: 0,
      room: { ...DEFAULT_ROOM },
      placedFurniture: [],
      selectedPreset: null,
      aiAnswers: {},
      aiSuggestions: null,
      budgetTotal: 5000,
      activePanel: 'walls',
      selectedFurnitureId: null,
    }),
}));
