export type LineTone =
  | 'default'
  | 'accent'
  | 'muted'
  | 'ok'
  | 'warn'
  | 'err'
  | 'heading'

export type TerminalTheme = 'mono' | 'teal' | 'amber'
export type TerminalLang = 'en' | 'jp'

export type OutputLine =
  | { type: 'text'; text: string; tone?: LineTone }
  | { type: 'kv'; key: string; value: string; href?: string; tone?: LineTone }
  | { type: 'ascii'; text: string; tone?: LineTone }
  | { type: 'progress'; label: string; percent: number; detail?: string }
  | { type: 'spacer' }

export interface CommandResult {
  lines: OutputLine[]
  action?:
    | { type: 'clear' }
    | { type: 'reboot' }
    | { type: 'theme'; theme: TerminalTheme }
    | { type: 'lang'; lang: TerminalLang }
    | { type: 'cd'; cwd: string }
}

export interface CommandContext {
  theme: TerminalTheme
  lang: TerminalLang
  cwd: string
  history: string[]
}

export const HOME_DIR = '/home/amemiya/homepage'

export const AVAILABLE_COMMANDS = [
  'help',
  'whoami',
  'status',
  'fastfetch',
  'links',
  'ls',
  'cd',
  'pwd',
  'cat',
  'echo',
  'uname',
  'id',
  'history',
  'git',
  'lang',
  'theme',
  'date',
  'reboot',
  'clear',
] as const

export const QUICK_COMMANDS = [
  'help',
  'whoami',
  'status',
  'fastfetch',
  'links',
  'theme',
  'clear',
] as const

const ASCII_BANNER = [
  '    ___                             _            ',
  '   /   |  ____ ___  ___  ____ ___  (_)_  ______ _',
  '  / /| | / __ `__ \\/ _ \\/ __ `__ \\/ / / / / __ `/',
  ' / ___ |/ / / / / /  __/ / / / / / / /_/ / /_/ / ',
  '/_/  |_/_/ /_/ /_/\\___/_/ /_/ /_/_/\\__, /\\__,_/  ',
  '                                  /____/         ',
].join('\n')

type FsNode =
  | { type: 'dir'; children: Record<string, FsNode>; hidden?: boolean }
  | {
      type: 'file'
      hidden?: boolean
      denied?: boolean
      content: (lang: TerminalLang) => OutputLine[]
    }

const VIRTUAL_FS: FsNode = {
  type: 'dir',
  children: {
    'README.md': {
      type: 'file',
      content: (lang) =>
        lang === 'jp'
          ? [
              { type: 'text', text: '# amemiya / homepage (v2 rebuild)', tone: 'heading' },
              { type: 'spacer' },
              { type: 'text', text: '現在、ホームページのデザインと構成をゼロから作り直しています。' },
              {
                type: 'text',
                text: '旧バージョンは archive/v1 ブランチに退避済みです。',
                tone: 'muted',
              },
            ]
          : [
              { type: 'text', text: '# amemiya / homepage (v2 rebuild)', tone: 'heading' },
              { type: 'spacer' },
              {
                type: 'text',
                text: 'Rebuilding this homepage from scratch with a cleaner design and structure.',
              },
              {
                type: 'text',
                text: 'The previous version is archived on branch: archive/v1.',
                tone: 'muted',
              },
            ],
    },
    'status.log': {
      type: 'file',
      content: (lang) =>
        lang === 'jp'
          ? [
              { type: 'text', text: '[INFO] 旧サイトを archive/v1 ブランチへ退避済み', tone: 'ok' },
              { type: 'text', text: '[INFO] main ブランチをメンテナンス用ターミナルへ切替', tone: 'ok' },
              { type: 'text', text: '[WIP ] 新レイアウト・タイポグラフィ設計中', tone: 'warn' },
              { type: 'text', text: '[WIP ] Works / Photography ギャラリー準備中', tone: 'warn' },
              { type: 'text', text: '[TODO] v2 リリース', tone: 'muted' },
            ]
          : [
              { type: 'text', text: '[INFO] Archived legacy site to branch: archive/v1', tone: 'ok' },
              { type: 'text', text: '[INFO] Switched main branch to maintenance terminal', tone: 'ok' },
              { type: 'text', text: '[WIP ] Designing new layout & typography system', tone: 'warn' },
              { type: 'text', text: '[WIP ] Curating works & photography showcase', tone: 'warn' },
              { type: 'text', text: '[TODO] Deploy v2 release', tone: 'muted' },
            ],
    },
    '.env': {
      type: 'file',
      hidden: true,
      denied: true,
      content: () => [],
    },
    '.git': {
      type: 'dir',
      hidden: true,
      children: {
        HEAD: {
          type: 'file',
          content: () => [{ type: 'text', text: 'ref: refs/heads/main' }],
        },
      },
    },
    archive: {
      type: 'dir',
      children: {
        'NOTE.txt': {
          type: 'file',
          content: (lang) =>
            lang === 'jp'
              ? [
                  {
                    type: 'text',
                    text: '旧ホームページ (v1) のソースコードは git の archive/v1 ブランチに保管されています。',
                  },
                  {
                    type: 'text',
                    text: 'git checkout archive/v1 で当時の状態を確認できます。',
                    tone: 'muted',
                  },
                ]
              : [
                  {
                    type: 'text',
                    text: 'The legacy homepage (v1) source is preserved on git branch "archive/v1".',
                  },
                  {
                    type: 'text',
                    text: 'Run `git checkout archive/v1` locally to inspect the previous version.',
                    tone: 'muted',
                  },
                ],
        },
        v1: {
          type: 'dir',
          children: {
            'Home.tsx': {
              type: 'file',
              content: () => [
                { type: 'text', text: '// archived snapshot from branch: archive/v1', tone: 'muted' },
                { type: 'text', text: 'const prefix = "Hello, I\'m"' },
                {
                  type: 'text',
                  text: 'const phrases = [" Amemiya", " Programmer", " Photographer", " Mechanic", " Designer"]',
                  tone: 'accent',
                },
              ],
            },
            'About.tsx': {
              type: 'file',
              content: () => [
                { type: 'text', text: '// archived snapshot from branch: archive/v1', tone: 'muted' },
                { type: 'text', text: 'Skills: React, TypeScript, Node.js, CSS, HTML, Git' },
              ],
            },
          },
        },
      },
    },
  },
}

export function formatPromptDir(cwd: string): string {
  if (cwd === HOME_DIR) return '~'
  if (cwd.startsWith(`${HOME_DIR}/`)) {
    return `~/${cwd.slice(HOME_DIR.length + 1)}`
  }
  return cwd
}

function resolvePath(cwd: string, target: string): string {
  let raw = target.trim()
  if (!raw || raw === '~') return HOME_DIR
  if (raw.startsWith('~/')) {
    raw = `${HOME_DIR}/${raw.slice(2)}`
  } else if (!raw.startsWith('/')) {
    raw = `${cwd}/${raw}`
  }

  const parts = raw.split('/')
  const stack: string[] = []
  for (const part of parts) {
    if (!part || part === '.') continue
    if (part === '..') {
      if (stack.length > 0) stack.pop()
    } else {
      stack.push(part)
    }
  }

  return '/' + stack.join('/')
}

function getNodeAt(absPath: string): FsNode | null {
  if (absPath === HOME_DIR) return VIRTUAL_FS
  if (!absPath.startsWith(`${HOME_DIR}/`)) return null

  const rel = absPath.slice(HOME_DIR.length + 1)
  const segments = rel.split('/').filter(Boolean)
  let current: FsNode = VIRTUAL_FS

  for (const seg of segments) {
    if (current.type !== 'dir') return null
    const next: FsNode | undefined = current.children[seg]
    if (!next) return null
    current = next
  }

  return current
}

export function getCompletionCandidates(cwd: string, partialPath: string, dirsOnly = false): string[] {
  const slashIdx = partialPath.lastIndexOf('/')
  const dirPart = slashIdx >= 0 ? partialPath.slice(0, slashIdx + 1) : ''
  const namePart = slashIdx >= 0 ? partialPath.slice(slashIdx + 1) : partialPath

  const basePath = dirPart ? resolvePath(cwd, dirPart) : cwd
  const node = getNodeAt(basePath)
  if (!node || node.type !== 'dir') return []

  return Object.entries(node.children)
    .filter(([name, child]) => {
      if (child.hidden && !namePart.startsWith('.')) return false
      if (dirsOnly && child.type !== 'dir') return false
      return name.startsWith(namePart)
    })
    .map(([name, child]) => `${dirPart}${name}${child.type === 'dir' ? '/' : ''}`)
}

export function formatLastLogin(date: Date, ttyIndex: number): string {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const dayName = days[date.getDay()]
  const monthName = months[date.getMonth()]
  const dayNum = String(date.getDate()).padStart(2, ' ')
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  const ss = String(date.getSeconds()).padStart(2, '0')
  const tty = `ttys${String(ttyIndex % 1000).padStart(3, '0')}`
  return `Last login: ${dayName} ${monthName} ${dayNum} ${hh}:${mm}:${ss} on ${tty}`
}

export function getBootLines(
  pathname: string,
  lang: TerminalLang,
  lastLogin: string,
): OutputLine[] {
  const isJp = lang === 'jp'

  const lines: OutputLine[] = [
    { type: 'text', text: lastLogin, tone: 'muted' },
    { type: 'spacer' },
    { type: 'ascii', text: ASCII_BANNER, tone: 'accent' },
    { type: 'spacer' },
    {
      type: 'text',
      text: isJp
        ? 'Under Reconstruction — ホームページを作り直しています。'
        : 'Under Reconstruction — Rebuilding this site from scratch.',
      tone: 'default',
    },
    {
      type: 'text',
      text: isJp
        ? 'デザインと構成を刷新するため、一時的に非公開としています。'
        : 'Temporarily offline while a new portfolio & gallery are in the works.',
      tone: 'muted',
    },
  ]

  if (pathname && pathname !== '/') {
    lines.push({
      type: 'text',
      text: isJp
        ? `route "${pathname}" はリニューアル作業中のため一時停止中です。`
        : `Note: route "${pathname}" is temporarily offline during reconstruction.`,
      tone: 'muted',
    })
  }

  lines.push(
    { type: 'spacer' },
    {
      type: 'progress',
      label: 'Rebuild',
      percent: 35,
      detail: isJp ? '設計・デザイン中' : 'Design & Architecture',
    },
    { type: 'spacer' },
    {
      type: 'text',
      text: isJp
        ? "'help' を入力するか、下のコマンドをクリックしてください。"
        : "Type 'help' or select a command below.",
      tone: 'muted',
    },
  )

  return lines
}

export function executeCommand(rawInput: string, ctx: CommandContext): CommandResult {
  const trimmed = rawInput.trim()
  if (!trimmed) {
    return { lines: [] }
  }

  const [cmdRaw, ...args] = trimmed.split(/\s+/)
  const cmd = cmdRaw.toLowerCase()
  const isJp = ctx.lang === 'jp'

  switch (cmd) {
    case 'help':
      return {
        lines: isJp
          ? [
              { type: 'text', text: '利用可能なコマンド:', tone: 'heading' },
              { type: 'kv', key: 'whoami', value: 'プロフィールを表示' },
              { type: 'kv', key: 'status', value: 'リニューアルの進捗状況を表示' },
              { type: 'kv', key: 'fastfetch', value: 'サイト・環境情報を表示' },
              { type: 'kv', key: 'links', value: 'GitHub / X のリンクを表示' },
              { type: 'kv', key: 'ls / cd / cat', value: '仮想ディレクトリを探索 (例: cd archive)' },
              { type: 'kv', key: 'pwd / git', value: 'カレントディレクトリ・git 状態を確認' },
              { type: 'kv', key: 'lang', value: '表示言語を切替 (en / jp)' },
              { type: 'kv', key: 'theme', value: 'カラーテーマ切替 (mono / teal / amber)' },
              { type: 'kv', key: 'reboot', value: '起動画面を再再生' },
              { type: 'kv', key: 'clear', value: '出力をクリア (Ctrl + L)' },
            ]
          : [
              { type: 'text', text: 'Available commands:', tone: 'heading' },
              { type: 'kv', key: 'whoami', value: 'Display profile information' },
              { type: 'kv', key: 'status', value: 'Show rebuild progress checklist' },
              { type: 'kv', key: 'fastfetch', value: 'Display site & stack summary' },
              { type: 'kv', key: 'links', value: 'List external links (GitHub, X)' },
              { type: 'kv', key: 'ls / cd / cat', value: 'Explore virtual files (e.g. cd archive)' },
              { type: 'kv', key: 'pwd / git', value: 'Inspect working directory & git status' },
              { type: 'kv', key: 'lang', value: 'Switch language (en / jp)' },
              { type: 'kv', key: 'theme', value: 'Switch color theme (mono / teal / amber)' },
              { type: 'kv', key: 'reboot', value: 'Replay initial boot output' },
              { type: 'kv', key: 'clear', value: 'Clear terminal output (Ctrl + L)' },
            ],
      }

    case 'whoami':
      return {
        lines: [
          { type: 'text', text: 'Amemiya', tone: 'heading' },
          {
            type: 'kv',
            key: 'Roles',
            value: 'Programmer / Photographer / Mechanic / Designer',
            tone: 'accent',
          },
          { type: 'kv', key: 'Focus', value: 'Web Development, UI Design, Photography, Machines' },
          {
            type: 'kv',
            key: 'State',
            value: isJp
              ? 'ホームページをゼロから作り直し中 (v2)'
              : 'Rebuilding personal homepage from scratch (v2)',
          },
        ],
      }

    case 'status':
      return {
        lines: isJp
          ? [
              { type: 'text', text: 'Rebuild Checklist (v1 -> v2):', tone: 'heading' },
              { type: 'text', text: '  [x] 旧サイトを archive/v1 ブランチへ退避', tone: 'ok' },
              { type: 'text', text: '  [x] 改修中メンテナンス画面（ターミナル）を公開', tone: 'ok' },
              { type: 'text', text: '  [~] 新デザインシステム・レイアウト設計', tone: 'warn' },
              { type: 'text', text: '  [ ] Works / Photography ギャラリー実装', tone: 'muted' },
              { type: 'text', text: '  [ ] v2 本公開', tone: 'muted' },
              { type: 'spacer' },
              { type: 'progress', label: 'Overall', percent: 35, detail: '進行中' },
            ]
          : [
              { type: 'text', text: 'Rebuild Checklist (v1 -> v2):', tone: 'heading' },
              { type: 'text', text: '  [x] Archive legacy site to branch: archive/v1', tone: 'ok' },
              { type: 'text', text: '  [x] Deploy maintenance terminal on main', tone: 'ok' },
              { type: 'text', text: '  [~] Design new layout & typography system', tone: 'warn' },
              { type: 'text', text: '  [ ] Build works & photography gallery', tone: 'muted' },
              { type: 'text', text: '  [ ] Launch v2', tone: 'muted' },
              { type: 'spacer' },
              { type: 'progress', label: 'Overall', percent: 35, detail: 'In Progress' },
            ],
      }

    case 'fastfetch':
    case 'neofetch': {
      const prefix: OutputLine[] =
        cmd === 'neofetch'
          ? [
              {
                type: 'text',
                text: isJp
                  ? 'note: neofetch は開発終了済みのため fastfetch を実行しています。'
                  : 'note: neofetch is archived — running fastfetch instead.',
                tone: 'muted',
              },
              { type: 'spacer' },
            ]
          : []
      return {
        lines: [
          ...prefix,
          { type: 'ascii', text: ASCII_BANNER, tone: 'accent' },
          { type: 'spacer' },
          { type: 'kv', key: 'Host', value: 'amemiya@homepage' },
          { type: 'kv', key: 'Mode', value: 'Maintenance / Under Reconstruction', tone: 'warn' },
          { type: 'kv', key: 'Roles', value: 'Programmer · Photographer · Mechanic · Designer' },
          { type: 'kv', key: 'Stack', value: 'React 19 / TypeScript / Vite' },
          { type: 'kv', key: 'Font', value: 'HackGen Console NF' },
          { type: 'kv', key: 'Lang', value: ctx.lang.toUpperCase() },
          { type: 'kv', key: 'Theme', value: ctx.theme, tone: 'accent' },
          { type: 'kv', key: 'Archive', value: 'branch: archive/v1' },
        ],
      }
    }

    case 'links':
      return {
        lines: [
          { type: 'text', text: isJp ? '外部リンク:' : 'External Links:', tone: 'heading' },
          {
            type: 'kv',
            key: 'GitHub',
            value: 'https://github.com/amemya',
            href: 'https://github.com/amemya',
          },
          {
            type: 'kv',
            key: 'X',
            value: 'https://x.com/arnemya',
            href: 'https://x.com/arnemya',
          },
        ],
      }

    case 'ls': {
      const flags = args.filter((a) => a.startsWith('-'))
      const pathArgs = args.filter((a) => !a.startsWith('-'))
      const showAll = flags.some((f) => f.includes('a'))
      const longList = flags.some((f) => f.includes('l'))

      const targetPath = pathArgs[0] ? resolvePath(ctx.cwd, pathArgs[0]) : ctx.cwd
      const node = getNodeAt(targetPath)

      if (!node) {
        return {
          lines: [
            {
              type: 'text',
              text: `ls: ${pathArgs[0]}: No such file or directory`,
              tone: 'err',
            },
          ],
        }
      }

      if (node.type === 'file') {
        return {
          lines: [{ type: 'text', text: pathArgs[0] ?? targetPath, tone: 'default' }],
        }
      }

      const entries = Object.entries(node.children)
        .filter(([, child]) => showAll || !child.hidden)
        .sort(([a], [b]) => a.localeCompare(b))

      if (longList) {
        const lines: OutputLine[] = entries.map(([name, child]) => {
          const perm =
            child.type === 'dir'
              ? 'drwxr-xr-x'
              : child.denied
                ? '-rw-------'
                : '-rw-r--r--'
          const display = child.type === 'dir' ? `${name}/` : name
          return {
            type: 'text',
            text: `${perm}  amemiya  staff  ${display}`,
            tone: child.type === 'dir' ? 'accent' : 'default',
          }
        })
        return { lines }
      }

      const names = entries.map(([name, child]) =>
        child.type === 'dir' ? `${name}/` : name,
      )
      return {
        lines: [{ type: 'text', text: names.join('   '), tone: 'accent' }],
      }
    }

    case 'cd': {
      const target = args[0] ?? '~'
      const resolved = resolvePath(ctx.cwd, target)

      if (!resolved.startsWith(HOME_DIR)) {
        return {
          lines: [
            {
              type: 'text',
              text: `cd: permission denied: ${target}`,
              tone: 'err',
            },
          ],
        }
      }

      const node = getNodeAt(resolved)
      if (!node) {
        return {
          lines: [
            {
              type: 'text',
              text: `cd: no such file or directory: ${target}`,
              tone: 'err',
            },
          ],
        }
      }

      if (node.type !== 'dir') {
        return {
          lines: [
            {
              type: 'text',
              text: `cd: not a directory: ${target}`,
              tone: 'err',
            },
          ],
        }
      }

      return {
        action: { type: 'cd', cwd: resolved },
        lines: [],
      }
    }

    case 'cat': {
      const target = args[0]
      if (!target) {
        return {
          lines: [{ type: 'text', text: 'usage: cat <file>  (e.g. cat README.md)', tone: 'muted' }],
        }
      }

      const resolved = resolvePath(ctx.cwd, target)
      const node = getNodeAt(resolved)

      if (!node) {
        return {
          lines: [{ type: 'text', text: `cat: ${target}: No such file or directory`, tone: 'err' }],
        }
      }

      if (node.type === 'dir') {
        return {
          lines: [{ type: 'text', text: `cat: ${target}: Is a directory`, tone: 'warn' }],
        }
      }

      if (node.denied) {
        return {
          lines: [{ type: 'text', text: `cat: ${target}: Permission denied (nice try)`, tone: 'err' }],
        }
      }

      return { lines: node.content(ctx.lang) }
    }

    case 'pwd':
      return {
        lines: [{ type: 'text', text: ctx.cwd, tone: 'default' }],
      }

    case 'echo': {
      const expanded = args
        .join(' ')
        .replace(/\$USER\b/g, 'guest')
        .replace(/\$HOME\b/g, HOME_DIR)
        .replace(/\$PWD\b/g, ctx.cwd)
        .replace(/\$SHELL\b/g, '/bin/zsh')
      return {
        lines: [{ type: 'text', text: expanded, tone: 'default' }],
      }
    }

    case 'uname': {
      const all = args.includes('-a')
      return {
        lines: [
          {
            type: 'text',
            text: all
              ? 'Darwin amemiya-homepage 24.0.0 WebOS arm64 (maintenance-shell)'
              : 'Darwin',
            tone: 'default',
          },
        ],
      }
    }

    case 'id':
      return {
        lines: [{ type: 'text', text: 'uid=1000(guest) gid=1000(visitors) groups=1000(visitors)' }],
      }

    case 'history': {
      if (ctx.history.length === 0) {
        return { lines: [{ type: 'text', text: '(empty)', tone: 'muted' }] }
      }
      return {
        lines: ctx.history.map((item, idx) => ({
          type: 'text',
          text: `${String(idx + 1).padStart(4, ' ')}  ${item}`,
          tone: 'default',
        })),
      }
    }

    case 'git': {
      const sub = args[0]?.toLowerCase()
      if (sub === 'status') {
        return {
          lines: [
            { type: 'text', text: 'On branch main', tone: 'default' },
            { type: 'text', text: 'nothing to commit, working tree clean', tone: 'ok' },
          ],
        }
      }
      if (sub === 'branch') {
        return {
          lines: [
            { type: 'text', text: '  archive/v1', tone: 'muted' },
            { type: 'text', text: '* main', tone: 'ok' },
          ],
        }
      }
      if (sub === 'log') {
        return {
          lines: [
            { type: 'text', text: 'feat: launch terminal maintenance page (HEAD -> main)', tone: 'accent' },
            { type: 'text', text: 'archive: save legacy homepage (v1) -> branch archive/v1', tone: 'muted' },
          ],
        }
      }
      return {
        lines: [
          {
            type: 'text',
            text: 'usage: git <status | branch | log>',
            tone: 'muted',
          },
        ],
      }
    }

    case 'rm':
    case 'mkdir':
    case 'touch':
    case 'mv':
    case 'cp':
    case 'chmod':
      return {
        lines: [
          {
            type: 'text',
            text: `${cmd}: read-only file system`,
            tone: 'err',
          },
        ],
      }

    case 'vim':
    case 'nvim':
    case 'vi':
    case 'nano':
      return {
        lines: [
          {
            type: 'text',
            text: `${cmd}: read-only environment (no need to get stuck in vim today)`,
            tone: 'muted',
          },
        ],
      }

    case 'exit':
    case 'logout':
      return {
        lines: [
          {
            type: 'text',
            text: 'logout: just close the browser tab whenever you are ready.',
            tone: 'muted',
          },
        ],
      }

    case 'lang': {
      const arg = args[0]?.toLowerCase()
      let nextLang: TerminalLang

      if (!arg) {
        nextLang = ctx.lang === 'en' ? 'jp' : 'en'
      } else if (arg === 'en' || arg === 'english') {
        nextLang = 'en'
      } else if (arg === 'jp' || arg === 'ja' || arg === 'japanese') {
        nextLang = 'jp'
      } else {
        return {
          lines: [
            {
              type: 'text',
              text: `Unknown language "${args[0]}". Available: en, jp`,
              tone: 'err',
            },
          ],
        }
      }

      return {
        action: { type: 'lang', lang: nextLang },
        lines: [
          {
            type: 'text',
            text:
              nextLang === 'jp'
                ? '表示言語を日本語 (JP) に切り替えました。'
                : 'Language switched to English (EN).',
            tone: 'ok',
          },
        ],
      }
    }

    case 'theme': {
      const themes: TerminalTheme[] = ['mono', 'teal', 'amber']
      const requested = args[0]?.toLowerCase() as TerminalTheme | undefined

      if (!requested) {
        const nextTheme = themes[(themes.indexOf(ctx.theme) + 1) % themes.length]
        return {
          action: { type: 'theme', theme: nextTheme },
          lines: [
            {
              type: 'text',
              text: `Theme switched to "${nextTheme}". (options: mono | teal | amber)`,
              tone: 'ok',
            },
          ],
        }
      }

      if (!themes.includes(requested)) {
        return {
          lines: [
            {
              type: 'text',
              text: `Unknown theme "${requested}". Available: mono, teal, amber`,
              tone: 'err',
            },
          ],
        }
      }

      return {
        action: { type: 'theme', theme: requested },
        lines: [{ type: 'text', text: `Theme set to "${requested}".`, tone: 'ok' }],
      }
    }

    case 'date':
      return {
        lines: [{ type: 'text', text: new Date().toString(), tone: 'default' }],
      }

    case 'sudo':
      return {
        lines: [
          {
            type: 'text',
            text: 'guest is not in the sudoers file. This incident will be reported.',
            tone: 'err',
          },
        ],
      }

    case 'clear':
      return {
        action: { type: 'clear' },
        lines: [],
      }

    case 'reboot':
      return {
        action: { type: 'reboot' },
        lines: [],
      }

    default:
      return {
        lines: [
          {
            type: 'text',
            text: `zsh: command not found: ${cmdRaw}. Type 'help' for available commands.`,
            tone: 'err',
          },
        ],
      }
  }
}
