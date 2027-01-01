import { useProgress } from '@react-three/drei';

export default function LoadingScreen({ onReady }) {
  const { progress, active } = useProgress();

  if (!active) {
    onReady?.();
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0d0806] text-cream transition-opacity duration-500">
      <p className="font-display text-4xl tracking-[0.25em] text-saffron">CHAI</p>
      <div className="mt-6 h-0.5 w-48 overflow-hidden rounded-full bg-cream/15">
        <div
          className="h-full bg-saffron transition-all duration-300"
          style={{ width: `${Math.max(12, Math.round(progress))}%` }}
        />
      </div>
      <p className="mt-3 text-xs uppercase tracking-widest text-cream/50">
        Steeping 3D Experience · {Math.round(progress)}%
      </p>
    </div>
  );
}
