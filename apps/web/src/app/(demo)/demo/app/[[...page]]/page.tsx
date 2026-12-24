import { notFound } from 'next/navigation'
import { SpriteBuddy } from 'sprite-buddy/react'

const NAV = [['', 'Dashboard'], ['billing', 'Billing'], ['team', 'Team']]
const BARS = [38, 52, 44, 70, 61, 84, 76]

function Body({ page }: { page: string }) {
  if (page === 'billing')
    return (
      <div className="mt-6 divide-y divide-[#ece9e2] rounded-xl border border-[#ece9e2] bg-white">
        {[['INV-1043', 'Northwind Ltd', '$2,400', 'Overdue'], ['INV-1044', 'Bright Labs', '$980', 'Sent'], ['INV-1045', 'Kite and Co', '$5,100', 'Paid']].map(([id, who, amt, st]) => (
          <div key={id} className="flex items-center justify-between px-5 py-4 text-sm">
            <div><p className="font-medium">{who}</p><p className="text-[#8a857a]">{id}</p></div>
            <div className="flex items-center gap-4"><span>{amt}</span><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${st === 'Overdue' ? 'bg-[#ffe4d6] text-[#b4440b]' : st === 'Paid' ? 'bg-[#dcf5e4] text-[#17703a]' : 'bg-[#eceae4] text-[#55514a]'}`}>{st}</span></div>
          </div>
        ))}
      </div>
    )
  if (page === 'team')
    return (
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {[['Mina Park', 'Admin'], ['Tomas Reyes', 'Billing'], ['Zoe Adler', 'Member']].map(([n, r]) => (
          <div key={n} className="flex items-center gap-3 rounded-xl border border-[#ece9e2] bg-white p-4">
            <span className="grid size-10 place-items-center rounded-full bg-[#e4efe9] font-semibold text-[#14634a]">{n[0]}</span>
            <div><p className="text-sm font-medium">{n}</p><p className="text-xs text-[#8a857a]">{r}</p></div>
          </div>
        ))}
      </div>
    )
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[['Unpaid', '$7,380'], ['Paid this month', '$18,900'], ['Overdue', '1']].map(([l, v], i) => (
          <div key={l} className="rounded-xl border border-[#ece9e2] bg-white p-5">
            <p className="text-xs text-[#8a857a]">{l}</p>
            <p className={`mt-2 text-2xl font-semibold ${i === 2 ? 'text-[#c2410c]' : ''}`}>{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-xl border border-[#ece9e2] bg-white p-5">
        <p className="text-xs text-[#8a857a]">Income, last 7 weeks</p>
        <div className="mt-4 flex h-28 items-end gap-3">
          {BARS.map((h, i) => <span key={i} style={{ height: `${h}%` }} className={`flex-1 rounded-t-md ${i === 6 ? 'bg-[#f97316]' : 'bg-[#d8e6df]'}`} />)}
        </div>
      </div>
    </>
  )
}

export default async function Page({ params }: { params: Promise<{ page?: string[] }> }) {
  const key = (await params).page?.[0] ?? ''
  if (!['', 'billing', 'team', 'checkout'].includes(key)) notFound()
  const title = key === '' ? 'Dashboard' : key[0]!.toUpperCase() + key.slice(1)
  return (
    <div className="grid min-h-screen grid-cols-[190px_1fr] bg-[#f6f4ef] font-sans text-[#1b1a17] max-sm:grid-cols-1">
      <aside className="border-r border-[#ece9e2] bg-white p-5 max-sm:hidden">
        <p className="flex items-center gap-2 font-semibold"><span className="size-5 rounded bg-[#14634a]" /> Ledgerly</p>
        <ul className="mt-8 grid gap-1 text-sm">
          {NAV.map(([slug, label]) => (
            <li key={slug}><a href={`/demo/app${slug ? `/${slug}` : ''}`} className={`block rounded-lg px-3 py-2 ${slug === key ? 'bg-[#e4efe9] font-medium text-[#14634a]' : 'text-[#5f5b50] hover:bg-[#f3f1ea]'}`}>{label}</a></li>
          ))}
        </ul>
      </aside>
      <main className="px-6 py-7 pb-40">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">{key === 'checkout' ? 'Checkout' : title}</h1>
          <a href="/demo/app/checkout" className="rounded-lg bg-[#14634a] px-4 py-2 text-sm font-medium text-white">New invoice</a>
        </div>
        {key === 'checkout' ? <p className="mt-6 max-w-md text-[#5f5b50]">Nothing to say here. The buddy hides itself on checkout so it never gets in the way of a payment.</p> : <Body page={key} />}
      </main>
      <SpriteBuddy
        pets="/pets/index.json"
        pet="ember"
        size="L"
        lines="/examples/onboarding-lines.json"
        features="talk hide search chat"
        hideOn="/demo/app/checkout*"
        searchIndex="/examples/app-index.json"
        chatUrl="/api/chat?about=ledgerly"
        chatGreeting="Hi! Stuck somewhere? Ask me how Ledgerly works."
        chatSuggestions={['An invoice is overdue', 'Who can see billing?', 'What is unpaid?']}
      />
    </div>
  )
}
