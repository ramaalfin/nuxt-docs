import { defineContentConfig, defineCollection, z } from '@nuxt/content'

// Frontmatter halaman wiki (di-import dari Documentation System & Learning Hub)
const wikiMeta = {
  'type': z.string().optional(),
  'created': z.union([z.string(), z.date()]).optional(),
  'updated': z.union([z.string(), z.date()]).optional(),
  'tags': z.array(z.string()).optional(),
  'related': z.array(z.string()).optional(),
  'sources': z.array(z.string()).optional(),
  'roadmap-order': z.union([z.number(), z.string(), z.array(z.number())]).optional(),
  'roadmap-topic': z.union([z.string(), z.array(z.string())]).optional(),
  'status': z.string().optional(),
  'priority': z.string().optional()
}

export default defineContentConfig({
  collections: {
    landing: defineCollection({
      type: 'page',
      source: 'index.md'
    }),
    docs: defineCollection({
      type: 'page',
      source: {
        include: '**',
        exclude: ['index.md']
      },
      schema: z.object({
        links: z.array(z.object({
          label: z.string(),
          icon: z.string(),
          to: z.string(),
          target: z.string().optional()
        })).optional(),
        ...wikiMeta
      })
    })
  }
})
