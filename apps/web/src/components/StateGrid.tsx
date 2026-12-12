'use client'
import { useEffect, useRef, useState } from 'react'
import { loadPet, PetPlayer, type PetState } from 'sprite-buddy'

const STATES: [PetState, string][] = [
  ['idle', 'Idle'],
  ['runRight', 'Run right'],
  ['runLeft', 'Run left'],
  ['wave', 'Wave'],
  ['jump', 'Jump'],
  ['failed', 'Oops'],
  ['waiting', 'Waiting'],
  ['running', 'Busy'],
  ['review', 'Reviewing'],
]
const PETS = [
  { id: 'blip', name: 'Blip' },
  { id: 'ember', name: 'Ember' },
]

/** Every animation of a pet, playing live. Built with the package's own PetPlayer. */
export function StateGrid({ width = 84 }: { width?: number }) {
  const [petId, setPetId] = useState('blip')
  const cells = useRef<(HTMLDivElement | null)[]>([])
  useEffect(() => {
    let alive = true
    const players: PetPlayer[] = []
    loadPet(`/pets/${petId}`)
      .then((pet) => {
        if (!alive) return
        STATES.forEach(([state], i) => {
          const el = cells.current[i]
          if (el) players.push(new PetPlayer(el, pet, { width, state }))
        })
      })
      .catch(() => {})
    return () => {
      alive = false
      players.forEach((p) => p.destroy())
    }
  }, [petId, width])
  return (
    <div className="rounded-3xl border border-line bg-surface p-4 shadow-soft sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex gap-1.5" role="group" aria-label="Pet">
          {PETS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={petId === p.id}
              onClick={() => setPetId(p.id)}
              className={`h-9 rounded-full px-4 text-sm font-medium transition-colors ${petId === p.id ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-fg-muted hover:text-fg'}`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <span className="text-sm text-fg-subtle">Nine states, live</span>
      </div>
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {STATES.map(([state, label], i) => (
          <li key={state} className="grid justify-items-center gap-1 rounded-2xl bg-bg px-1 pt-3 pb-2">
            <div
              ref={(el) => {
                cells.current[i] = el
              }}
              style={{ width, height: Math.round((width * 208) / 192) }}
              role="img"
              aria-label={`${label} animation`}
            />
            <span className="text-xs font-medium text-fg-muted">{label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
