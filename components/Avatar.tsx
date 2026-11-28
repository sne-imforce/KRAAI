export function Avatar({ text, color, size = 32 }: { text: string; color: string; size?: number }) {
  return (
    <div className="avatar" style={{ background: color, width: size, height: size, fontSize: Math.max(10, size * 0.36) }}>
      {text}
    </div>
  );
}
