'use client';
import './index.css';
import * as THREE from 'three';
import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Canvas, extend, useThree, useFrame } from '@react-three/fiber';
import {
  useGLTF,
  useTexture,
  Environment,
  Lightformer,
} from '@react-three/drei';
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
} from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline';

extend({ MeshLineGeometry, MeshLineMaterial });

const GLTF_PATH = '/assets/kartu.glb';
const TEXTURE_PATH = '/assets/bandd.png';

useGLTF.preload(GLTF_PATH);
useTexture.preload(TEXTURE_PATH);

export default function App() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return (
    <div
      className="responsive-wrapper"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      <Canvas
        gl={{ alpha: true }}
        camera={{ position: [0, 0, 13], fov: 25 }}
        style={{
          background: 'transparent',
          width: '100%',
          height: '100%',
          pointerEvents: isMobile ? 'none' : 'auto',
        }}
      >
        <ambientLight intensity={Math.PI} />

        <Scene isMobile={isMobile} />

        <Environment blur={0.75}>
          <Lightformer
            intensity={2}
            color="white"
            position={[0, -1, 5]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={3}
            color="white"
            position={[-1, -1, 1]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={3}
            color="white"
            position={[1, 1, 1]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={10}
            color="white"
            position={[-10, 0, 14]}
            rotation={[0, Math.PI / 2, Math.PI / 3]}
            scale={[100, 10, 1]}
          />
        </Environment>
      </Canvas>
    </div>
  );
}

function Scene({ isMobile }) {
  return (
    <Physics
      key={isMobile ? 'mobile' : 'desktop'}
      interpolate
      gravity={[0, -40, 0]}
      timeStep={1 / 60}
    >
      {!isMobile && <Band isMobile={isMobile} />}
    </Physics>
  );
}

function Band({ isMobile, maxSpeed = 50, minSpeed = 10 }) {
  const band = useRef();
  const fixed = useRef();
  const j1 = useRef();
  const j2 = useRef();
  const j3 = useRef();
  const card = useRef();

  const vec = new THREE.Vector3();
  const ang = new THREE.Vector3();
  const rot = new THREE.Vector3();
  const dir = new THREE.Vector3();

  const segmentProps = {
    type: 'dynamic',
    canSleep: true,
    colliders: false,
    angularDamping: 4,
    linearDamping: 4,
  };

  const { nodes, materials } = useGLTF(GLTF_PATH);
  const texture = useTexture(TEXTURE_PATH);
  const { width, height } = useThree((state) => state.size);

  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ])
  );

  const [dragged, drag] = useState(false);
  const [hovered, hover] = useState(false);
  const canDrag = !isMobile;

  useSphericalJoint(fixed, j1, [[0, 0, 0], [-0.4, 0, 0]]);
  useSphericalJoint(j1, j2, [[0.4, 0, 0], [-0.4, 0, 0]]);
  useSphericalJoint(j2, j3, [[0.4, 0, 0], [-0.4, 0, 0]]);
  useSphericalJoint(j3, card, [[0.4, 0, 0], [0, 1.45, 0]]);

  // Canvas Texture state
  const imagesLoadedRef = useRef(false);
  const cardFaceImgRef = useRef(null);
  const canvasRef = useRef(null);

  const logToServer = (msg) => {
    if (typeof window !== 'undefined') {
      fetch('/api/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ msg }),
      }).catch(() => {});
    }
  };

  // Create canvas element inside useMemo
  const cardCanvas = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    canvasRef.current = canvas;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0B0B0F';
    ctx.fillRect(0, 0, 1024, 1024);

    return canvas;
  }, []);

  // Create CanvasTexture inside useMemo
  const canvasTexture = useMemo(() => {
    if (!cardCanvas) return null;
    const texture = new THREE.CanvasTexture(cardCanvas);
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [cardCanvas]);

  // Set the CanvasTexture on the GLTF material
  useEffect(() => {
    const targetMaterial = nodes.card?.material || materials.base;
    if (targetMaterial && canvasTexture) {
      targetMaterial.map = canvasTexture;
      targetMaterial.color.set('#ffffff'); // Reset color to white so texture is fully bright
      targetMaterial.roughness = 0.35;
      targetMaterial.metalness = 0.1;
      targetMaterial.clearcoat = 1.0;
      targetMaterial.clearcoatRoughness = 0.1;
      targetMaterial.needsUpdate = true;
      logToServer('Successfully bound CanvasTexture to GLTF material.');
    }
  }, [nodes.card, materials.base, canvasTexture]);

  // Load the cropped static card face image
  useEffect(() => {
    const img = new Image();
    img.src = '/assets/card_face.jpg?v=' + Date.now();
    img.onload = () => {
      imagesLoadedRef.current = true;
      logToServer('card_face.jpg loaded successfully.');
    };
    img.onerror = (e) => logToServer('Error loading card_face.jpg: ' + (e.message || 'unknown error'));
    cardFaceImgRef.current = img;
  }, []);

  // Canvas drawing function mapping front to left-half and back to right-half of texture
  const drawCanvas = (ctx, opacity, roleIndex) => {
    ctx.clearRect(0, 0, 1024, 1024);

    // 1. Draw Front Face on the LEFT-HALF (U: 0 to 0.5, V: 0 to 0.755 => 512 x 773)
    if (cardFaceImgRef.current && imagesLoadedRef.current && cardFaceImgRef.current.complete && cardFaceImgRef.current.naturalWidth > 0) {
      // Draw full card template with exact 0.662 aspect ratio matching the 512x773 UV bounds (no stretching/distortion)
      ctx.drawImage(cardFaceImgRef.current, 156, 20, 649, 980, 0, 0, 512, 773);

      // Cover the original static role text "AIML STUDENT"
      ctx.fillStyle = '#0E0F14';
      ctx.fillRect(80, 470, 352, 32);

      // Redraw subtle grid lines in covered area for seamless blending
      ctx.strokeStyle = 'rgba(0, 163, 255, 0.05)';
      ctx.lineWidth = 1.5;
      const gridSpacing = 20;
      for (let x = 90; x < 420; x += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 470);
        ctx.lineTo(x, 502);
        ctx.stroke();
      }
      
      // Draw the animated role text centered in the front face (X: 256)
      const rolesList = ['FULL STACK DEVELOPER', 'AI/ML ENGINEER'];
      ctx.fillStyle = `rgba(0, 163, 255, ${opacity})`;
      ctx.font = '600 17px "Outfit", "Inter", "Space Grotesk", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if ('letterSpacing' in ctx) {
        ctx.letterSpacing = '2.5px';
      }
      ctx.shadowColor = 'rgba(0, 163, 255, 0.4)';
      ctx.shadowBlur = 10;
      ctx.fillText(rolesList[roleIndex], 256, 486);
      ctx.shadowBlur = 0;
      if ('letterSpacing' in ctx) {
        ctx.letterSpacing = '0px';
      }
    } else {
      // Fallback dark color
      ctx.fillStyle = '#0B0B0F';
      ctx.fillRect(0, 0, 512, 773);
    }

    // 2. Draw Back Face on the RIGHT-HALF (U: 0.5 to 1.0, V: 0 to 0.755 => 512 x 773)
    ctx.fillStyle = '#090A0F';
    ctx.fillRect(512, 0, 512, 773);

    ctx.strokeStyle = 'rgba(0, 163, 255, 0.03)';
    ctx.lineWidth = 1.5;
    const backGridSpacing = 30;
    for (let x = 512; x < 1024; x += backGridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 773);
      ctx.stroke();
    }
    for (let y = 0; y < 773; y += backGridSpacing) {
      ctx.beginPath();
      ctx.moveTo(512, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }
  };

  const roleState = useRef({
    opacity: 1,
    roleIndex: 0,
    time: 0,
    state: 'visible',
  });

  useEffect(() => {
    if (hovered && canDrag) {
      document.body.style.cursor = dragged ? 'grabbing' : 'grab';
      return () => (document.body.style.cursor = 'auto');
    }
  }, [hovered, dragged, canDrag]);

  useFrame((state, delta) => {
    if (dragged && card.current && canDrag) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));

      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());

      // Convert local click offset to world space based on current card rotation
      const cardPos = card.current.translation();
      const cardRot = card.current.rotation();
      const cardQuat = new THREE.Quaternion(cardRot.x, cardRot.y, cardRot.z, cardRot.w);
      const worldClickOffset = new THREE.Vector3().copy(dragged).applyQuaternion(cardQuat);

      const targetX = vec.x - worldClickOffset.x;
      let targetY = vec.y - worldClickOffset.y;
      const targetZ = vec.z - worldClickOffset.z;

      const screenY = state.pointer.y;
      const limit = isMobile ? -0.1 : -0.2;

      if (screenY < limit) targetY = card.current.translation().y;

      // Apply dynamic velocity towards target to preserve physics solver behavior
      const vx = (targetX - cardPos.x) * 25;
      const vy = (targetY - cardPos.y) * 25;
      const vz = (targetZ - cardPos.z) * 25;

      card.current.setLinvel({ x: vx, y: vy, z: vz }, true);
    }

    if (fixed.current && j1.current && j2.current && j3.current && card.current) {
      let hasNaN = false;
      const transList = [];
      [j1, j2, j3, fixed].forEach((ref) => {
        const trans = ref.current?.translation();
        if (!trans || isNaN(trans.x) || isNaN(trans.y) || isNaN(trans.z)) {
          hasNaN = true;
        }
        transList.push(trans);
      });

      if (hasNaN) {
        logToServer("NaN detected in translations: " + JSON.stringify(transList));
      }

      if (!hasNaN) {
        // Calculate the exact world position of the card clamp
        const cardPos = card.current.translation();
        const cardRot = card.current.rotation();
        const localAnchor = new THREE.Vector3(0, 1.45, 0);
        const cardQuat = new THREE.Quaternion(cardRot.x, cardRot.y, cardRot.z, cardRot.w);
        localAnchor.applyQuaternion(cardQuat);
        const cardAnchorWorld = new THREE.Vector3(cardPos.x, cardPos.y, cardPos.z).add(localAnchor);

        // Map the 5 control points without JS lag to prevent visual stretching
        curve.points[0].copy(cardAnchorWorld);
        curve.points[1].copy(j3.current.translation());
        curve.points[2].copy(j2.current.translation());
        curve.points[3].copy(j1.current.translation());
        curve.points[4].copy(fixed.current.translation());

        if (band.current?.geometry) {
          const geo = band.current.geometry;
          if (!geo.computeBoundingSphereOverridden) {
            geo.computeBoundingSphereOverridden = true;
            geo.computeBoundingSphere = () => {
              if (!geo.boundingSphere) {
                geo.boundingSphere = new THREE.Sphere();
              }
              geo.boundingSphere.set(new THREE.Vector3(0, 0, 0), 20);
            };
            geo.computeBoundingBox = () => {
              if (!geo.boundingBox) {
                geo.boundingBox = new THREE.Box3();
              }
              geo.boundingBox.set(new THREE.Vector3(-20, -20, -20), new THREE.Vector3(20, 20, 20));
            };
          }
          geo.setPoints(curve.getPoints(32));
        }
      }

      const cardAng = card.current.angvel();
      const cardRot = card.current.rotation();
      if (cardAng && cardRot && !isNaN(cardAng.x) && !isNaN(cardRot.y)) {
        ang.copy(cardAng);
        rot.copy(cardRot);
        // Apply damping & restoring torque to X, Y, and Z axes to keep card facing camera and upright
        card.current.setAngvel({
          x: ang.x - rot.x * 0.2,
          y: ang.y - rot.y * 0.25,
          z: ang.z - rot.z * 0.2,
        });
      }
    }

    // Role text switching animation update
    const anim = roleState.current;
    anim.time += delta;

    if (anim.state === 'visible') {
      if (anim.time >= 3.0) {
        anim.state = 'fading_out';
        anim.time = 0;
      }
    } else if (anim.state === 'fading_out') {
      anim.opacity -= delta * 3;
      if (anim.opacity <= 0) {
        anim.opacity = 0;
        anim.roleIndex = (anim.roleIndex + 1) % 2;
        anim.state = 'fading_in';
        anim.time = 0;
      }
    } else if (anim.state === 'fading_in') {
      anim.opacity += delta * 3;
      if (anim.opacity >= 1) {
        anim.opacity = 1;
        anim.state = 'visible';
        anim.time = 0;
      }
    }

    // Draw to Canvas & Update Texture
    const targetMaterial = nodes.card?.material || materials.base;
    if (canvasTexture) {
      try {
        const ctx = cardCanvas.getContext('2d');
        drawCanvas(ctx, anim.opacity, anim.roleIndex);
        canvasTexture.needsUpdate = true;
      } catch (err) {
        logToServer('Error drawing ID card canvas: ' + err.message + ' ' + err.stack);
      }
    }
  });

  curve.curveType = 'chordal';

  useEffect(() => {
    if (texture) {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.needsUpdate = true;
    }
  }, [texture]);

  return (
    <>
      <group position={[1.75, 4, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.4, 0, 0]} ref={j1} {...segmentProps}><BallCollider args={[0.1]} /></RigidBody>
        <RigidBody position={[1.2, 0, 0]} ref={j2} {...segmentProps}><BallCollider args={[0.1]} /></RigidBody>
        <RigidBody position={[2.0, 0, 0]} ref={j3} {...segmentProps}><BallCollider args={[0.1]} /></RigidBody>

        <RigidBody
          position={[2.4, -1.45, 0]}
          ref={card}
          {...segmentProps}
          type="dynamic"
        >
          <CuboidCollider args={[0.8, 1.125, 0.01]} />

          <group
            scale={2.25}
            position={[0, -1.2, -0.05]}
            onPointerOver={() => canDrag && hover(true)}
            onPointerOut={() => canDrag && hover(false)}
            onPointerUp={(e) => {
              if (!canDrag) return;
              e.target.releasePointerCapture(e.pointerId);
              drag(false);
            }}
            onPointerDown={(e) => {
              if (!canDrag) return;
              e.target.setPointerCapture(e.pointerId);
              const cardPos = card.current.translation();
              const cardRot = card.current.rotation();
              const worldClick = new THREE.Vector3().copy(e.point);
              const cardQuatInv = new THREE.Quaternion(cardRot.x, cardRot.y, cardRot.z, cardRot.w).invert();
              const localClick = worldClick.clone().sub(new THREE.Vector3(cardPos.x, cardPos.y, cardPos.z)).applyQuaternion(cardQuatInv);
              drag(localClick);
            }}
          >
            <mesh geometry={nodes.card.geometry} material={materials.base} />
            <mesh geometry={nodes.clip.geometry} material={materials.metal} />
            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
          </group>
        </RigidBody>
      </group>

      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          transparent
          opacity={0.9}
          color="white"
          depthTest={false}
          resolution={[width, height]}
          useMap={1}
          map={texture}
          repeat={[-4, 1]}
          lineWidth={1}
        />
      </mesh>
    </>
  );
}