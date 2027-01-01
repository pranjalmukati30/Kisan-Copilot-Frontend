import { useEffect, useRef } from 'react';
import { createRobotMotion } from '../utils/robotMotion';

type RobotMood = 'idle' | 'wave' | 'happy' | 'thinking' | 'listening' | 'speaking';

export function KisanRobot({
  className = '', thinking = false, interactive = false,
  mood, animate = true, greeting = false,
}: {
  className?: string;
  thinking?: boolean;
  interactive?: boolean;
  mood?: RobotMood;
  animate?: boolean;
  greeting?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof createRobotMotion>>(null);
  const currentMood: RobotMood = mood || (thinking ? 'thinking' : 'idle');
  const current = useRef({ currentMood, greeting });
  current.current = { currentMood, greeting };
  useEffect(() => {
    if (!canvas.current) return;
    engine.current = createRobotMotion(canvas.current,
      current.current.currentMood === 'idle' && current.current.greeting ? 'wave' : current.current.currentMood, animate);
    return () => { engine.current?.dispose(); engine.current = null; };
  }, [animate]);
  const lastMood = useRef(currentMood);
  useEffect(() => {
    if (lastMood.current !== currentMood) {
      lastMood.current = currentMood;
      engine.current?.setMode(currentMood);
    }
  }, [currentMood]);
  const art = <span className={`kisan-robot ${className}`} aria-hidden="true">
    <span className="robot-rig" data-mood={currentMood}>
      <canvas ref={canvas} width={360} height={330} />
    </span>
  </span>;
  // A greeting is allowed when idle; a tap must not interrupt an active AI state.
  return interactive ? <button type="button" onClick={() => {
    if (currentMood === 'idle' || currentMood === 'happy' || currentMood === 'wave') engine.current?.setMode('wave');
  }} className="robot-touch shrink-0" aria-label="Say hello to Kisan AI">{art}</button> : art;
}
