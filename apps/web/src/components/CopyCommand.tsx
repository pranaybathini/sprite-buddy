'use client'
import { useState } from 'react'

/** A shell command with a copy button, for install lines. */
export function CopyCommand({ command, className = '' }: { command: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className={`flex items-center gap-3 rounded-full bg-code py-1.5 pr-1.5 pl-5 font-mono text-sm text-[#e6efe9] ${className}`}>
      <span aria-hidden className="text-[#7fb8a8]">
        $
      </span>
      <code className="min-w-0 flex-1 truncate">{command}</code>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(command)
            setCopied(true)
            setTimeout(() => setCopied(false), 1600)
          } catch {
            /* clipboard blocked: the command stays selectable */
          }
        }}
        className="h-9 shrink-0 rounded-full bg-white/10 px-4 text-xs font-semibold text-white transition-[transform,background-color] duration-200 ease-calm hover:bg-white/20 active:translate-y-px"
      >
        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  )
}
