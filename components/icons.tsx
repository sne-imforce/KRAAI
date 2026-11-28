const PATHS: Record<string, string> = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.9.7 3.1 2.4 3.5 5.2"/>',
  plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.3 8-8 9-4.7-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  doc: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
};

export function Icon({ name, size = 17, color = "currentColor" }: { name: keyof typeof PATHS | string; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: PATHS[name] ?? "" }} />
  );
}

let crowN = 0;
export function Crow({ size = 30, eye = "#F2B33D" }: { size?: number; eye?: string }) {
  // Unique gradient id per logo: a shared id breaks when the first logo sits in a hidden element.
  const gid = `cg${++crowN}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-label="KRAAI crow">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7B6CFF" />
          <stop offset=".55" stopColor="#2FB9CF" />
          <stop offset="1" stopColor="#3FE0A2" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#FFFFFF" />
      <rect x=".5" y=".5" width="63" height="63" rx="15.5" fill="none" stroke={`url(#${gid})`} strokeOpacity=".55" />
      <path d="M12 42c0-15 10-25 23-25 7 0 12 3 15 8l9 3.5-9 3c-1 10-8 18-20 19.5l-10 6 1.8-7.5C15.5 47.5 12 45.5 12 42z" fill={`url(#${gid})`} />
      <path d="M27 33c5-1 10 1 14 5" stroke="#FFFFFF" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".8" />
      <circle cx="42" cy="25.5" r="2.6" fill={eye} />
    </svg>
  );
}

export function SolMark({ size = 14 }: { size?: number }) {
  return <span className="sol" style={{ width: size, height: size, borderRadius: size / 4 }} />;
}
