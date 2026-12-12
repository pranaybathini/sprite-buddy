'use client'
import { useEffect, useRef, useState } from 'react'
import { defineSetting, getSetting, onSetting } from 'sprite-buddy'
import { SpriteBuddy } from 'sprite-buddy/react'
import { BrowserFrame, MockPage } from './BrowserFrame'

const Row = ({ children }: { children: React.ReactNode }) => <div className="flex min-h-[230px] items-end justify-end pt-24 pr-14 pb-6 pl-6 sm:pr-20 sm:pl-10">{children}</div>

export function PortfolioDemo() {
  return (
    <BrowserFrame url="ada.example">
      <MockPage title="Ada Lovelace, engineer" />
      <Row>
        <SpriteBuddy inline pets="/pets/index.json" pet="blip" size="L" lines="/examples/portfolio-lines.json" features="talk size" />
      </Row>
    </BrowserFrame>
  )
}

export function DocsDemo() {
  return (
    <BrowserFrame url="docs.example/guide">
      <MockPage title="Guide" />
      <Row>
        <SpriteBuddy inline pets="/pets/index.json" pet="blip" size="M" features="search" searchIndex="/examples/docs-index.json" />
      </Row>
    </BrowserFrame>
  )
}

export function OnboardingDemo() {
  return (
    <BrowserFrame url="app.example/dashboard">
      <MockPage title="Dashboard" />
      <Row>
        <SpriteBuddy inline pets="/pets/index.json" pet="ember" size="L" lines="/examples/onboarding-lines.json" features="talk hide" hideOn="/checkout*" />
      </Row>
    </BrowserFrame>
  )
}

export function BrandDemo() {
  return (
    <BrowserFrame url="emberco.example" dark>
      <div style={{ ['--buddy-accent' as string]: '#f97316', ['--buddy-on-accent' as string]: '#1a0a00', ['--buddy-radius' as string]: '4px' }}>
        <MockPage title="Ember Coffee Roasters" dark />
        <Row>
          <SpriteBuddy inline pets="/pets/index.json" pet="ember" size="L" theme="dark" features="talk size" lines="/site-lines.json" />
        </Row>
      </div>
    </BrowserFrame>
  )
}

/** Registers two settings of this page's own and shows the values the code reads back. */
export function SettingsDemo() {
  const host = useRef<HTMLDivElement>(null)
  const [confetti, setConfetti] = useState(true)
  const [voice, setVoice] = useState<string>('soft')
  useEffect(() => {
    const offs = [
      defineSetting({ id: 'confetti', label: 'Confetti when I save', type: 'toggle', default: true, icon: 'settings' }),
      defineSetting({
        id: 'voice',
        label: 'Voice',
        type: 'choice',
        choices: [
          { value: 'soft', label: 'Soft' },
          { value: 'loud', label: 'Loud' },
        ],
        default: 'soft',
      }),
    ]
    setConfetti(Boolean(getSetting('confetti')))
    setVoice(String(getSetting('voice')))
    const subs = [onSetting('confetti', (v) => setConfetti(Boolean(v))), onSetting('voice', (v) => setVoice(String(v)))]
    return () => {
      subs.forEach((off) => (typeof off === 'function' ? off() : undefined))
      offs.forEach((off) => off())
    }
  }, [])
  const save = () => {
    const el = host.current?.querySelector('sprite-buddy') as (HTMLElement & { say?: (t: string, ms?: number) => void }) | null
    const text = voice === 'loud' ? 'SAVED!' : 'Saved, quietly.'
    el?.say?.(confetti ? `${text} 🎉` : text, 3500)
  }
  return (
    <BrowserFrame url="app.example/editor">
      <div ref={host}>
        <MockPage title="Editor">
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            <button
              type="button"
              onClick={save}
              className="h-10 rounded-full bg-accent px-5 font-medium text-accent-fg transition-transform duration-200 ease-calm hover:-translate-y-px active:translate-y-px"
            >
              Save
            </button>
            <span className="rounded-full bg-surface-2 px-3 py-1.5 text-fg-muted">
              confetti = <b className="text-fg">{String(confetti)}</b>
            </span>
            <span className="rounded-full bg-surface-2 px-3 py-1.5 text-fg-muted">
              voice = <b className="text-fg">{voice}</b>
            </span>
          </div>
        </MockPage>
        <Row>
          <SpriteBuddy inline pets="/pets/index.json" pet="blip" size="L" features="talk" />
        </Row>
      </div>
    </BrowserFrame>
  )
}

export function MinimalDemo() {
  return (
    <BrowserFrame url="calm.example">
      <MockPage title="A quiet page" />
      <Row>
        <SpriteBuddy inline pets="/pets/index.json" pet="blip" size="M" features="size" />
      </Row>
    </BrowserFrame>
  )
}
