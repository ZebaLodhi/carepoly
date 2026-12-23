'use client';
import { useEffect, useRef } from 'react';

// Hidden trap field plus the time the form was opened. Real people never
// see or fill the field; lib/spam.js on the server checks both.
// Keep the field name in sync with TRAP_FIELD in lib/spam.js.
export function useSpamGuard() {
  const startedAt = useRef(0);
  const trap = useRef(null);
  useEffect(() => { startedAt.current = Date.now(); }, []);

  const field = (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
      <label>Leave this empty<input ref={trap} type="text" name="contact_url" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
    </div>
  );
  const extra = () => ({ contact_url: trap.current?.value || '', form_started_at: startedAt.current || undefined });
  return { field, extra };
}
