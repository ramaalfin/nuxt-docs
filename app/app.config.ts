export default defineAppConfig({
  ui: {
    colors: {
      primary: 'green',
      neutral: 'slate'
    },
    footer: {
      slots: {
        root: 'border-t border-default',
        left: 'text-sm text-muted'
      }
    }
  },
  seo: {
    siteName: 'Nuxt 4 / Vue 3 Principal FE Mastery'
  },
  header: {
    title: 'Principal FE Mastery',
    to: '/',
    logo: {
      alt: '',
      light: '',
      dark: ''
    },
    search: true,
    colorMode: true,
    links: [{
      'icon': 'i-simple-icons-github',
      'to': 'https://github.com/ramaalfin/nuxt-docs',
      'target': '_blank',
      'aria-label': 'GitHub'
    }]
  },
  footer: {
    credits: `Principal FE Mastery — dokumentasi belajar Vue/Nuxt & design system • © ${new Date().getFullYear()}`,
    colorMode: false,
    links: [{
      'icon': 'i-simple-icons-github',
      'to': 'https://github.com/ramaalfin/nuxt-docs',
      'target': '_blank',
      'aria-label': 'nuxt-docs on GitHub'
    }]
  },
  toc: {
    title: 'Table of Contents',
    bottom: {
      title: 'Kontribusi',
      edit: 'https://github.com/ramaalfin/nuxt-docs/edit/main/content',
      links: [{
        icon: 'i-lucide-star',
        label: 'GitHub repo',
        to: 'https://github.com/ramaalfin/nuxt-docs',
        target: '_blank'
      }, {
        icon: 'i-lucide-book-open',
        label: 'Design System',
        to: '/design-system'
      }]
    }
  }
})
