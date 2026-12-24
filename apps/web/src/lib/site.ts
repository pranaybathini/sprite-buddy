/** Site-wide settings for the Sprite Buddy site. */
export const site = {
  name: 'Sprite Buddy',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NODE_ENV === 'production' ? 'https://spritebuddy.pranaybathini.com' : 'http://localhost:3000')).replace(
    /\/$/,
    '',
  ),
  npmUrl: 'https://www.npmjs.com/package/sprite-buddy',
  githubUrl: 'https://github.com/pranaybathini/sprite-buddy',
  atlasUrl: 'https://journeyatlas.pranaybathini.com',
  homeUrl: 'https://pranaybathini.com',
  homeHost: 'pranaybathini.com',
  supportUrl: 'https://pranaybathini.com/support',
  version: '0.2.0',
  description:
    'An animated buddy for any website that answers questions and finds pages. Connect an AI model or write the answers yourself. Free and open source. No dependencies, about 41 KB gzipped, free and open source.',
}

export const INSTALL = 'npm install sprite-buddy'
