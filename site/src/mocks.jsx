// Small drawn stand-ins for the system screens people meet while installing,
// so each step shows exactly what to click.

export function AppIcon({ name, mac }) {
  return (
    <div className="visual-center">
      <div className="app-tile">
        <img src="/favicon.svg" alt="" width="72" height="72" className={mac ? 'squircle' : ''} />
        <span>{name}</span>
        <Cursor label="double-click" />
      </div>
    </div>
  )
}

function Cursor({ label }) {
  return (
    <span className="cursor" aria-hidden="true">
      <svg width="20" height="24" viewBox="0 0 20 24">
        <path d="M2 2v17l4.5-4 3 7 3-1.3-3-6.8H16z" fill="#fff" stroke="#111" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      {label && <em>{label}</em>}
    </span>
  )
}

export function MacBlocked() {
  return (
    <div className="mock mac-window" aria-label="System Settings, Privacy and Security">
      <div className="mac-bar">
        <i /> <i /> <i />
        <span>Privacy &amp; Security</span>
      </div>
      <div className="mock-body">
        <div className="mock-label">Security</div>
        <div className="mock-row">
          <span>“Photo Select” was blocked to protect your Mac.</span>
          <span className="mock-btn hot">
            Open Anyway
            <Cursor />
          </span>
        </div>
      </div>
    </div>
  )
}

export function ExtractMenu() {
  return (
    <div className="visual-center">
      <div className="mock menu" aria-label="Right-click menu with Extract All">
        <div className="menu-file">🗜 photo-select-windows.zip</div>
        <div className="menu-item">Open</div>
        <div className="menu-item hot">
          Extract All…
          <Cursor />
        </div>
        <div className="menu-item">Copy as path</div>
        <div className="menu-item">Properties</div>
      </div>
    </div>
  )
}

export function SmartScreen() {
  return (
    <div className="mock smartscreen" aria-label="Windows protected your PC">
      <h4>Windows protected your PC</h4>
      <p>Microsoft Defender SmartScreen prevented an unrecognized app from starting.</p>
      <span className="ss-link">More info</span>
      <div className="ss-actions">
        <span className="mock-btn light hot">
          Run anyway
          <Cursor />
        </span>
        <span className="mock-btn light">Don’t run</span>
      </div>
    </div>
  )
}

export function Firewall() {
  return (
    <div className="mock win-dialog" aria-label="Windows Firewall, allow access">
      <div className="win-bar">Windows Security</div>
      <div className="mock-body">
        <p>Allow photo-select on these networks:</p>
        <label className="check on">
          <span className="box">✓</span> Private networks
        </label>
        <label className="check">
          <span className="box" /> Public networks
        </label>
        <div className="ss-actions">
          <span className="mock-btn light hot">
            Allow access
            <Cursor />
          </span>
          <span className="mock-btn light">Cancel</span>
        </div>
      </div>
    </div>
  )
}
