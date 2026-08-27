import { defineConfig } from 'vitepress';

export default defineConfig({
  lang: 'en-US',
  title: 'Neo Open Server',
  description: 'Build, secure, and operate production-ready APIs on Cloudflare Workers.',
  base: '/',
  cleanUrls: true,
  lastUpdated: true,
  sitemap: {
    hostname: 'https://docs.neo-open-server.wangyitu.tech'
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#0f172a' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Neo Open Server Documentation' }],
    ['meta', { name: 'twitter:card', content: 'summary' }]
  ],
  themeConfig: {
    nav: [
      { text: 'Product', link: 'https://neo-open-server.wangyitu.tech' },
      { text: 'Getting Started', link: '/getting-started/introduction' },
      { text: 'API Reference', link: '/api/errors' }
    ],
    outline: { level: [2, 3] },
    docFooter: { prev: 'Previous', next: 'Next' },
    search: { provider: 'local' },
    sidebar: [
      {
        text: 'Getting Started',
        collapsed: false,
        items: [
          { text: 'Introduction', link: '/getting-started/introduction' },
          { text: 'Local Development', link: '/getting-started/local-development' },
          { text: 'First API', link: '/getting-started/first-api' }
        ]
      },
      {
        text: 'Core Concepts',
        collapsed: false,
        items: [
          { text: 'Architecture', link: '/concepts/architecture' },
          { text: 'Accounts & Workspaces', link: '/concepts/accounts-and-workspaces' },
          { text: 'Authentication', link: '/concepts/authentication' },
          { text: 'Authorization', link: '/concepts/authorization' }
        ]
      },
      {
        text: 'Build',
        collapsed: false,
        items: [
          { text: 'Create a Quick API', link: '/build/quick-apis/create' },
          { text: 'Create & Publish a Function', link: '/build/functions/create-and-publish' }
        ]
      },
      {
        text: 'Integrate',
        collapsed: false,
        items: [
          { text: 'API Apps', link: '/integrate/api-apps' },
          { text: 'Call a Quick API', link: '/integrate/call-quick-api' }
        ]
      },
      {
        text: 'Operate',
        collapsed: false,
        items: [
          { text: 'Object Storage', link: '/storage/overview' },
          { text: 'Usage & Quotas', link: '/usage/overview' },
          { text: 'Deployment', link: '/operations/deployment' }
        ]
      },
      {
        text: 'Reference',
        collapsed: false,
        items: [{ text: 'Errors', link: '/api/errors' }]
      }
    ],
    footer: {
      message: 'Released under the project license.',
      copyright: 'Copyright © Neo Open Server contributors'
    }
  }
});
