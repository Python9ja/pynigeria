'use client';

import { useState } from 'react';

export default function SoundToggle({ onOpen, onToggle }) {
  const [opened, setOpened] = useState(false);
  const [enabled, setEnabled] = useState(false);

  const handleOpen = () => {
    setOpened(true);
    onOpen?.();
  };

  const handleToggle = () => {
    const next = !enabled;
    setEnabled(next);
    onToggle?.(next);
  };

  return (
    <div className="flex items-center  text-sm">
      <button
        onClick={handleOpen}
        className="px-4 py-2 bg-[#F47721] text-[#101827] rounded text-sm font-bold"
      >
        Open file
      </button>

      <button
        onClick={handleToggle}
        disabled={!opened}
        className={`px-3 py-1 rounded text-xs ${
          !opened
            ? 'bg-[#293548] text-[#9DBB70] cursor-not-allowed'
            : enabled
            ? 'bg-[#9DBB70] text-[#101827]'
            : 'bg-[#293548] text-[#F3F0E8]'
        }`}
      >
        {enabled ? '🔊 Sound on' : '🔇 Sound off'}
      </button>
    </div>
  );
}
