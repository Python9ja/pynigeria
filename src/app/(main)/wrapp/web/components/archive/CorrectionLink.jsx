export default function CorrectionLink({ token }) {
  const handleCorrection = () => {
    const subject = encodeURIComponent(`Correction request: ${token}`);
    const body = encodeURIComponent('I found an error in my recap data. Here are the details:\n\n');
    window.location.href = `mailto:admin@python9ja.dev?subject=${subject}&body=${body}`;
  };

  return (
    <button
      onClick={handleCorrection}
      className="text-sm text-[#F47721] hover:underline"
    >
      Report a correction
    </button>
  );
}
