import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRM, VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

interface VRMViewerProps {
  uri: string;
}

// Global loader with plugin registered
const loader = new GLTFLoader();
loader.register((parser) => new VRMLoaderPlugin(parser));

function Model({ uri }: { uri: string }) {
  const [vrm, setVrm] = useState<VRM | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { camera, scene: canvasScene } = useThree();
  const ref = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!uri || uri === "EMPTY") {
      setError("No model URI provided");
      return;
    }

    let active = true;
    loader.load(
      uri,
      (gltf) => {
        if (!active) return;
        const vrmInstance = gltf.userData.vrm as VRM;
        if (vrmInstance) {
          setVrm(vrmInstance);
          VRMUtils.removeUnnecessaryJoints(gltf.scene);
          VRMUtils.removeUnnecessaryVertices(gltf.scene);
        } else {
          setError("Not a valid VRM file");
        }
      },
      undefined,
      (err) => {
        if (!active) return;
        console.error(`VRM Load Error [${uri}]:`, err);
        setError("Network error loading model");
      }
    );

    return () => { active = false; };
  }, [uri]);

  useEffect(() => {
    if (vrm) {
      const scene = vrm.scene;
      const box = new THREE.Box3().setFromObject(scene);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      scene.position.x = -center.x;
      scene.position.z = -center.z;
      scene.position.y = -box.min.y;
      scene.rotation.y = Math.PI;

      const maxDim = Math.max(size.x, size.y, size.z);
      const fov = (camera as THREE.PerspectiveCamera).fov * (Math.PI / 180);
      let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 2.5;

      camera.position.z = cameraZ;
      camera.position.y = size.y * 0.6;
      camera.lookAt(0, size.y * 0.5, 0);
      camera.updateProjectionMatrix();
    }
  }, [vrm, camera]);

  useFrame((state) => {
    if (vrm) {
      vrm.update(state.clock.getDelta());
      if (ref.current) {
        ref.current.rotation.y = Math.PI + Math.sin(state.clock.elapsedTime * 0.4) * 0.1;
      }
    }
  });

  if (error) return (
    <mesh>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial color="#333" />
    </mesh>
  );

  return vrm ? <primitive object={vrm.scene} ref={ref} /> : null;
}

export default function VRMViewer({ uri }: VRMViewerProps) {
  return (
    <div className="w-full h-full relative">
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
      {(!uri || uri === "EMPTY") && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm">
          <div className="text-[10px] text-white/20 font-black uppercase tracking-[0.2em]">Data Missing</div>
        </div>
      )}
    </div>
  );
}
