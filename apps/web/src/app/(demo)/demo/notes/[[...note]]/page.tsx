import { notFound } from 'next/navigation'
import { NotesClient } from './NotesClient'
import { NOTES } from './notes'

export const metadata = { title: 'Pocket Notes' }

export default async function Page({ params }: { params: Promise<{ note?: string[] }> }) {
  const id = (await params).note?.[0] ?? NOTES[0].id
  if (!NOTES.some((note) => note.id === id)) notFound()
  return <NotesClient first={id} />
}
