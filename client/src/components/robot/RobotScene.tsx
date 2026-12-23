import {
  Component,
  Suspense,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
  type ReactNode,
} from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { isValidMood, type MoodName } from './expressions';
import { RobotModel } from './RobotModel';
import { RobotFallback } from './RobotFallback';
import { LoadingScreen } from '../ui/LoadingScreen';

export interface RobotHandle {
  setMood: (name: MoodName) => void;
}

interface RobotSceneProps {
  mood?: MoodName;
  className?: string;
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('webgl2'))
    );
  } catch {
    return false;
  }
}

export const RobotScene = forwardRef<RobotHandle, RobotSceneProps>(
  function RobotScene({ mood = 'idle', className = '' }, ref) {
    const [activeMood, setActiveMood] = useState<MoodName>(mood);
    const [pointer, setPointer] = useState({ x: 0, y: 0 });
    const [webglOk] = useState(() => hasWebGL());
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
      setActiveMood(mood);
    }, [mood]);

    useEffect(() => {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }, []);

    useImperativeHandle(ref, () => ({
      setMood(name: MoodName) {
        if (isValidMood(name)) {
          setActiveMood(name);
        }
      },
    }));

    if (!webglOk) {
      return <RobotFallback moodLabel={activeMood} />;
    }

    return (
      <div
        className={`relative w-full h-full min-h-[340px] ${className}`}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          setPointer({ x: nx, y: -ny });
        }}
        onPointerLeave={() => setPointer({ x: 0, y: 0 })}
      >
        <WebGLErrorBoundary fallback={<RobotFallback moodLabel={activeMood} />}>
          <Suspense fallback={<LoadingScreen label="Waking up your robot guide..." />}>
            <Canvas
              camera={{ position: [0, 0.15, 4.2], fov: 40 }}
              dpr={[1, 2]}
              gl={{ antialias: true, alpha: true }}
            >
              <ambientLight intensity={0.85} />
              <directionalLight position={[3, 4, 4]} intensity={1.5} color="#FFF4DC" />
              <directionalLight position={[-3, 1, -2]} intensity={0.7} color="#EABCA6" />
              <Environment preset="city" />
              <RobotModel
                mood={activeMood}
                pointer={pointer}
                reducedMotion={reducedMotion}
              />
            </Canvas>
          </Suspense>
        </WebGLErrorBoundary>
      </div>
    );
  }
);
