export function TeacherIllustration({ size = 112 }: { size?: number }) {
  return (
    <div
      className="relative flex items-center justify-center rounded-full"
      style={{
        width: size + 32,
        height: size + 32,
        background: "radial-gradient(circle, rgba(242,98,46,0.16) 0%, rgba(242,98,46,0.06) 70%, transparent 100%)",
      }}
      aria-hidden
    >
      <div
        className="flex items-center justify-center rounded-full border-4 border-white shadow-sm"
        style={{ width: size, height: size, background: "linear-gradient(160deg,#2c2c2f,#1c1c1e)" }}
      >
        <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="8" r="3.4" fill="#f2622e" />
          <path d="M4 20c1.2-4 4-6 8-6s6.8 2 8 6" stroke="#f2622e" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
      {[0, 90, 180, 270].map((deg) => (
        <span
          key={deg}
          className="absolute flex h-6 w-6 items-center justify-center rounded-full bg-veda-orange text-[10px] text-white shadow-sm"
          style={{
            top: `calc(50% + ${Math.sin((deg * Math.PI) / 180) * (size / 2 + 6)}px - 12px)`,
            left: `calc(50% + ${Math.cos((deg * Math.PI) / 180) * (size / 2 + 6)}px - 12px)`,
          }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}
