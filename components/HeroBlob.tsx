'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { createNoise3D } from 'simplex-noise';

function BlobMesh() {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<any>(null);
  const { viewport, pointer } = useThree();
  
  // Create noise function
  const noise3D = useMemo(() => createNoise3D(), []);

  // Create base geometry
  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1.5, 64);
    // Store original positions for noise calculation
    geo.userData.originalPositions = geo.attributes.position.clone();
    return geo;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;

    const time = state.clock.getElapsedTime();
    const positions = meshRef.current.geometry.attributes.position;
    const originalPositions = meshRef.current.geometry.userData.originalPositions;

    // Animate vertices with simplex noise
    for (let i = 0; i < positions.count; i++) {
      const x = originalPositions.getX(i);
      const y = originalPositions.getY(i);
      const z = originalPositions.getZ(i);

      // Calculate noise value
      const noise = noise3D(
        x * 0.8 + time * 0.3,
        y * 0.8 + time * 0.3,
        z * 0.8 + time * 0.3
      );

      // Apply noise to position
      const displacement = 1 + noise * 0.3;
      positions.setXYZ(i, x * displacement, y * displacement, z * displacement);
    }

    positions.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();

    // Mouse interaction - slight rotation follow
    const targetX = (pointer.x * viewport.width) / 10;
    const targetY = (pointer.y * viewport.height) / 10;
    
    meshRef.current.rotation.x += (targetY - meshRef.current.rotation.x) * 0.05;
    meshRef.current.rotation.y += (targetX - meshRef.current.rotation.y) * 0.05;
    
    // Base rotation
    meshRef.current.rotation.z += 0.002;
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <MeshTransmissionMaterial
        ref={materialRef}
        background={new THREE.Color('#E8DCC8')}
        transmission={1}
        roughness={0}
        thickness={1.5}
        ior={1.5}
        chromaticAberration={0.06}
        anisotropy={0.1}
        distortion={0.1}
        distortionScale={0.3}
        temporalDistortion={0.1}
        clearcoat={1}
        attenuationDistance={0.5}
        attenuationColor="#4A7C3F"
        color="#ffffff"
      />
    </mesh>
  );
}

export default function HeroBlob() {
  return (
    <div className="w-full h-full relative overflow-visible pointer-events-none">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }} style={{ background: 'transparent' }} gl={{ alpha: true }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} color="#4A7C3F" />
        <directionalLight position={[-10, -10, -5]} intensity={1} color="#8B1A1A" />
        <BlobMesh />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
