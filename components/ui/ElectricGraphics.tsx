export function LightningBolt({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 64 96" fill="currentColor" aria-hidden="true"><polygon points="38,0 8,54 30,54 22,96 58,38 34,38" /></svg>;
}
export function Starburst({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><polygon points="50,0 58,32 88,12 68,42 100,50 68,58 88,88 58,68 50,100 42,68 12,88 32,58 0,50 32,42 12,12 42,32" /></svg>;
}
export function Asterisk({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><rect x="42" y="5" width="16" height="90" /><rect x="42" y="5" width="16" height="90" transform="rotate(60 50 50)" /><rect x="42" y="5" width="16" height="90" transform="rotate(120 50 50)" /></svg>;
}
