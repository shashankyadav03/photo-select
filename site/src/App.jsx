import { useEffect, useState } from 'react'
import { PLATFORMS, detectMacChip, detectOS } from './platform.js'
import { CopyCommand, DownloadButton, Kbd, Tabs, formatSize } from './components.jsx'
import { AppIcon, ExtractMenu, MacBlocked, SmartScreen, Firewall } from './mocks.jsx'

const LOCAL_URL = 'http://localhost:8787'
const site = typeof window !== 'undefined' ? window.location.origin : ''

export default function App() {
  const [detected] = useState(detectOS)
  const [os, setOS] = useState(detected === 'phone' ? 'mac' : detected)
  const [chip, setChip] = useState(null)
  const [manifest, setManifest] = useState(null)

  useEffect(() => {
    if (detected === 'mac') detectMacChip().then(setChip)
    fetch('/downloads/manifest.json')
      .then((r) => (r.ok ? r.json() : null))
      .then(setManifest)
      .catch(() => setManifest(null))
  }, [detected])

  useReveal()

  return (
    <>
      <Header os={os} chip={chip} manifest={manifest} phone={detected === 'phone'} />
      <main>
        {detected === 'phone' && <PhoneBanner />}
        <Hero os={os} chip={chip} manifest={manifest} phone={detected === 'phone'} />
        <Install os={os} setOS={setOS} chip={chip} manifest={manifest} />
        <Swipe />
        <Privacy />
        <Help os={os} />
      </main>
      <Footer manifest={manifest} />
    </>
  )
}

// Fade sections in as they scroll into view.
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  })
}

// The download that fits this visitor's computer.
function bestDownload(os, chip) {
  if (os === 'mac') return chip === 'intel' ? 'mac-intel' : 'mac-apple-silicon'
  return os === 'windows' ? 'windows' : 'linux'
}

const DOWNLOAD_NAME = {
  'mac-apple-silicon': 'Mac',
  'mac-intel': 'Mac (Intel)',
  windows: 'Windows',
  linux: 'Linux',
  'linux-arm64': 'Linux (ARM)',
}

function Header({ os, chip, manifest, phone }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  // Phones can't run the app, so they never get a download button.
  const file = !phone && manifest?.files?.[bestDownload(os, chip)]
  return (
    <header className={scrolled ? 'header scrolled' : 'header'}>
      <div className="header-inner">
        <a href="#top" className="brand">
          <img src="/favicon.svg" alt="" width="26" height="26" /> Photo Select
        </a>
        <nav>
          <a href="#install">Install</a>
          <a href="#swipe">Swipe</a>
          <a href="#help">Help</a>
          {file ? (
            <a className="pill-link" href={`/downloads/${file.name}`} download>
              Download
            </a>
          ) : (
            <a className="pill-link" href="#install">
              Get it
            </a>
          )}
        </nav>
      </div>
    </header>
  )
}

function PhoneBanner() {
  return (
    <div className="phone-banner">
      <b>📱 Open this page on your computer.</b> The app runs on the computer with your photos; your phone is for
      swiping.
      <CopyCommand command={site} label="Copy link" />
    </div>
  )
}

function Hero({ os, chip, manifest, phone }) {
  const label = bestDownload(os, chip)
  const file = !phone && manifest?.files?.[label]
  return (
    <section className="hero" id="top">
      <div className="hero-text">
        <p className="eyebrow">Free · Private · Mac, Windows &amp; Linux</p>
        <h1>
          25,000 photos.
          <br />
          <span className="grad">Keep the best 500.</span>
        </h1>
        <p className="lead">Swipe through your photo library on your phone. Right to keep, left to skip.</p>
        <div className="hero-actions">
          {file ? (
            <a className="button primary big" href={`/downloads/${file.name}`} download>
              <DownloadIcon /> Download for {DOWNLOAD_NAME[label]}
            </a>
          ) : (
            <a className="button primary big" href="#install">
              {phone ? 'See how it works' : 'Get Photo Select'}
            </a>
          )}
          {!phone && (
            <a className="button ghost big" href="#install">
              How to install
            </a>
          )}
        </div>
        <p className="hero-meta">
          {file ? `${formatSize(file.size)} · ` : ''}No account · Photos never leave your computer
        </p>
      </div>
      <div className="hero-visual">
        <div className="glow" />
        <PhoneFrame src="/shots/swipe.jpg" alt="Swiping through photos on a phone" />
      </div>
    </section>
  )
}

function PhoneFrame({ src, alt }) {
  return (
    <div className="phone-frame">
      <img src={src} alt={alt} width="390" height="780" />
    </div>
  )
}

function DownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v12m0 0-5-5m5 5 5-5M4 20h16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Install({ os, setOS, chip, manifest }) {
  const steps = {
    mac: macSteps(chip, manifest),
    windows: windowsSteps(manifest),
    linux: linuxSteps(manifest),
  }[os]
  return (
    <section id="install" className="section">
      <div className="section-head reveal">
        <p className="eyebrow">Install</p>
        <h2>Ready in two minutes</h2>
        <p className="section-lead">On the computer that has your photos.</p>
        <Tabs tabs={PLATFORMS} value={os} onChange={setOS} />
      </div>
      <ol className="timeline" key={os}>
        {[...steps, ...commonSteps(os)].map((s, i) => (
          <li className="step reveal" key={s.title}>
            <div className="step-visual">{s.visual}</div>
            <div className="step-text">
              <span className="step-num">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              {s.extra}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function macSteps(chip, manifest) {
  return [
    {
      title: 'Download',
      text: chip === 'intel' ? 'This looks like an Intel Mac.' : 'Most Macs from 2021 on have an Apple chip.',
      visual: (
        <div className="visual-center stack">
          <DownloadButton manifest={manifest} label="mac-apple-silicon" primary={chip !== 'intel'}>
            Mac · Apple chip
          </DownloadButton>
          <DownloadButton manifest={manifest} label="mac-intel" primary={chip === 'intel'}>
            Mac · Intel
          </DownloadButton>
        </div>
      ),
      extra: (
        <p className="hint">
          Apple menu → About This Mac shows <i>Chip: Apple M…</i> or <i>Intel</i>.
        </p>
      ),
    },
    {
      title: 'Open it',
      text: 'Open the zip in Downloads, then double-click Photo Select.',
      visual: <AppIcon name="Photo Select" mac />,
    },
    {
      title: 'Blocked? Allow it once',
      text: 'Click Done. Then System Settings → Privacy & Security → Open Anyway.',
      visual: <MacBlocked />,
      extra: <p className="hint">Asked about network connections? Click Allow, so your phone can connect.</p>,
    },
  ]
}

function windowsSteps(manifest) {
  return [
    {
      title: 'Download',
      text: 'One zip, about 3 MB.',
      visual: (
        <div className="visual-center">
          <DownloadButton manifest={manifest} label="windows" primary>
            Windows
          </DownloadButton>
        </div>
      ),
    },
    {
      title: 'Extract',
      text: 'Right-click the zip → Extract All → Extract.',
      visual: <ExtractMenu />,
    },
    {
      title: 'Open photo-select',
      text: 'If Windows warns you: More info → Run anyway. Keep the black window open.',
      visual: <SmartScreen />,
    },
    {
      title: 'Allow access',
      text: 'Tick Private networks, so your phone can connect.',
      visual: <Firewall />,
    },
  ]
}

function linuxSteps(manifest) {
  return [
    {
      title: 'Download',
      text: 'x86-64 for most PCs, ARM64 for Raspberry Pi and similar.',
      visual: (
        <div className="visual-center stack">
          <DownloadButton manifest={manifest} label="linux" primary>
            Linux · x86-64
          </DownloadButton>
          <DownloadButton manifest={manifest} label="linux-arm64">
            Linux · ARM64
          </DownloadButton>
        </div>
      ),
    },
    {
      title: 'Unzip and run',
      text: 'Double-click photo-select, or run ./photo-select.',
      visual: <AppIcon name="photo-select" />,
    },
  ]
}

function commonSteps(os) {
  return [
    {
      title: 'Pick your photo folder',
      text:
        os === 'mac'
          ? 'Your browser opens the setup page. Click Choose folder.'
          : 'Your browser opens the setup page. Paste the folder path.',
      visual: <Shot src="/shots/setup-folder.jpg" alt="Choosing the photo folder" w={584} h={449} />,
      extra:
        os === 'windows' ? (
          <p className="hint">
            In File Explorer: right-click the folder → <b>Copy as path</b>, then <Kbd>Ctrl</Kbd>+<Kbd>V</Kbd>.
          </p>
        ) : os === 'linux' ? (
          <p className="hint">
            e.g. <code>/home/you/Pictures</code>
          </p>
        ) : null,
    },
    {
      title: 'Open it on your phone',
      text: 'Same Wi-Fi, then type the address it shows. That’s it.',
      visual: <Shot src="/shots/setup-phone.jpg" alt="The address to open on your phone" w={584} h={661} />,
      extra: (
        <p className="hint">
          Browser didn’t open?{' '}
          <a href={LOCAL_URL} target="_blank" rel="noreferrer">
            Open Photo Select ↗
          </a>
        </p>
      ),
    },
  ]
}

function Shot({ src, alt, w, h }) {
  return (
    <div className="shot">
      <img src={src} alt={alt} width={w} height={h} loading="lazy" />
    </div>
  )
}

function Swipe() {
  const gestures = [
    ['→', 'Keep', 'swipe right', 'yes'],
    ['←', 'Skip', 'swipe left', 'no'],
    ['↑', 'Maybe', 'see it later', 'maybe'],
    ['⤢', 'Zoom', 'pinch or double-tap', ''],
    ['↶', 'Undo', 'tap ↶', ''],
  ]
  return (
    <section id="swipe" className="section">
      <div className="section-head reveal">
        <p className="eyebrow">Swipe</p>
        <h2>Then just swipe</h2>
        <p className="section-lead">Mirror your phone to the TV and let everyone vote.</p>
      </div>
      <div className="gestures reveal">
        {gestures.map(([icon, title, sub, kind]) => (
          <div className={`gesture ${kind}`} key={title}>
            <span className="g-icon">{icon}</span>
            <b>{title}</b>
            <small>{sub}</small>
          </div>
        ))}
      </div>
      <div className="tv reveal">
        <span className="tv-icon">📺</span>
        <div>
          <b>On the TV</b>
          <p>
            iPhone: Control Centre → Screen Mirroring. Android: Cast. Several phones can swipe at once.
          </p>
        </div>
      </div>
    </section>
  )
}

function Privacy() {
  const items = [
    ['🔒', 'Nothing uploaded', 'Photos stay on your computer.'],
    ['🗂', 'Originals untouched', 'Keepers are copied to a Selected folder.'],
    ['💾', 'Stop any time', 'Progress saves after every swipe.'],
  ]
  return (
    <section className="section">
      <div className="trio reveal">
        {items.map(([icon, title, text]) => (
          <div className="trio-item" key={title}>
            <span className="trio-icon">{icon}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function Help({ os }) {
  const uninstall = {
    mac: 'Quit it, then drag Photo Select to the Trash.',
    windows: 'Delete the folder you extracted (and the zip).',
    linux: 'Delete the folder you unzipped.',
  }[os]

  const faqs = [
    [
      'My phone can’t open the address',
      <>
        Phone and computer must be on the <b>same Wi-Fi</b> (not a guest network), with the app running. If you clicked
        Deny on the network question: on Mac, System Settings → Network → Firewall → Options; on Windows, search “Allow
        an app through Windows Firewall”.
      </>,
    ],
    [
      'Nothing happened after I opened the app',
      <>
        Give it a few seconds, then click{' '}
        <a href={LOCAL_URL} target="_blank" rel="noreferrer">
          Open Photo Select
        </a>
        . Still nothing? Download it again from this page.
      </>,
    ],
    ['“Photo folder not found”', 'The drive isn’t plugged in, was renamed, or the path has a typo.'],
    ['Some photos say “Preview not available”', 'Camera RAW files only preview on a Mac. You can still swipe them.'],
    ['How do I carry on later?', 'Open Photo Select again and choose the same folders. It continues where you left off.'],
    ['How do I start over?', 'Quit the app and delete the hidden .photo-select folder inside your output folder.'],
    ['How do I update?', 'Download it again from this page. Your progress is kept.'],
    [
      'How do I quit or uninstall?',
      <>
        Click “Quit Photo Select” at the bottom of the setup page (on Windows, close the black window). To uninstall:{' '}
        {uninstall}
      </>,
    ],
  ]

  return (
    <section id="help" className="section">
      <div className="section-head reveal">
        <p className="eyebrow">Help</p>
        <h2>Questions</h2>
      </div>
      <div className="faq reveal">
        {faqs.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <div>{a}</div>
          </details>
        ))}
      </div>
    </section>
  )
}

function Footer({ manifest }) {
  return (
    <footer className="footer">
      <span>
        <img src="/favicon.svg" alt="" width="18" height="18" /> Photo Select
        {manifest?.version ? ` · ${manifest.version}` : ''}
      </span>
      <span>Made for friends. Your photos stay on your computer.</span>
    </footer>
  )
}
