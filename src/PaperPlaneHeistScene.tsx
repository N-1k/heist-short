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
  new THREE.Vector3(0.35, 0.52, 1.15),
  new THREE.Vector3(1.1, 1.35, 3.4),
  new THREE.Vector3(-3.4, 2.7, 5.2),
  new THREE.Vector3(-1.9, 1.48, 2.1),
  new THREE.Vector3(1.4, 1.35, -0.6),
  new THREE.Vector3(1.9, 1.25, -4.1),
  new THREE.Vector3(-0.7, 1.38, -7.4),
  new THREE.Vector3(0.0, 1.45, -11.2),
  new THREE.Vector3(-1.5, 1.45, -7.8),
  new THREE.Vector3(-1.45, 0.55, -7.0),
  new THREE.Vector3(0.35, 0.52, 1.15),
];

const LOOKAT_WAYPOINTS = [
  new THREE.Vector3(0.0, 0.45, 0.0),
  new THREE.Vector3(0.0, 0.9, 0.0),
  new THREE.Vector3(0.0, 1.2, -6.5),
  new THREE.Vector3(-0.7, 1.35, 0.3),
  new THREE.Vector3(2.3, 0.85, -1.6),
  new THREE.Vector3(2.5, 1.2, -4.8),
  new THREE.Vector3(0.0, 1.2, -13.0),
  new THREE.Vector3(0.0, 1.35, -12.5),
  new THREE.Vector3(-1.2, 1.3, -8.2),
  new THREE.Vector3(-1.2, 0.45, -8.0),
  new THREE.Vector3(0.0, 0.45, 0.0),
];

interface StickFigureProps {
  position: [number, number, number];
  rotationY?: number;
  kneeling?: number;
  vest?: boolean;
  beanie?: boolean;
  shock?: number;
  angry?: number;
  facepalm?: number;
  armRaise?: number;
  blink?: boolean;
}

const StickFigureRig: React.FC<StickFigureProps> = ({
  position,
  rotationY = 0,
  kneeling = 0,
  vest = true,
  beanie = false,
  shock = 0,
  angry = 0,
  facepalm = 0,
  armRaise = 0,
  blink = false,
}) => {
  const hipY = interpolate(kneeling, [0, 1], [0.85, 0.42]);
  const kneeAngle = interpolate(kneeling, [0, 1], [0, 1.35]);
  const spineLean = interpolate(facepalm, [0, 1], [0, 0.25]);
  const eyeScaleY = blink ? 0.1 : interpolate(shock, [0, 1], [1, 1.65]);
  const mouthRadius = interpolate(shock, [0, 1], [0.026, 0.095]);

  const leftArmRotX = interpolate(facepalm, [0, 1], [0.55, 2.2]) - armRaise * 1.1;
  const rightArmRotX = interpolate(facepalm, [0, 1], [0.55, 2.2]) - armRaise * 1.4;

  const inkMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#111111' }), []);
  const headMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#FFFFFF' }), []);
  const vestMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#E5E7EB' }), []);
  const beanieMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#374151' }), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group position={[0, hipY, 0]} rotation={[spineLean, 0, 0]}>
        <mesh position={[0, 0.32, 0]} material={inkMat} castShadow>
          <cylinderGeometry args={[0.028, 0.028, 0.64, 10]} />
        </mesh>
        {vest && (
          <group position={[0, 0.34, 0]}>
            <mesh material={vestMat} castShadow>
              <boxGeometry args={[0.32, 0.42, 0.14]} />
            </mesh>
            <mesh position={[-0.08, -0.06, 0.075]} material={inkMat}>
              <boxGeometry args={[0.09, 0.1, 0.01]} />
            </mesh>
            <mesh position={[0.08, -0.06, 0.075]} material={inkMat}>
              <boxGeometry args={[0.09, 0.1, 0.01]} />
            </mesh>
          </group>
        )}
        <group position={[0, 0.88, 0]}>
          <mesh material={headMat} castShadow>
            <sphereGeometry args={[0.26, 24, 24]} />
          </mesh>
          <mesh material={inkMat}>
            <torusGeometry args={[0.26, 0.018, 8, 32]} />
          </mesh>
          {beanie && (
            <mesh position={[0, 0.18, 0]} material={beanieMat} castShadow>
              <sphereGeometry args={[0.25, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            </mesh>
          )}
          <mesh position={[-0.08, 0.03, 0.24]} scale={[1, eyeScaleY, 1]} material={inkMat}>
            <sphereGeometry args={[0.028, 12, 12]} />
          </mesh>
          <mesh position={[0.08, 0.03, 0.24]} scale={[1, eyeScaleY, 1]} material={inkMat}>
            <sphereGeometry args={[0.028, 12, 12]} />
          </mesh>
          {angry > 0.2 && (
            <group position={[0, 0.1, 0.24]}>
              <mesh position={[-0.08, 0, 0]} rotation={[0, 0, -0.35]} material={inkMat}>
                <boxGeometry args={[0.08, 0.018, 0.01]} />
              </mesh>
              <mesh position={[0.08, 0, 0]} rotation={[0, 0, 0.35]} material={inkMat}>
                <boxGeometry args={[0.08, 0.018, 0.01]} />
              </mesh>
            </group>
          )}
          <mesh position={[0, -0.09, 0.24]} material={inkMat}>
            <sphereGeometry args={[mouthRadius, 12, 12]} />
          </mesh>
        </group>
        <mesh position={[-0.22, 0.38, 0.1]} rotation={[leftArmRotX, 0, 0.25]} material={inkMat} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.46, 8]} />
        </mesh>
        <mesh position={[0.22, 0.38, 0.1]} rotation={[rightArmRotX, 0, -0.25]} material={inkMat} castShadow>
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

const PaperPlaneMesh: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  sliced?: boolean;
  sliceProgress?: number;
}> = ({ position, rotation = [0, 0, 0], scale = 1, sliced = false, sliceProgress = 0 }) => {
  const pinkMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FB7185', side: THREE.DoubleSide }), []);
  const edgeMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FDA4AF' }), []);

  const leftDrift = sliced ? -sliceProgress * 0.65 : 0;
  const rightDrift = sliced ? sliceProgress * 0.65 : 0;
  const dropY = sliced ? -sliceProgress * 0.9 : 0;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group position={[leftDrift, dropY, 0]} rotation={[0, 0, sliced ? sliceProgress * 0.8 : 0]}>
        <mesh position={[-0.06, 0, 0]} rotation={[Math.PI / 2, 0, 0.25]} material={pinkMat} castShadow>
          <coneGeometry args={[0.12, 0.44, 3]} />
        </mesh>
      </group>
      <group position={[rightDrift, dropY * 0.8, 0]} rotation={[0, 0, sliced ? -sliceProgress * 0.9 : 0]}>
        <mesh position={[0.06, 0, 0]} rotation={[Math.PI / 2, 0, -0.25]} material={edgeMat} castShadow>
          <coneGeometry args={[0.12, 0.44, 3]} />
        </mesh>
      </group>
    </group>
  );
};

const ToonyMuseumWorld: React.FC<{ lasersVisible: boolean; ropeDip: number }> = ({
  lasersVisible,
  ropeDip,
}) => {
  const purpleShadowMat = useMemo(
    () => new THREE.ShadowMaterial({ color: new THREE.Color('#2D1B4E'), opacity: 0.42 }),
    []
  );
  const wallMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#F3E9DC' }), []);
  const pillarMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#E6D7C3' }), []);
  const brassMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#D97706' }), []);
  const ropeMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#DC2626' }), []);
  const glassMat = useMemo(
    () => new THREE.MeshToonMaterial({ color: '#BAE6FD', transparent: true, opacity: 0.35 }),
    []
  );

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
      <group position={[2.2, 0, -1.6]}>
        <mesh position={[-0.7, 0.45, 0]} material={brassMat} castShadow>
          <cylinderGeometry args={[0.04, 0.06, 0.9, 12]} />
        </mesh>
        <mesh position={[0.7, 0.45, 0]} material={brassMat} castShadow>
          <cylinderGeometry args={[0.04, 0.06, 0.9, 12]} />
        </mesh>
        <mesh position={[0, 0.72 - ropeDip * 0.08, 0]} rotation={[0, 0, Math.PI / 2]} material={ropeMat} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 1.4, 10]} />
        </mesh>
      </group>
      <group position={[2.5, 0, -4.8]}>
        <mesh position={[0, 0.5, 0]} material={pillarMat} castShadow receiveShadow>
          <boxGeometry args={[0.9, 1.0, 0.9]} />
        </mesh>
        <mesh position={[0, 1.22, 0]} material={brassMat} castShadow>
          <cylinderGeometry args={[0.14, 0.1, 0.35, 14]} />
        </mesh>
        <mesh position={[0, 1.35, 0]} material={glassMat}>
          <boxGeometry args={[0.85, 0.7, 0.85]} />
        </mesh>
      </group>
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
  const miloZ = interpolate(frame, [BEATS.MOCKER_END, BEATS.ESCALATION_2_END], [0, -7.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const vexZ = interpolate(frame, [BEATS.MOCKER_END, BEATS.ESCALATION_2_END], [0.4, -8.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const vexAngry = frame >= BEATS.SETUP_END && frame < BEATS.MOCKER_END ? 1 : 0;
  const vexFacepalm = frame >= BEATS.ESCALATION_1_END && frame < BEATS.ESCALATION_2_END ? 1 : 0;
  const vexShock = frame >= BEATS.ESCALATION_3_END && frame < BEATS.EXPLANATION_END ? 1 : 0;
  const vexKneeling = frame >= BEATS.EXPLANATION_END ? 1 : 0;

  const lasersVisible = frame >= BEATS.ESCALATION_3_END;
  const blinkNow = frame % 140 >= 0 && frame % 140 <= 4;

  const plane1Progress = interpolate(frame, [BEATS.MOCKER_END, BEATS.MOCKER_END + 140], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ropeDip = frame >= BEATS.MOCKER_END + 140 && frame < BEATS.ESCALATION_1_END ? 1 : 0;

  const plane2Progress = interpolate(frame, [BEATS.ESCALATION_1_END, BEATS.ESCALATION_1_END + 140], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const plane3Z = interpolate(
    frame,
    [BEATS.ESCALATION_2_END, BEATS.ESCALATION_3_END],
    [-7.5, -12.5],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) }
  );
  const sliceProgress = interpolate(frame, [BEATS.ESCALATION_3_END, BEATS.ESCALATION_3_END + 90], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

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
        <ambientLight intensity={0.78} color="#FFF7ED" />
        <directionalLight
          position={[8, 12, 6]}
          intensity={1.65}
          color="#FDE68A"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-radius={6}
          shadow-bias={-0.0005}
        />
        <ToonyMuseumWorld lasersVisible={lasersVisible} ropeDip={ropeDip} />
        <StickFigureRig
          position={[0.2, 0, miloZ]}
          kneeling={miloKneeling}
          vest
          armRaise={frame > BEATS.ESCALATION_2_END && frame < BEATS.ESCALATION_3_END ? 0.6 : 0}
          blink={blinkNow}
        />
        <StickFigureRig
          position={[-1.2, 0, vexZ]}
          rotationY={0.35}
          vest
          angry={vexAngry}
          facepalm={vexFacepalm}
          shock={vexShock}
          kneeling={vexKneeling}
          blink={blinkNow}
        />
        <StickFigureRig position={[-2.4, 0, 1.4]} rotationY={0.4} beanie vest={false} shock={vexShock} blink={blinkNow} />
        <StickFigureRig position={[-2.6, 0, -8.8]} rotationY={0.3} vest={false} shock={vexShock} blink={blinkNow} />
        {frame < BEATS.HOOK_END && <PaperPlaneMesh position={[0.1, 0.5, 0.2]} scale={0.55} />}
        {frame >= BEATS.MOCKER_END && frame < BEATS.ESCALATION_1_END && (
          <PaperPlaneMesh
            position={[
              interpolate(plane1Progress, [0, 1], [0.2, 2.2]),
              interpolate(plane1Progress, [0, 0.5, 1], [1.2, 1.5, 0.72]),
              interpolate(plane1Progress, [0, 1], [-1.0, -1.6]),
            ]}
            scale={0.7}
          />
        )}
        {frame >= BEATS.ESCALATION_1_END && frame < BEATS.ESCALATION_2_END && (
          <PaperPlaneMesh
            position={[
              interpolate(plane2Progress, [0, 1], [0.2, 2.05]),
              1.35,
              interpolate(plane2Progress, [0, 1], [-4.0, -4.8]),
            ]}
            scale={0.8}
          />
        )}
        {frame >= BEATS.ESCALATION_2_END && (
          <PaperPlaneMesh
            position={[0, 1.35, plane3Z]}
            scale={1.25}
            sliced={frame >= BEATS.ESCALATION_3_END}
            sliceProgress={sliceProgress}
          />
        )}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
