/** A full-bleed square app icon, or a glyph drawn on a solid tile */
type Mark = { image: string } | { icon: string; fg: string; bg: string }

export type Tool = {
  name: string
  href: string
  mark: Mark
  /** Tilted over the line into the tier below: on its way down */
  slipping?: boolean
}

export type Tier = {
  rank: string
  label: string
  /** Tier hue; the rank cell derives its tint and text color from it */
  color: string
  tools: Tool[]
  /** Short aside shown at the end of the row */
  note?: string
}

const logo = (name: string) => ({ image: `/static/logos/stack/${name}.png` })

// Ranked best to worst. Order inside a tier is the order shown.
export const tiers: Tier[] = [
  {
    rank: 'S',
    label: 'Absolute productivity machine',
    color: '#e63b85',
    tools: [
      {
        name: 'Aside Browser',
        href: 'https://aside.com/',
        mark: logo('aside'),
      },
      {
        name: 'Claude Code',
        href: 'https://claude.ai/code',
        mark: logo('claude-code'),
      },
      {
        name: 'Antigravity',
        href: 'https://antigravity.google/',
        mark: logo('antigravity'),
      },
      {
        name: 'FluidVoice',
        href: 'https://fluidvoice.com/',
        mark: logo('fluidvoice'),
      },
    ],
  },
  {
    rank: 'A',
    label: 'Daily driver',
    color: '#ea580c',
    tools: [
      {
        name: 'Raycast',
        href: 'https://www.raycast.com/',
        mark: logo('raycast'),
      },
      {
        name: 'pstack (partial)',
        href: 'https://github.com/cursor/plugins/tree/main/pstack',
        mark: logo('pstack'),
      },
      {
        name: 'Nuphos',
        href: 'https://nuphos.ai/',
        mark: logo('nuphos'),
      },
      {
        name: 'Codex',
        href: 'https://openai.com/codex/',
        mark: { icon: 'simple-icons:openai', fg: '#fff', bg: '#0d0d0d' },
      },
      {
        name: 'Rex',
        href: 'https://www.superlogical.com/rex',
        mark: logo('rex'),
      },
      {
        name: 'X',
        href: 'https://x.com/',
        mark: { icon: 'simple-icons:x', fg: '#fff', bg: '#000' },
      },
    ],
  },
  {
    rank: 'B',
    label: 'Used, not as often',
    color: '#ca8a04',
    tools: [
      {
        name: 'Granola',
        href: 'https://www.granola.ai/',
        mark: logo('granola'),
      },
      {
        name: 'Linear',
        href: 'https://linear.app/',
        mark: { icon: 'simple-icons:linear', fg: '#fff', bg: '#5e6ad2' },
      },
      {
        name: 'Greptile',
        href: 'https://greptile.com/',
        mark: logo('greptile'),
      },
      { name: 'Grok Bot', href: 'https://x.ai/bot', mark: logo('grok-bot') },
      {
        name: 'Devin',
        href: 'https://devin.ai/',
        mark: logo('devin'),
      },
    ],
  },
  {
    rank: 'C',
    label: 'C for cooked',
    color: '#16a34a',
    tools: [],
  },
  { rank: 'F', label: 'SHIT', color: '#737373', tools: [] },
]

// Not ranked
export const wantToTry: Tier = {
  rank: '?',
  label: 'Need to try',
  color: '#7c3aed',
  tools: [],
}

export const dropped: Tier = {
  rank: '×',
  label: 'Tried but dropped',
  color: '#dc2626',
  tools: [
    { name: 'Zeron', href: 'https://zeron.sh/', mark: logo('zeron') },
    { name: 'Capy', href: 'https://capy.ai/', mark: logo('capy') },
    { name: 'Zen', href: 'https://zen-browser.app/', mark: logo('zen') },
    {
      // Zero-width space: lets the name wrap on two lines
      name: 'OpenSuper\u200bWhisper',
      href: 'https://github.com/Starmel/OpenSuperWhisper',
      mark: logo('opensuperwhisper'),
    },
  ],
  note: "dropped ≠ bad, just doesn't fit my workflow rn",
}
