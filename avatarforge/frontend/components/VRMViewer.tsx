import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { VRM, VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

interface VRMViewerProps {
  uri: string;
}

export default function VRMViewer({ uri }: VRMViewerProps) {
  const ref = useRef<THREE.Group>(null);
  const { scene } = useGLTF(uri);

  useEffect(() => {
    if (scene.userData.vrm) {
      const vrm = scene.userData.vrm as VRM;
      VRMUtils.removeUnnecessaryJoints(scene);
      VRMUtils.removeUnnecessaryVertices(scene);
      // Add animations or morphs if needed
    }
  }, [scene]);

  useFrame(() => {
    // Animate if needed
  });

  return (
    <Canvas>
      <Suspense fallback={null}>
        <primitive object={scene} ref={ref} />
        <OrbitControls />
        <ambientLight intensity={0.5} />
        <directionalLight position={[0, 1, 0]} intensity={1} />
      </Suspense>
    </Canvas>
  );
}
