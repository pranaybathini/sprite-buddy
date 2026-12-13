export const metadata = { robots: { index: false } }

/** The example sites are bare pages with no site navigation, so each one reads as its own website. */
export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return children
}
