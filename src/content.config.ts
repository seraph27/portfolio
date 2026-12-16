import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().max(60),
      description: z.string().max(150),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      order: z.number().optional(),
      image: image().optional(),
      tags: z.array(z.string()).optional(),
      authors: z.array(z.string()).optional(),
      draft: z.boolean().optional(),
      audio: z.string().optional(),
      audioStartTime: z.number().optional(),
      audioVolume: z.number().min(0).max(100).optional(),
      difficulties: z.array(z.object({
        rating: z.number().min(0.1).max(9),
        mode: z.enum(['osu', 'taiko', 'catch', 'mania']),
      })).optional(),
      status: z.enum(['ranked', 'loved']).optional().default('ranked'),
    }),
})

const authors = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/authors' }),
  schema: z.object({
    name: z.string(),
    pronouns: z.string().optional(),
    avatar: z.string().url().or(z.string().startsWith('/')),
    bio: z.string().optional(),
    mail: z.string().email().optional(),
    website: z.string().url().optional(),
    twitter: z.string().url().optional(),
    github: z.string().url().optional(),
    linkedin: z.string().url().optional(),
    discord: z.string().url().optional(),
  }),
})

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      description: z.string(),
      tags: z.array(z.string()),
      logo: image().optional(),
      image: image().optional(),
      // Card pictures fill an 11:8 frame. `imageFocus` is the point that stays
      // in view (CSS position, e.g. '50% 20%') and `imageZoom` magnifies around
      // it, so the readable part of a screenshot is shown large.
      imageFocus: z.string().optional(),
      imageZoom: z.number().optional(),
      // 'contain' is for wide wordmark logos that must not be cut
      imageFit: z.enum(['cover', 'contain']).optional(),
      // Frame color behind a 'contain' or zoomed-out image; defaults to white
      imageBg: z.string().optional(),
      link: z.string().url().optional(),
      startDate: z.coerce.date().optional(),
      endDate: z.coerce.date().optional(),
    }),
})

export const collections = { blog, authors, projects }
