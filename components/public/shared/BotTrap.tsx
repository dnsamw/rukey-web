'use client'

import { useCallback, useRef } from 'react'

/**
 * Records when the visitor first focuses the form. The server rejects forms sent
 * less than 3 seconds later. Attach `onFocusCapture={markStarted}` to the form.
 */
export function useFormStart() {
  const startedAt = useRef(0)
  const markStarted = useCallback(() => {
    if (startedAt.current === 0) startedAt.current = Date.now()
  }, [])
  const reset = useCallback(() => {
    startedAt.current = 0
  }, [])
  return { startedAt, markStarted, reset }
}

/**
 * Hidden field that people never see or fill in; simple bots fill in every field.
 * Its value is sent as `website`.
 */
export function HoneypotField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
      <label>
        Website
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  )
}
