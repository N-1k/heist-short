import React, { useMemo, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';

export const FPS = 60;
export const DURATION_IN_FRAMES = 3720;

export const BEATS = {
  HOOK_END: 180,
  SETUP_END: 780,
  MOCKER_END: 1260,
  ESCALATION_1_END: 1680,
  ESCALATION_2_END: 2100,
  ESCALATION_3_END: 2580,
  EXPLANATION_END: 3300,
  PAYOFF_END: 3720,
} as const;

const CAMERA_WAYPOINTS = [
  new THREE.Vector3(0.4, 0.55, 1.3),
  new THREE.Vector3(1.2, 1.4, 3.6),
  new THREE.Vector3(-3.5, 2.8, 5.5),
  new THREE.Vector3(-2.1, 1.5, 2.2),
  new THREE.Vector3(-0.8, 1.35, 2.4),
  new THREE.Vector3(1.8, 1.2, -3.5),
  new THREE.Vector3(-0.6, 1.4, -7.8),
  new THREE.Vector3(0.0, 1.5, -11.5),
  new THREE.Vector3(-1.4, 1.45, -8.2),
  new THREE.Vector3(-1.4, 0.65, -7.1),
  new THREE.Vector3(0.4, 0.55, 1.3),
];

const LOOKAT_WAYPOINTS = [
  new THREE.Vector3(0.0, 0.45, 0.0),
  new THREE.Vector3(0.0, 0.9, 0.0),
  new THREE.Vector3(0.0, 1.2, -6.0),
  new THREE.Vector3(-1.6, 1.45, 0.5),
  new THREE.Vector3(2.2, 0.95, -1.5),
  new THREE.Vector3(2.4, 1.3, -4.5),
  new THREE.Vector3(0.0, 1.2, -13.0),
  new THREE.Vector3(0.0, 1.35, -12.5),
  new THREE.Vector3(-1.2, 1.35, -8.0),
  new THREE.Vector3(-1.2, 0.5, -7.9),
  new THREE.Vector3(0.0, 0.45, 0.0),
];

interface StickFigureProps {
  position: [number, number, number];
  rotationY?: number;
  kneeling?: number;
  vest?: boolean;
  shock?: number;
  blink?: boolean;
}

const StickFigureRig: React.FC<StickFigureProps> = ({
  position,
  rotationY = 0,
  kneeling = 0,
  vest = true,
  shock = 0,
  blink = false,
}) => {
  const hipY = interpolate(kneeling, [0, 1], [0.85, 0.42]);
  const kneeAngle = interpolate(kneeling, [0, 1], [0, 1.35]);
  const eyeScaleY = blink ? 0.1 : interpolate(shock, [0, 1], [1, 1.55]);
  const mouthRadius = interpolate(shock, [0, 1], [0.03, 0.095]);

  const inkMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#111111' }), []);
  const headMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#FFFFFF' }), []);
  const vestMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#E5E7EB' }), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group position={[0, hipY, 0]}>
        <mesh position={[0, 0.32, 0]} material={inkMat} castShadow>
          <cylinderGeometry args={[0.028, 0.028, 0.64, 10]} />
        </mesh>
        {vest && (
          <mesh position={[0, 0.34, 0]} material={vestMat} castShadow>
            <boxGeometry args={[0.32, 0.42, 0.14]} />
          </mesh>
        )}
        <group position={[0, 0.88, 0]}>
          <mesh material={headMat} castShadow>
            <sphereGeometry args={[0.26, 24, 24]} />
          </mesh>
          <mesh material={inkMat}>
            <torusGeometry args={[0.26, 0.018, 8, 32]} />
          </mesh>
          <mesh position={[-0.08, 0.03, 0.24]} scale={[1, eyeScaleY, 1]} material={inkMat}>
            <sphereGeometry args={[0.028, 12, 12]} />
          </mesh>
          <mesh position={[0.08, 0.03, 0.24]} scale={[1, eyeScaleY, 1]} material={inkMat}>
            <sphereGeometry args={[0.028, 12, 12]} />
          </mesh>
          <mesh position={[0, -0.09, 0.24]} material={inkMat}>
            <sphereGeometry args={[mouthRadius, 12, 12]} />
          </mesh>
        </group>
        <mesh position={[-0.22, 0.35, 0.12]} rotation={[0.6, 0, 0.3]} material={inkMat} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.46, 8]} />
        </mesh>
        <mesh position={[0.22, 0.35, 0.12]} rotation={[0.6, 0, -0.3]} material={inkMat} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.46, 8]} />
        </mesh>
      </group>
      <mesh position={[-0.12, hipY * 0.5, 0]} rotation={[kneeAngle, 0, 0]} material={inkMat} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.85, 8]} />
      </mesh>
      <mesh position={[0.12, hipY * 0.5, 0]} rotation={[-kneeAngle * 0.3, 0, 0]} material={inkMat} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.85, 8]} />
      </mesh>
    </group>
  );
};

const ToonyMuseumWorld: React.FC<{ lasersVisible: boolean }> = ({ lasersVisible }) => {
  const purpleShadowMat = useMemo(
    () => new THREE.ShadowMaterial({ color: new THREE.Color('#2D1B4E'), opacity: 0.42 }),
    []
  );
  const wallMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#F3E9DC' }), []);
  const pillarMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#E6D7C3' }), []);

  const pillarPositions: [number, number][] = [
    [-3.2, 1], [-3.2, -4], [-3.2, -9], [-3.2, -14],
    [3.2, 1], [3.2, -4], [3.2, -9], [3.2, -14],
  ];

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
        <planeGeometry args={[28, 36]} />
        <meshToonMaterial color="#EFE6D8" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -6]} material={purpleShadowMat} receiveShadow>
        <planeGeometry args={[28, 36]} />
      </mesh>
      {pillarPositions.map(([x, z], idx) => (
        <group key={idx} position={[x, 2.5, z]}>
          <mesh material={pillarMat} castShadow receiveShadow>
            <boxGeometry args={[0.9, 5, 0.9]} />
          </mesh>
          <mesh material={purpleShadowMat} receiveShadow>
            <boxGeometry args={[0.905, 5, 0.905]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.8, -17.5]} receiveShadow>
        <boxGeometry args={[3.2, 3.6, 0.4]} />
        <meshToonMaterial color="#FBBF24" />
      </mesh>
      <mesh position={[0, 3, -18]} material={wallMat} receiveShadow>
        <boxGeometry args={[28, 6, 0.5]} />
      </mesh>
      {lasersVisible && (
        <group position={[0, 1.35, -12.5]}>
          {[-0.35, 0, 0.35].map((yOffset, i) => (
            <mesh key={i} position={[0, yOffset, 0]} rotation={[0, 0, (i - 1) * 0.25]}>
              <cylinderGeometry args={[0.015, 0.015, 6.2, 8]} />
              <meshBasicMaterial color="#EF4444" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

export const PaperPlaneHeistScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const camCurve = useMemo(() => new THREE.CatmullRomCurve3(CAMERA_WAYPOINTS, false, 'catmullrom', 0.5), []);
  const lookCurve = useMemo(() => new THREE.CatmullRomCurve3(LOOKAT_WAYPOINTS, false, 'catmullrom', 0.5), []);

  const t = Math.min(Math.max(frame / durationInFrames, 0), 1);
  const camPos = camCurve.getPointAt(t);
  const lookPos = lookCurve.getPointAt(t);

  if (cameraRef.current) {
    cameraRef.current.position.copy(camPos);
    cameraRef.current.lookAt(lookPos);
    cameraRef.current.updateMatrixWorld();
  }

  const miloKneeling = frame < BEATS.HOOK_END ? 1 : 0;
  const vexShock = frame >= BEATS.ESCALATION_3_END && frame < BEATS.PAYOFF_END ? 1 : 0;
  const lasersVisible = frame >= BEATS.ESCALATION_3_END;
  const blinkNow = frame % 140 >= 0 && frame % 140 <= 4;

  const planeZ = interpolate(
    frame,
    [BEATS.ESCALATION_2_END, BEATS.ESCALATION_3_END],
    [-7.5, -12.5],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#0E1013' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{ antialias: true }}
        onCreated={({ camera }) => {
          cameraRef.current = camera as THREE.PerspectiveCamera;
          camera.position.copy(camPos);
          camera.lookAt(lookPos);
        }}
      >
        <ambientLight intensity={0.75} color="#FFF7ED" />
        <directionalLight
          position={[8, 12, 6]}
          intensity={1.6}
          color="#FDE68A"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-radius={6}
          shadow-bias={-0.0005}
        />
        <ToonyMuseumWorld lasersVisible={lasersVisible} />
        <StickFigureRig position={[0, 0, 0]} kneeling={miloKneeling} vest blink={blinkNow} />
        <StickFigureRig
          position={[-1.4, 0, frame > BEATS.ESCALATION_2_END ? -8.0 : 0.4]}
          rotationY={0.3}
          vest
          shock={vexShock}
          blink={blinkNow}
        />
        <group position={[0, 1.35, planeZ]}>
          <mesh castShadow>
            <coneGeometry args={[0.14, 0.45, 3]} />
            <meshBasicMaterial color="#FB7185" />
          </mesh>
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
