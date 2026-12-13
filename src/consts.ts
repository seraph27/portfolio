import type { IconMap, SocialLink, Site } from '@/types'

export const SITE: Site = {
  title: 'seraph',
  description:
    'give me a github star! right now!',
  href: 'https://seraph.tw',
  author: 'seraph',
  locale: 'en-US',
  featuredPostCount: 3,
  postsPerPage: 5,
}

export const NAV_LINKS: SocialLink[] = [
  {
    href: '/blog',
    label: 'blog',
  },
  {
    href: '/work',
    label: 'work',
  },
  {
    href: '/projects',
    label: 'projects',
  },
  {
    href: '/uses',
    label: 'stack',
  },
  // {
  //   href: '/playground',
  //   label: 'playground',
  // },
]

export const SOCIAL_LINKS: SocialLink[] = [
  {
    href: 'https://github.com/Seraph27',
    label: 'GitHub',
  },
  {
    href: 'https://instagram.com/level5esper',
    label: 'Instagram',
  },
  {
    href: 'https://youtube.com/@level5esper',
    label: 'YouTube',
  },
  {
    href: 'https://www.tiktok.com/@level5esper_',
    label: 'TikTok',
  },
  {
    href: 'mailto:rexchao.careers@gmail.com',
    label: 'Email',
  },
]

export const ICON_MAP: IconMap = {
  Website: 'lucide:globe',
  GitHub: 'simple-icons:github',
  Instagram: 'simple-icons:instagram',
  YouTube: 'simple-icons:youtube',
  TikTok: 'simple-icons:tiktok',
  Twitter: 'lucide:twitter',
  Email: 'lucide:mail',
}
