export function VerticalMovement({ up, down }: { up: number; down: number }) {
  // If both are near zero, display Stable
  if (up < 0.1 && down < 0.1) {
    return (
      <div className="flex items-center justify-center text-xs md:text-sm font-medium mt-8 tracking-wide text-white/30">
        <span>↔ Stable</span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-8 text-xs md:text-sm font-mono mt-8 tracking-wider">
      <div className="flex items-center gap-2 text-emerald-400/60">
        <span>↑</span>
        <span>{up.toFixed(1)}m/min</span>
      </div>
      <div className="flex items-center gap-2 text-blue-400/60">
        <span>↓</span>
        <span>{down.toFixed(1)}m/min</span>
      </div>
    </div>
  );
}
