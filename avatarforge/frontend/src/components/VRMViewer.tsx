import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { VRM, VRMUtils } from '@pixiv/three-vrm';

interface VRMViewerProps {
  uri: string;
}

function Model({ uri }: { uri: string }) {
  const ref = useRef<THREE.Group>(null);
  const { scene } = useGLTF(uri);
  const { camera } = useThree();

  useEffect(() => {
    if (scene) {
      // 1. Precise Grounding & Framing
      const box = new THREE.Box3().setFromObject(scene);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      // Ground the model: Move object so its bottom is at y=0, and it's centered on X/Z
      scene.position.x = -center.x;
      scene.position.z = -center.z;
      scene.position.y = -box.min.y; // MIN Y to 0 grounds it

      // 2. Front-Facing Rotation (180 deg on Y-axis as models usually face -Z)
      // The user mentioned 180 on X, but in 3D space for characters, 180 on Y is front-facing.
      // I will apply Y rotation.
      scene.rotation.y = Math.PI;

      // 3. VRM Optimization
      if (scene.userData.vrm) {
        const vrm = scene.userData.vrm as VRM;
        VRMUtils.removeUnnecessaryJoints(scene);
        VRMUtils.removeUnnecessaryVertices(scene);
        vrm.humanoid.autoUpdateHumanBones = true;
      }

      // 4. Camera Adjustment (Fit to Frame)
      const maxDim = Math.max(size.x, size.y, size.z);
      const fov = (camera as THREE.PerspectiveCamera).fov * (Math.PI / 180);
      let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
      cameraZ *= 2.5; // Padding for premium view

      camera.position.z = cameraZ;
      camera.position.y = size.y * 0.6; // Focus on upper body/chest
      camera.lookAt(0, size.y * 0.5, 0);
      camera.updateProjectionMatrix();
    }
  }, [scene, camera, uri]);

  useFrame((state) => {
    if (ref.current) {
      // Subtle float and rotation for premium feel
      ref.current.rotation.y = Math.PI + Math.sin(state.clock.elapsedTime * 0.4) * 0.1;
      ref.current.position.y = - (new THREE.Box3().setFromObject(scene).min.y) + Math.sin(state.clock.elapsedTime) * 0.01;
    }
  });

  return <primitive object={scene} ref={ref} />;
}

export default function VRMViewer({ uri }: VRMViewerProps) {
  return (
    <Canvas camera={{ position: [0, 1.2, 3], fov: 35 }}>
      <Suspense fallback={null}>
        <Model uri={uri} />
        <ambientLight intensity={1} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1.5} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={1}
          maxDistance={10}
          target={[0, 1, 0]}
        />
      </Suspense>
    </Canvas>
  );
}
