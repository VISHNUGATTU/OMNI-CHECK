import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { KineticLogoCenterpiece } from '../brand/OmniCheckBrand';

/**
 * OmniCheck3DCore — Live interactive Three.js 3D sculpture of the OMNI-CHECK
 * Multi-Agent Provenance Control Kernel (Carbon Open-C orbit + Emerald O Control
 * Kernel + Triad Agent Nodes + Burnished Gold Verdict Beam).
 * Transparent canvas floating seamlessly over pure warm ivory light surfaces.
 */
export default function OmniCheck3DCore({ className = 'w-full h-[320px]' }) {
  const mountRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return undefined;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, 240);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 7.6);

    // Bright Warm Daylight Studio Lighting
    const ambient = new THREE.AmbientLight(0xfffdf7, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const emeraldRim = new THREE.PointLight(0x10b981, 3.6, 18);
    emeraldRim.position.set(-4.5, 2.2, 3.5);
    scene.add(emeraldRim);

    const goldFill = new THREE.PointLight(0xf59e0b, 3.2, 18);
    goldFill.position.set(4.6, -2.0, 3.6);
    scene.add(goldFill);

    const root = new THREE.Group();
    scene.add(root);

    // 1. Matte Brushed Carbon Open-C Architectural Orbit Ring
    const carbonMat = new THREE.MeshPhysicalMaterial({
      color: 0x181715,
      metalness: 0.45,
      roughness: 0.28,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
    });
    const openCGeo = new THREE.TorusGeometry(1.92, 0.17, 28, 96, Math.PI * 1.48);
    const openCMesh = new THREE.Mesh(openCGeo, carbonMat);
    openCMesh.rotation.z = Math.PI * 0.26;
    root.add(openCMesh);

    // 2. Central Emerald Glass Control Kernel ('O' Ring + Crystal Icosahedron)
    const emeraldMat = new THREE.MeshPhysicalMaterial({
      color: 0x059669,
      emissive: 0x064e3b,
      emissiveIntensity: 0.35,
      metalness: 0.18,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const kernelRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.16, 28, 72), emeraldMat);
    root.add(kernelRing);

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.35,
      metalness: 0.1,
      roughness: 0.06,
      transparent: true,
      opacity: 0.88,
      clearcoat: 1,
    });
    const innerCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crystalMat);
    root.add(innerCrystal);

    // 3. Burnished Gold Verdict Sphere & Output Conduit Bridge (0 deg)
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.28,
      metalness: 0.72,
      roughness: 0.18,
      clearcoat: 0.9,
    });
    const goldNode = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 32), goldMat);
    goldNode.position.set(1.92, 0, 0);
    root.add(goldNode);

    const bridgeGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.05, 16);
    const goldBridge = new THREE.Mesh(bridgeGeo, goldMat);
    goldBridge.rotation.z = Math.PI / 2;
    goldBridge.position.set(1.28, 0, 0);
    root.add(goldBridge);

    // 4. Two Emerald Input Agent Spheres at -120 deg and +120 deg + Provenance Spokes
    const spokeAngles = [(Math.PI * 2) / 3, -(Math.PI * 2) / 3];
    const agentNodes = spokeAngles.map((ang) => {
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 28), emeraldMat);
      node.position.set(Math.cos(ang) * 1.92, Math.sin(ang) * 1.92, 0);
      root.add(node);

      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.02, 14), emeraldMat);
      spoke.position.set(Math.cos(ang) * 1.28, Math.sin(ang) * 1.28, 0);
      spoke.rotation.z = ang - Math.PI / 2;
      root.add(spoke);
      return node;
    });

    // 5. Three Concentric 3D Logo-Colored Gyroscopic Rings (Green, Orange, Black)
    const gyroRingGreen = new THREE.Mesh(
      new THREE.TorusGeometry(2.38, 0.026, 16, 108),
      new THREE.MeshPhysicalMaterial({
        color: 0x059669,
        metalness: 0.4,
        roughness: 0.22,
        clearcoat: 0.8,
        transparent: true,
        opacity: 0.82,
      })
    );
    gyroRingGreen.rotation.x = Math.PI * 0.36;
    gyroRingGreen.rotation.y = Math.PI * 0.16;
    root.add(gyroRingGreen);

    const gyroRingOrange = new THREE.Mesh(
      new THREE.TorusGeometry(2.62, 0.024, 16, 108),
      new THREE.MeshPhysicalMaterial({
        color: 0xea7a08,
        emissive: 0xb45309,
        emissiveIntensity: 0.18,
        metalness: 0.55,
        roughness: 0.2,
        clearcoat: 0.85,
        transparent: true,
        opacity: 0.82,
      })
    );
    gyroRingOrange.rotation.x = -Math.PI * 0.32;
    gyroRingOrange.rotation.y = -Math.PI * 0.22;
    root.add(gyroRingOrange);

    const gyroRingBlack = new THREE.Mesh(
      new THREE.TorusGeometry(2.86, 0.026, 16, 108),
      new THREE.MeshPhysicalMaterial({
        color: 0x141311,
        metalness: 0.45,
        roughness: 0.25,
        clearcoat: 0.9,
        transparent: true,
        opacity: 0.78,
      })
    );
    gyroRingBlack.rotation.x = Math.PI * 0.14;
    gyroRingBlack.rotation.y = Math.PI * 0.44;
    root.add(gyroRingBlack);

    // 6. Travelling Proof Packets Along Spokes
    const packetMatGold = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    const packetMatMint = new THREE.MeshBasicMaterial({ color: 0xa7f3d0 });
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), packetMatMint);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), packetMatMint);
    const pOut = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), packetMatGold);
    root.add(p1, p2, pOut);

    // Interactive Cursor Parallax
    const targetRot = { x: 0.18, y: -0.22 };
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      targetRot.y = Math.max(-0.55, Math.min(0.55, nx * 0.45));
      targetRot.x = Math.max(-0.4, Math.min(0.4, ny * 0.32));
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let rafId = null;
    const startTime = performance.now();

    const animate = () => {
      const t = (performance.now() - startTime) * 0.001;

      if (!reducedMotion) {
        root.position.y = Math.sin(t * 1.4) * 0.12;
        root.rotation.y += (targetRot.y + Math.sin(t * 0.55) * 0.22 - root.rotation.y) * 0.045;
        root.rotation.x += (targetRot.x + Math.cos(t * 0.45) * 0.09 - root.rotation.x) * 0.045;

        innerCrystal.rotation.y = t * 1.1;
        innerCrystal.rotation.x = t * 0.7;

        gyroRingGreen.rotation.z = t * 0.38;
        gyroRingOrange.rotation.z = -t * 0.31;
        gyroRingBlack.rotation.z = t * 0.24;
        gyroRingBlack.rotation.x = Math.PI * 0.14 + Math.sin(t * 0.4) * 0.08;

        // Animate glowing packets along input -> kernel -> gold output
        const f1 = (t * 0.65) % 1;
        const f2 = (t * 0.65 + 0.5) % 1;
        const fOut = (t * 0.65 + 0.35) % 1;

        const rIn1 = 1.92 - f1 * 1.15;
        p1.position.set(Math.cos(spokeAngles[0]) * rIn1, Math.sin(spokeAngles[0]) * rIn1, 0.18);

        const rIn2 = 1.92 - f2 * 1.15;
        p2.position.set(Math.cos(spokeAngles[1]) * rIn2, Math.sin(spokeAngles[1]) * rIn2, 0.18);

        pOut.position.set(0.75 + fOut * 1.15, 0, 0.2);

        // Subtle pulse on triad spheres
        const s = 1 + Math.sin(t * 2.8) * 0.06;
        goldNode.scale.setScalar(s);
        agentNodes[0].scale.setScalar(1 + Math.sin(t * 2.8 + 1.2) * 0.05);
        agentNodes[1].scale.setScalar(1 + Math.sin(t * 2.8 + 2.4) * 0.05);
      }

      renderer.render(scene, camera);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  if (webglFailed) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <KineticLogoCenterpiece size="lg" accent="emerald" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`relative select-none ${className}`}
      aria-label="Interactive 3D OMNI-CHECK Multi-Agent Provenance Kernel"
    />
  );
}
