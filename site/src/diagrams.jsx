// Line icons and diagrams, so the page explains itself with pictures.

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }

export function LaptopIcon() {
  return (
    <svg viewBox="0 0 64 48" width="88" height="66" aria-hidden="true">
      <rect x="10" y="6" width="44" height="30" rx="3" {...stroke} />
      <path d="M4 40h56l-4 4H8z" {...stroke} />
      <path d="M22 16h8l2 3h10v10H22z" fill="rgba(245,184,46,.25)" stroke="#f5b82e" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

export function PhoneIcon({ tilt = 0 }) {
  return (
    <svg viewBox="0 0 32 52" width="40" height="66" aria-hidden="true" style={{ transform: `rotate(${tilt}deg)` }}>
      <rect x="3" y="2" width="26" height="48" rx="5" {...stroke} />
      <rect x="7" y="9" width="18" height="26" rx="2" fill="rgba(108,140,255,.25)" stroke="none" />
      <path d="M14 43h4" {...stroke} />
    </svg>
  )
}

export function TvIcon() {
  return (
    <svg viewBox="0 0 64 48" width="88" height="66" aria-hidden="true">
      <rect x="4" y="4" width="56" height="34" rx="3" {...stroke} />
      <rect x="9" y="9" width="46" height="24" rx="1.5" fill="rgba(46,204,113,.18)" stroke="none" />
      <path d="M24 44h16M32 38v6" {...stroke} />
    </svg>
  )
}

function CloudOff() {
  return (
    <svg viewBox="0 0 48 36" width="44" height="33" aria-hidden="true">
      <path d="M14 30h22a8 8 0 0 0 1-15.9A11 11 0 0 0 16 12a9 9 0 0 0-2 18z" {...stroke} />
      <path d="M6 4l36 28" stroke="#ff4d5e" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

function Wifi() {
  return (
    <svg viewBox="0 0 32 24" width="30" height="22" aria-hidden="true">
      <path d="M3 9a19 19 0 0 1 26 0M8 14a12 12 0 0 1 16 0M13 19a5 5 0 0 1 6 0" {...stroke} />
    </svg>
  )
}

// Computer → Wi-Fi → phones → TV, with the cloud crossed out.
export function FlowDiagram() {
  return (
    <div className="flow" role="img" aria-label="Your computer shares photos over Wi-Fi to your phones, which you can mirror to the TV. Nothing goes to the cloud.">
      <div className="flow-node">
        <div className="no-cloud">
          <CloudOff />
          <span>No upload</span>
        </div>
        <LaptopIcon />
        <b>Your computer</b>
        <small>photos stay here</small>
      </div>
      <div className="flow-link">
        <Wifi />
        <span className="dots" />
        <small>same Wi-Fi</small>
      </div>
      <div className="flow-node">
        <div className="phones">
          <PhoneIcon tilt={-8} />
          <PhoneIcon />
          <PhoneIcon tilt={8} />
        </div>
        <b>Phones</b>
        <small>everyone swipes</small>
      </div>
      <div className="flow-link">
        <span className="mirror">⇢</span>
        <span className="dots" />
        <small>mirror</small>
      </div>
      <div className="flow-node">
        <TvIcon />
        <b>TV</b>
        <small>family votes</small>
      </div>
    </div>
  )
}

// A tiny photo card that acts out the gesture.
export function GestureCard({ kind }) {
  return (
    <div className={`g-stage g-${kind}`} aria-hidden="true">
      <div className="g-card back" />
      <div className="g-card front">
        <i className="g-sun" />
        <i className="g-hill" />
      </div>
      {kind === 'zoom' && (
        <>
          <i className="finger f1" />
          <i className="finger f2" />
        </>
      )}
    </div>
  )
}

export function Badge({ icon, label }) {
  return (
    <div className="badge">
      <span>{icon}</span>
      {label}
    </div>
  )
}
