import { defineConfig } from 'vitepress';

export default defineConfig({
  lang: 'en-US',
  title: 'Neo Open Server',
  description: 'Build, secure, and operate production-ready APIs on Cloudflare Workers.',
  base: '/neo-open-server-docs/',
  cleanUrls: true,
  lastUpdated: true,
  sitemap: {
    hostname: 'https://pages.wangyitu.tech'
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/neo-open-server-docs/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#101828' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Neo Open Server Documentation' }],
    ['meta', { property: 'og:title', content: 'Neo Open Server Documentation' }],
    ['meta', {
      property: 'og:description',
      content: 'Task-oriented guides and reference documentation for Quick APIs, Functions, storage, OAuth, and operations.'
    }],
    ['meta', { property: 'og:image', content: 'https://pages.wangyitu.tech/neo-open-server-docs/og.png' }],
    ['meta', { property: 'og:url', content: 'https://pages.wangyitu.tech/neo-open-server-docs/' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: 'https://pages.wangyitu.tech/neo-open-server-docs/og.png' }]
  ],
  themeConfig: {
    nav: [
      { text: 'Product', link: 'https://neo-open-server.wangyitu.tech' },
      { text: 'Getting Started', link: '/getting-started/introduction' },
      { text: 'Build', link: '/build/quick-apis/create' },
      { text: 'API Reference', link: '/api/authentication' }
    ],
    outline: { level: [2, 3] },
    docFooter: { prev: 'Previous', next: 'Next' },
    search: { provider: 'local' },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/pekaboo/neo-open-server-docs' }
    ],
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
        text: 'Concepts',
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
          {
            text: 'Quick APIs',
            collapsed: false,
            items: [
              { text: 'Create a Quick API', link: '/build/quick-apis/create' },
              { text: 'Manage Records', link: '/build/quick-apis/records' },
              { text: 'OpenAPI Contracts', link: '/build/quick-apis/openapi' }
            ]
          },
          {
            text: 'Functions',
            collapsed: false,
            items: [
              { text: 'Create & Publish', link: '/build/functions/create-and-publish' },
              { text: 'Quick API Bindings', link: '/build/functions/bindings' },
              { text: 'Diagnostics', link: '/build/functions/diagnostics' }
            ]
          }
        ]
      },
      {
        text: 'Integrate',
        collapsed: false,
        items: [
          { text: 'API Apps', link: '/integrate/api-apps' },
          { text: 'Call a Quick API', link: '/integrate/call-quick-api' },
          { text: 'Call a Function', link: '/integrate/call-function' },
          { text: 'OAuth Apps', link: '/integrate/oauth' },
          { text: 'CodeVault Sync', link: '/integrate/codevault' }
        ]
      },
      {
        text: 'Storage',
        collapsed: false,
        items: [
          { text: 'Overview', link: '/storage/overview' },
          { text: 'S3-Compatible', link: '/storage/providers/s3-compatible' },
          { text: 'Cloudinary', link: '/storage/providers/cloudinary' },
          { text: 'GitHub', link: '/storage/providers/github' }
        ]
      },
      {
        text: 'Usage',
        collapsed: false,
        items: [
          { text: 'Usage & Quotas', link: '/usage/overview' },
          { text: 'Alerts', link: '/usage/alerts' }
        ]
      },
      {
        text: 'Operations',
        collapsed: false,
        items: [
          { text: 'Deployment', link: '/operations/deployment' },
          { text: 'Configuration', link: '/operations/configuration' },
          { text: 'Migrations', link: '/operations/migrations' },
          { text: 'Rollback', link: '/operations/rollback' },
          { text: 'Security', link: '/operations/security' }
        ]
      },
      {
        text: 'API Reference',
        collapsed: false,
        items: [
          { text: 'Authentication', link: '/api/authentication' },
          { text: 'Quick API', link: '/api/quick-api' },
          { text: 'Function', link: '/api/function' },
          { text: 'Storage', link: '/api/storage' },
          { text: 'OAuth', link: '/api/oauth' },
          { text: 'CodeVault', link: '/api/codevault' },
          { text: 'Errors', link: '/api/errors' }
        ]
      },
      {
        text: 'About',
        collapsed: false,
        items: [{ text: 'Changelog', link: '/about/changelog' }]
      }
    ],
    footer: {
      message: 'Public documentation for Neo Open Server.',
      copyright: 'Copyright © Neo Open Server contributors'
    }
  }
});
