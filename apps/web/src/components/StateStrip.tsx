'use client'
import { useEffect, useRef, useState } from 'react'
import { loadPet, PetPlayer, type PetState } from 'sprite-buddy'

const STATES: [PetState, string][] = [
  ['idle', 'Idle'], ['runRight', 'Run right'], ['runLeft', 'Run left'], ['wave', 'Wave'], ['jump', 'Jump'], ['failed', 'Oops'], ['waiting', 'Waiting'], ['running', 'Busy'], ['review', 'Reviewing'],
]

/** Every animation row of a buddy's spritesheet, playing live. Built with the package's own PetPlayer. */
export function StateStrip({ width = 88 }: { width?: number }) {
  const [petId, setPetId] = useState('blip')
  const cells = useRef<(HTMLDivElement | null)[]>([])
  useEffect(() => {
    let alive = true
    const players: PetPlayer[] = []
    loadPet(`/pets/${petId}`)
      .then((buddy) => {
        if (!alive) return
        STATES.forEach(([state], i) => {
          const el = cells.current[i]
          if (el) players.push(new PetPlayer(el, buddy, { width, state }))
        })
      })
      .catch(() => {})
    return () => {
      alive = false
      players.forEach((p) => p.destroy())
    }
  }, [petId, width])
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Buddy">
        {[['blip', 'Blip'], ['ember', 'Ember'], ['hana', 'Hana'], ['sora', 'Sora'], ['luna', 'Luna']].map(([id, n]) => (
          <button key={id} type="button" className="chip" aria-pressed={petId === id} onClick={() => setPetId(id!)}>{n}</button>
        ))}
        <span className="text-sm text-fg-subtle">Same code, nine moods</span>
      </div>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
        {STATES.map(([state, label], i) => (
          <li key={state} className="sticker grid justify-items-center gap-1 px-1 pt-3 pb-2" style={{ boxShadow: '3px 3px 0 var(--edge)' }}>
            <div ref={(el) => { cells.current[i] = el }} style={{ width, height: Math.round((width * 208) / 192) }} role="img" aria-label={`${label} animation`} />
            <span className="pixel text-[11px] text-fg-muted">{label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
