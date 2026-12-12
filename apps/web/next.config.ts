import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: true,
  turbopack: { root: __dirname },
  // The sprite-buddy package ships ESM that defines custom elements in the browser.
  transpilePackages: ['sprite-buddy'],
}
export default config
