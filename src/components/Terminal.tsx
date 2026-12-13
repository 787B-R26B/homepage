import { useState, useEffect, useRef, useCallback } from 'react'
import {
  AVAILABLE_COMMANDS,
  HOME_DIR,
  QUICK_COMMANDS,
  executeCommand,
  formatLastLogin,
  formatPromptDir,
  getBootLines,
  getCompletionCandidates,
  type OutputLine,
  type TerminalLang,
  type TerminalTheme,
} from '../data/commands'
import './Terminal.css'

interface HistoryEntry {
  id: number
  cwd: string
  command?: string
  lines: OutputLine[]
}

function formatClock(date: Date): string {
  return date.toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

function renderProgressBar(percent: number): string {
  const total = 20
  const filled = Math.round((percent / 100) * total)
  return '█'.repeat(filled) + '░'.repeat(total - filled)
}

function OutputLineView({ line }: { line: OutputLine }) {
  switch (line.type) {
    case 'spacer':
      return <div className="term-spacer" aria-hidden="true" />

    case 'ascii':
      return (
        <pre className={`term-ascii tone-${line.tone ?? 'accent'}`}>
          {line.text}
        </pre>
      )

    case 'progress':
      return (
        <div className="term-progress-row">
          <span className="term-progress-label">{line.label}</span>
          <span className="term-progress-bar">
            [{renderProgressBar(line.percent)}]
          </span>
          <span className="term-progress-pct">{line.percent}%</span>
          {line.detail && (
            <span className="term-progress-detail">— {line.detail}</span>
          )}
        </div>
      )

    case 'kv':
      return (
        <div className="term-kv">
          <span className="term-kv-key">{line.key}</span>
          {line.href ? (
            <a
              className="term-kv-value term-link"
              href={line.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {line.value} ↗
            </a>
          ) : (
            <span className={`term-kv-value tone-${line.tone ?? 'default'}`}>
              {line.value}
            </span>
          )}
        </div>
      )

    case 'text':
      return (
        <div className={`term-line tone-${line.tone ?? 'default'}`}>
          {line.text}
        </div>
      )
  }
}

const LAST_LOGIN_KEY = 'amemiya_terminal_last_login'
const TTY_COUNT_KEY = 'amemiya_terminal_tty'

function readInitialLoginInfo(): { line: string; nextTty: number } {
  try {
    const savedTime = window.localStorage.getItem(LAST_LOGIN_KEY)
    const savedTty = Number(window.localStorage.getItem(TTY_COUNT_KEY) ?? '0')
    const tty = Number.isFinite(savedTty) && savedTty >= 0 ? savedTty : 0
    const displayDate = savedTime ? new Date(savedTime) : new Date()
    const validDate = Number.isNaN(displayDate.getTime()) ? new Date() : displayDate
    return {
      line: formatLastLogin(validDate, tty),
      nextTty: tty + 1,
    }
  } catch {
    return {
      line: formatLastLogin(new Date(), 0),
      nextTty: 1,
    }
  }
}

export default function Terminal() {
  const [theme, setTheme] = useState<TerminalTheme>('mono')
  const [lang, setLang] = useState<TerminalLang>('en')
  const [cwd, setCwd] = useState<string>(HOME_DIR)
  const [loginInfo] = useState(() => readInitialLoginInfo())
  const [showBoot, setShowBoot] = useState(true)
  const bootSequence = showBoot
    ? getBootLines(window.location.pathname, lang, loginInfo.line)
    : []
  const [bootIndex, setBootIndex] = useState(0)
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [input, setInput] = useState('')
  const [cmdHistory, setCmdHistory] = useState<string[]>([])
  const [historyCursor, setHistoryCursor] = useState<number | null>(null)
  const [clock, setClock] = useState(() => formatClock(new Date()))

  const nextIdRef = useRef(1)
  const loginSavedRef = useRef(false)
  const bodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const isBooting = bootIndex < bootSequence.length

  // Persist current visit for next session's "Last login" line
  useEffect(() => {
    if (loginSavedRef.current) return
    loginSavedRef.current = true
    try {
      window.localStorage.setItem(LAST_LOGIN_KEY, new Date().toISOString())
      window.localStorage.setItem(TTY_COUNT_KEY, String(loginInfo.nextTty))
    } catch {
      // Ignore storage errors in private mode
    }
  }, [loginInfo.nextTty])

  // Sync theme attribute on root
  useEffect(() => {
    if (theme === 'mono') {
      document.documentElement.removeAttribute('data-theme')
    } else {
      document.documentElement.setAttribute('data-theme', theme)
    }
  }, [theme])

  // Sync lang attribute on root
  useEffect(() => {
    document.documentElement.lang = lang === 'jp' ? 'ja' : 'en'
  }, [lang])

  // Live clock for status bar
  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(formatClock(new Date()))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  // Step through boot lines
  useEffect(() => {
    if (!isBooting) return
    const delay = bootIndex === 0 ? 120 : 65
    const timer = window.setTimeout(() => {
      setBootIndex((prev) => prev + 1)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [bootIndex, isBooting])

  // Focus input once boot finishes
  useEffect(() => {
    if (!isBooting) {
      inputRef.current?.focus({ preventScroll: true })
    }
  }, [isBooting])

  // Auto-scroll to bottom on new output
  useEffect(() => {
    const el = bodyRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [bootIndex, entries])

  const skipBoot = useCallback(() => {
    if (isBooting) {
      setBootIndex(bootSequence.length)
    }
  }, [isBooting, bootSequence.length])

  const runCommand = useCallback(
    (raw: string) => {
      const trimmed = raw.trim()
      const result = executeCommand(trimmed, {
        theme,
        lang,
        cwd,
        history: cmdHistory,
      })

      if (trimmed) {
        setCmdHistory((prev) => [...prev, trimmed])
      }
      setHistoryCursor(null)
      setInput('')

      if (result.action?.type === 'clear') {
        setShowBoot(false)
        setBootIndex(0)
        setEntries([])
        return
      }

      if (result.action?.type === 'reboot') {
        setEntries([])
        setCwd(HOME_DIR)
        setShowBoot(true)
        setBootIndex(0)
        return
      }

      if (result.action?.type === 'theme') {
        setTheme(result.action.theme)
      }

      if (result.action?.type === 'lang') {
        setLang(result.action.lang)
      }

      if (result.action?.type === 'cd') {
        setCwd(result.action.cwd)
      }

      setEntries((prev) => [
        ...prev,
        {
          id: nextIdRef.current++,
          cwd,
          command: trimmed,
          lines: result.lines,
        },
      ])
    },
    [theme, lang, cwd, cmdHistory],
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isBooting) {
      skipBoot()
      return
    }
    runCommand(input)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault()
      runCommand('clear')
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (cmdHistory.length === 0) return
      const nextCursor =
        historyCursor === null
          ? cmdHistory.length - 1
          : Math.max(0, historyCursor - 1)
      setHistoryCursor(nextCursor)
      setInput(cmdHistory[nextCursor])
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyCursor === null) return
      if (historyCursor >= cmdHistory.length - 1) {
        setHistoryCursor(null)
        setInput('')
      } else {
        const nextCursor = historyCursor + 1
        setHistoryCursor(nextCursor)
        setInput(cmdHistory[nextCursor])
      }
      return
    }

    if (e.key === 'Tab') {
      e.preventDefault()
      const value = input.trimStart()
      if (!value) return

      const pathCmdMatch = value.match(/^(cd|cat|ls)\s+(.*)$/i)
      if (pathCmdMatch) {
        const [, pathCmd, partial] = pathCmdMatch
        const dirsOnly = pathCmd.toLowerCase() === 'cd'
        const candidates = getCompletionCandidates(cwd, partial, dirsOnly)
        if (candidates.length > 0) {
          setInput(`${pathCmd} ${candidates[0]}`)
        }
        return
      }

      const match = AVAILABLE_COMMANDS.find((c) => c.startsWith(value.toLowerCase()))
      if (match) {
        setInput(match)
      }
    }
  }

  const handleTerminalClick = () => {
    if (isBooting) {
      skipBoot()
      return
    }
    const selection = window.getSelection()
    if (selection && selection.toString().length > 0) return
    inputRef.current?.focus()
  }

  const cycleTheme = () => {
    const order: TerminalTheme[] = ['mono', 'teal', 'amber']
    const next = order[(order.indexOf(theme) + 1) % order.length]
    setTheme(next)
  }

  const toggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'jp' : 'en'))
  }

  return (
    <main className="page-shell">
      <section
        className="terminal-window"
        aria-label="Maintenance Terminal"
        onClick={handleTerminalClick}
      >
        <header className="terminal-titlebar">
          <div className="window-dots" aria-hidden="true">
            <span className="dot dot-red" />
            <span className="dot dot-yellow" />
            <span className="dot dot-green" />
          </div>

          <div className="window-title">amemiya — zsh</div>

          <div className="status-indicator">
            <span className="status-pulse" aria-hidden="true" />
            <span>Rebuilding</span>
          </div>
        </header>

        <div className="terminal-body" ref={bodyRef}>
          {bootSequence.slice(0, bootIndex).map((line, i) => (
            <OutputLineView key={`boot-${i}`} line={line} />
          ))}

          {entries.map((entry) => (
            <div key={entry.id} className="term-entry">
              <div className="term-prompt-echo">
                <span className="prompt-user">amemiya</span>
                <span className="prompt-dir">{formatPromptDir(entry.cwd)}</span>
                <span className="prompt-symbol">$</span>
                <span className="prompt-cmd">{entry.command}</span>
              </div>
              <div className="term-output">
                {entry.lines.map((line, i) => (
                  <OutputLineView key={`${entry.id}-${i}`} line={line} />
                ))}
              </div>
            </div>
          ))}

          {!isBooting && (
            <form className="term-input-row" onSubmit={handleSubmit}>
              <label className="term-prompt-label" htmlFor="terminal-input">
                <span className="prompt-user">amemiya</span>
                <span className="prompt-dir">{formatPromptDir(cwd)}</span>
                <span className="prompt-symbol">$</span>
              </label>
              <input
                id="terminal-input"
                ref={inputRef}
                type="text"
                className="term-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="help"
              />
            </form>
          )}
        </div>

        <div
          className="quick-commands"
          onClick={(e) => e.stopPropagation()}
          role="toolbar"
          aria-label="Quick commands"
        >
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              className="cmd-chip"
              onClick={() => {
                if (isBooting) skipBoot()
                runCommand(cmd)
                inputRef.current?.focus()
              }}
            >
              {cmd}
            </button>
          ))}
        </div>

        <footer
          className="terminal-statusbar"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="statusbar-left">
            <span className="status-item">main</span>
            <span className="status-item status-hide-sm">maintenance</span>
          </div>
          <div className="statusbar-right">
            <button
              type="button"
              className="status-theme-btn"
              onClick={toggleLang}
              title="Click to switch language (EN / JP)"
            >
              lang:{lang.toUpperCase()}
            </button>
            <button
              type="button"
              className="status-theme-btn"
              onClick={cycleTheme}
              title="Click to switch theme"
            >
              theme:{theme}
            </button>
            <span className="status-item">{clock}</span>
          </div>
        </footer>
      </section>
    </main>
  )
}
