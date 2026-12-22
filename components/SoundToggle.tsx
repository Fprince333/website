'use client';

import { useEffect, useState } from 'react';
import { hydrateSoundPreference, setSoundEnabled } from '@src/lib/soundEngine';

export function SoundToggle() {
  const [on, setOn] = useState(true);

  useEffect(() => {
    const sync = () => setOn(hydrateSoundPreference());
    sync();
    window.addEventListener('lws-sound', sync);
    return () => window.removeEventListener('lws-sound', sync);
  }, []);

  return (
    <button
      type="button"
      className="icon-toggle"
      data-sound-default="sound-default-on"
      aria-pressed={on}
      aria-label={on ? 'Synth audio on, turn off' : 'Synth audio off, turn on'}
      onClick={() => {
        const next = !on;
        setOn(next);
        void setSoundEnabled(next);
      }}
    >
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M3 6.2h2.1L8 3.8v8.4L5.1 9.8H3V6.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        {on ? (
          <path d="M10.2 5.4a3.2 3.2 0 0 1 0 5.2M12 3.8a5.4 5.4 0 0 1 0 8.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        ) : (
          <path d="M10.4 6.2 13.2 9.8M13.2 6.2 10.4 9.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        )}
      </svg>
    </button>
  );
}
