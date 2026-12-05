export default function TerminalPrompt({ children, className = '' }) {
  return (
    <p className={`micro micro-md bg-slate px-4 py-3 normal-case tracking-normal text-green ${className}`}>
      <span className="text-lime">$</span> {children}
    </p>
  );
}
