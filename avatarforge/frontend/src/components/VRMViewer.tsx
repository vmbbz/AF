import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { VRM, VRMUtils } from '@pixiv/three-vrm';

interface VRMViewerProps {
  uri: string;
}

function Model({ uri }: { uri: string }) {
  const ref = useRef<THREE.Group>(null);
  const { scene } = useGLTF(uri);

  useEffect(() => {
    if (scene.userData.vrm) {
      const vrm = scene.userData.vrm as VRM;
      VRMUtils.removeUnnecessaryJoints(scene);
      VRMUtils.removeUnnecessaryVertices(scene);
      vrm.humanoid.autoUpdateHumanBones = true;
    }
  }, [scene]);

  useFrame((state) => {
    if (ref.current) {
      // Subtle float and rotation for premium feel
      ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
      ref.current.position.y = Math.sin(state.clock.elapsedTime) * 0.02;
    }
  });

  return <primitive object={scene} ref={ref} />;
}

export default function VRMViewer({ uri }: VRMViewerProps) {
  return (
    <Canvas camera={{ position: [0, 1.4, 0.8], fov: 35 }}>
      <Suspense fallback={null}>
        <Model uri={uri} />
        <ambientLight intensity={0.7} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
      </Suspense>
    </Canvas>
  );
}
