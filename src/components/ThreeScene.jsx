import React, { Suspense, useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, TransformControls } from '@react-three/drei';
import { EffectComposer, N8AO, Bloom, ToneMapping } from '@react-three/postprocessing';
import { useStore } from '../store/useStore';
import * as THREE from 'three';

export default function ThreeScene() {
  const { room, selectedFurnitureId, selectFurniture } = useStore();
  const isTopDown = room.cameraMode === 'top';

  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }} onClick={() => selectFurniture(null)}>
      <Canvas
        shadows
        camera={{ position: isTopDown ? [0, 15, 0] : [0, 4, 10], fov: 45 }}
        gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1, powerPreference: "high-performance" }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={[room.dayMode === 'day' ? '#f5f5fa' : '#08080c']} />

        <Suspense fallback={null}>
          <LightingSetup />
          <RoomStructure />
          <FurnitureLayer />
          
          <ContactShadows 
            position={[0, -0.01, 0]} 
            opacity={0.65}
            scale={25} 
            blur={2} 
            far={4.5} 
            resolution={256}  
            color="#000000"
          />

          <PostProcessingEffects />
        </Suspense>

        <OrbitControls 
          makeDefault 
          target={[0, 1, 0]} 
          maxPolarAngle={isTopDown ? 0 : Math.PI / 2 - 0.05}
          minPolarAngle={isTopDown ? 0 : 0}
          enablePan={!selectedFurnitureId}
          enableZoom={true}
          maxDistance={isTopDown ? 25 : 18}
          minDistance={3}
          dampingFactor={0.1} 
        />
      </Canvas>
    </div>
  );
}

// ── Effects ────────────────────────────────────────────────────────
function PostProcessingEffects() {
  const { room } = useStore();
  return (
    <EffectComposer multisampling={0} disableNormalPass>
      <N8AO aoRadius={0.4} intensity={1.5} halfRes color="#000000" />
      <Bloom 
        luminanceThreshold={0.9} 
        mipmapBlur 
        intensity={room.dayMode === 'day' ? 0.2 : 0.8} 
        resolutionScale={0.5}
      />
      <ToneMapping mode={THREE.ACESFilmicToneMapping} />
    </EffectComposer>
  );
}

// ── Lighting ───────────────────────────────────────────────────────
function LightingSetup() {
  const { room } = useStore();
  const intensity = room.lightingIntensity;
  const isDay = room.dayMode === 'day';
  const lightColor = { cool: '#e0f2fe', neutral: '#ffffff', warm: '#fff7ed' }[room.lightingMode];

  return (
    <>
      <ambientLight intensity={isDay ? 0.5 * intensity : 0.05 * intensity} color={lightColor} />
      {isDay && (
        <directionalLight
          castShadow
          position={[8, 12, 5]}
          intensity={1.8 * intensity}
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0005}
          color="#fffdfa"
        >
          <orthographicCamera attach="shadow-camera" args={[-10, 10, 10, -10, 0.5, 30]} />
        </directionalLight>
      )}
      {!isDay && (
        <pointLight position={[0, 4, 0]} intensity={5 * intensity} color={lightColor} castShadow={false} distance={15} decay={2} />
      )}
      <Environment preset={isDay ? "city" : "night"} background={false} blur={0.8} resolution={256} />
    </>
  );
}

// ── Texture Generators ─────────────────────────────────────────────
// Generates perfectly mapped canvas textures for complete realism of every option
function createTexture(type) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  if (type === 'wood' || type === 'wood-panel') {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,512,512);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for(let i=0; i<40; i++) ctx.fillRect(Math.random()*512, 0, Math.random()*15+2, 512);
  } else if (type === 'tile') {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,512,512);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 8; ctx.strokeRect(0,0,512,512);
  } else if (type === 'brick') {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,512,512);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    for (let y = 0; y < 512; y += 64) {
      let offset = (y / 64) % 2 === 0 ? 0 : 64;
      for (let x = -64; x < 512; x += 128) {
        ctx.fillRect(x + offset + 4, y + 4, 120, 56);
      }
    }
  } else if (type === 'concrete') {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,512,512);
    for (let i = 0; i < 5000; i++) {
       ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.1})`;
       ctx.beginPath(); ctx.arc(Math.random()*512, Math.random()*512, Math.random()*3, 0, Math.PI*2); ctx.fill();
    }
  } else if (type === 'wallpaper-floral') {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,512,512);
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for(let i=0; i<10; i++) {
      ctx.beginPath(); ctx.arc(Math.random()*512, Math.random()*512, 40, 0, Math.PI*2); ctx.fill();
    }
  } else if (type === 'wallpaper-geo') {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,512,512);
    ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(512,512); ctx.moveTo(512,0); ctx.lineTo(0,512); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// ── Room Structure ─────────────────────────────────────────────────
function RoomStructure() {
  const { room } = useStore();

  const dims = { small: [6, 3.2, 5], medium: [8, 3.2, 7], large: [10, 3.5, 8], 'open-plan': [14, 3.5, 10] }[room.size] || [8, 3.2, 7];
  const [w, h, d] = dims;

  const textures = useMemo(() => ({
    wood: createTexture('wood'), tile: createTexture('tile'), brick: createTexture('brick'),
    concrete: createTexture('concrete'), floral: createTexture('wallpaper-floral'), geo: createTexture('wallpaper-geo')
  }), []);

  const floorMat = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({ 
      color: room.floorColor, 
      roughness: room.floorMaterial === 'marble' ? 0.05 : 0.6,
      metalness: room.floorMaterial === 'marble' ? 0.2 : 0,
    });
    
    // Pattern logic for ALL active options
    if (['wood', 'herringbone', 'carpet'].includes(room.floorMaterial)) {
      textures.wood.repeat.set(w, d); mat.bumpMap = textures.wood; mat.bumpScale = 0.05;
    } else if (room.floorMaterial === 'tile') {
      textures.tile.repeat.set(w/2, d/2); mat.bumpMap = textures.tile; mat.bumpScale = 0.1;
    } else if (room.floorMaterial === 'concrete') {
      textures.concrete.repeat.set(w, d); mat.bumpMap = textures.concrete; mat.bumpScale = 0.05;
    }
    return mat;
  }, [room.floorColor, room.floorMaterial, w, d, textures]);

  const wallMat = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({ color: room.wallColor, roughness: room.wallTexture === 'paint' ? 0.95 : 0.7 });
    
    // Pattern logic for ALL wall textures
    if (room.wallTexture === 'wood-panel') {
      textures.wood.repeat.set(w*2, h*2); mat.bumpMap = textures.wood; mat.bumpScale = 0.1;
    } else if (room.wallTexture === 'brick') {
      textures.brick.repeat.set(w, h); mat.bumpMap = textures.brick; mat.bumpScale = 0.2;
    } else if (room.wallTexture === 'concrete') {
      textures.concrete.repeat.set(w/2, h/2); mat.bumpMap = textures.concrete; mat.bumpScale = 0.1;
    } else if (room.wallTexture === 'wallpaper-floral') {
      textures.floral.repeat.set(w, h); mat.bumpMap = textures.floral; mat.bumpScale = 0.05;
    } else if (room.wallTexture === 'wallpaper-geo') {
      textures.geo.repeat.set(w, h); mat.bumpMap = textures.geo; mat.bumpScale = 0.08;
    }
    return mat;
  }, [room.wallColor, room.wallTexture, w, h, textures]);

  const baseboardMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fcfcfc', roughness: 0.4 }), []);

  return (
    <group position={[0, 0, 0]} onClick={(e) => e.stopPropagation()}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={floorMat}>
        <planeGeometry args={[w, d]} />
      </mesh>
      {/* Back Wall */}
      <mesh position={[0, h/2, -d/2]} receiveShadow material={wallMat}><boxGeometry args={[w, h, 0.2]} /></mesh>
      <mesh position={[0, 0.075, -d/2 + 0.12]} receiveShadow material={baseboardMat}><boxGeometry args={[w, 0.15, 0.04]} /></mesh>
      {/* Left Wall */}
      {(room.layout !== 'open-plan') && (
        <>
          <mesh position={[-w/2, h/2, 0]} receiveShadow material={wallMat}><boxGeometry args={[0.2, h, d]} /></mesh>
          <mesh position={[-w/2 + 0.12, 0.075, 0]} receiveShadow material={baseboardMat}><boxGeometry args={[0.04, 0.15, d]} /></mesh>
        </>
      )}
      {/* Right Wall */}
      {(room.layout === 'standard' || room.layout === 'studio') && (
        <>
          <mesh position={[w/2, h/2, 0]} receiveShadow material={wallMat}><boxGeometry args={[0.2, h, d]} /></mesh>
          <mesh position={[w/2 - 0.12, 0.075, 0]} receiveShadow material={baseboardMat}><boxGeometry args={[0.04, 0.15, d]} /></mesh>
        </>
      )}
    </group>
  );
}

// ── Furniture Layer & Flawless TransformControls Logic ─────────────
function FurnitureLayer() {
  const { placedFurniture, selectedFurnitureId } = useStore();
  return (
    <group>
      {placedFurniture.map(item => (
        <InteractiveFurniture key={item.instanceId} item={item} isSelected={selectedFurnitureId === item.instanceId} />
      ))}
    </group>
  );
}

function InteractiveFurniture({ item, isSelected }) {
  const { selectFurniture, updateFurniture } = useStore();
  const groupRef = useRef();
  const initialPos = [item.x, 0, item.y];

  return (
    <group>
      {isSelected ? (
        <TransformControls 
          object={groupRef} mode="translate" showY={false}
          onMouseUp={(e) => {
             if (groupRef.current) updateFurniture(item.instanceId, { x: groupRef.current.position.x, y: groupRef.current.position.z });
          }}
        />
      ) : null}
      <group ref={groupRef} position={initialPos} onClick={(e) => { e.stopPropagation(); selectFurniture(item.instanceId); }}>
        <ProceduralModel item={item} isSelected={isSelected} />
      </group>
    </group>
  );
}

// ── Procedural Models ──────────────────────────────────────────────
function ProceduralModel({ item, isSelected }) {
  const w = item.width / 100;
  const d = item.depth / 100;
  const baseColor = isSelected ? new THREE.Color(item.color).lerp(new THREE.Color('#fff'), 0.25) : item.color;
  
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.85, metalness: 0.1 }), [baseColor]);
  
  const cat = item.category;

  // SOFAS & SEATING
  if (cat === 'Seating' && item.name.toLowerCase().includes('sofa')) {
    const h = 0.4; const backH = 0.8;
    return (
      <group>
        <mesh position={[0, h/2, 0]} castShadow receiveShadow material={mat}><boxGeometry args={[w, h, d*0.9]} /></mesh>
        <mesh position={[0, backH/2 + 0.1, -d/2 + 0.1]} castShadow receiveShadow material={mat}><boxGeometry args={[w, backH, 0.2]} /></mesh>
        <mesh position={[-w/2 + 0.1, 0.5, 0]} castShadow receiveShadow material={mat}><boxGeometry args={[0.2, 0.6, d]} /></mesh>
        <mesh position={[w/2 - 0.1, 0.5, 0]} castShadow receiveShadow material={mat}><boxGeometry args={[0.2, 0.6, d]} /></mesh>
      </group>
    );
  }

  // BEDS
  if (cat === 'Beds') {
    const headboard = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2c2c2c' }), []);
    return (
      <group>
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow material={mat}><boxGeometry args={[w, 0.6, d]} /></mesh>
        <mesh position={[0, 0.9, -d/2 + 0.05]} castShadow material={headboard}><boxGeometry args={[w * 1.05, 1.2, 0.1]} /></mesh>
        {/* Pillows */}
        <mesh position={[-0.4, 0.65, -d/2 + 0.3]} castShadow material={new THREE.MeshStandardMaterial({color:'#ffffff'})}><boxGeometry args={[0.6, 0.15, 0.4]} /></mesh>
        <mesh position={[0.4, 0.65, -d/2 + 0.3]} castShadow material={new THREE.MeshStandardMaterial({color:'#ffffff'})}><boxGeometry args={[0.6, 0.15, 0.4]} /></mesh>
      </group>
    );
  }

  // TABLES & VANITIES
  if (cat === 'Tables') {
    const isRound = item.name.includes('Round');
    const isVanity = item.id === 'vanity'; 
    const isDesk = item.name.includes('Desk');
    const h = (isVanity || isDesk) ? 0.75 : 0.45;
    const legColor = useMemo(() => new THREE.MeshStandardMaterial({ color: '#222', roughness: 0.3, metalness: 0.8 }), []);
    const mirrorMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0, metalness: 1 }), []);
    
    return (
      <group>
        <mesh position={[0, h, 0]} castShadow receiveShadow material={mat}>
          {isRound ? <cylinderGeometry args={[w/2, w/2, 0.05, 32]} /> : <boxGeometry args={[w, 0.05, d]} />}
        </mesh>
        <mesh position={[-w/2 + 0.1, h/2, -d/2 + 0.1]} castShadow receiveShadow material={legColor}><cylinderGeometry args={[0.02, 0.02, h, 8]} /></mesh>
        <mesh position={[w/2 - 0.1, h/2, -d/2 + 0.1]} castShadow receiveShadow material={legColor}><cylinderGeometry args={[0.02, 0.02, h, 8]} /></mesh>
        <mesh position={[-w/2 + 0.1, h/2, d/2 - 0.1]} castShadow receiveShadow material={legColor}><cylinderGeometry args={[0.02, 0.02, h, 8]} /></mesh>
        <mesh position={[w/2 - 0.1, h/2, d/2 - 0.1]} castShadow receiveShadow material={legColor}><cylinderGeometry args={[0.02, 0.02, h, 8]} /></mesh>
        
        {/* ADD MIRROR EXTENSION IF VANITY */}
        {isVanity && (
          <group position={[0, h + 0.5, -d/2 + 0.05]}>
            {/* Mirror Frame */}
            <mesh castShadow material={new THREE.MeshStandardMaterial({color: '#e8b89a'})}><cylinderGeometry args={[0.42, 0.42, 0.05, 32]} rotation={[Math.PI/2, 0, 0]} /></mesh>
            {/* Mirror Glass */}
            <mesh position={[0, 0, 0.026]} material={mirrorMat}><cylinderGeometry args={[0.4, 0.4, 0.01, 32]} rotation={[Math.PI/2, 0, 0]} /></mesh>
          </group>
        )}
      </group>
    );
  }

  // DESKS
  if (cat === 'Desks') {
    const legColor = useMemo(() => new THREE.MeshStandardMaterial({ color: '#222', roughness: 0.3, metalness: 0.8 }), []);
    return (
      <group>
        <mesh position={[0, 0.75, 0]} castShadow receiveShadow material={mat}><boxGeometry args={[w, 0.05, d]} /></mesh>
        <mesh position={[-w/2 + 0.2, 0.375, 0]} castShadow material={legColor}><boxGeometry args={[0.05, 0.75, d-0.1]} /></mesh>
        <mesh position={[w/2 - 0.2, 0.375, 0]} castShadow material={legColor}><boxGeometry args={[0.05, 0.75, d-0.1]} /></mesh>
      </group>
    );
  }

  // PLANTS
  if (cat === 'Plants') {
    const potColor = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e8e0d5', roughness: 0.2 }), []);
    const leafColor = useMemo(() => new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.6, side: THREE.DoubleSide }), [baseColor]);
    return (
      <group>
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow material={potColor}><cylinderGeometry args={[0.2, 0.15, 0.4, 32]} /></mesh>
        <mesh position={[0, 0.8, 0]} castShadow material={leafColor}><sphereGeometry args={[0.3, 16, 16]} /></mesh>
      </group>
    );
  }

  // STORAGE & WARDROBES
  if (cat === 'Storage') {
    const isWardrobe = item.id === 'wardrobe';
    const h = isWardrobe ? 2.2 : 1.8;
    return (
      <group>
        <mesh position={[0, h/2, 0]} castShadow receiveShadow material={mat}><boxGeometry args={[w, h, d]} /></mesh>
        {/* Drawers / Doors decoration */}
        <mesh position={[0, h/2, d/2 + 0.01]} material={new THREE.MeshStandardMaterial({color:'#ffffff', opacity:0.1, transparent:true})}><planeGeometry args={[w*0.9, h*0.9]} /></mesh>
      </group>
    );
  }

  // RUGS & CURTAINS (Decor)
  if (cat === 'Decor') {
    if (item.id === 'rug-round') {
      return (
        <mesh position={[0, 0.01, 0]} receiveShadow rotation={[-Math.PI/2, 0, 0]} material={mat}>
          <circleGeometry args={[w/2, 64]} />
        </mesh>
      );
    }
    if (item.id === 'curtains') {
      return (
        <group position={[0, 1.4, -0.4]}>
          <mesh castShadow receiveShadow material={mat}><boxGeometry args={[w, 2.8, 0.1]} /></mesh>
        </group>
      );
    }
  }

  // Default box 
  const defaultH = 0.5;
  return (
    <group>
      <mesh position={[0, defaultH/2, 0]} castShadow receiveShadow material={mat}><boxGeometry args={[w, defaultH, d]} /></mesh>
    </group>
  );
}
