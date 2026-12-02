import { useEffect, useState } from 'react'
import { LaceFlap, Seal } from './Ornaments.jsx'
import { couple, event, photos } from '../data/wedding.js'

// Opening screen: burgundy lace envelope. Tap -> seal lifts, flap opens,
// a "Save the Date" card and a B&W photo slide out, then the invitation shows.
export default function Envelope({ onOpen, onDone }) {
  const [stage, setStage] = useState('closed') // closed -> opening -> out -> leaving

  useEffect(() => {
    if (stage === 'opening') {
      const t = setTimeout(() => setStage('out'), 1500)
      return () => clearTimeout(t)
    }
    if (stage === 'out') {
      const t = setTimeout(() => setStage('leaving'), 2600)
      return () => clearTimeout(t)
    }
    if (stage === 'leaving') {
      const t = setTimeout(onDone, 1100)
      return () => clearTimeout(t)
    }
  }, [stage, onDone])

  const open = () => {
    if (stage !== 'closed') return
    onOpen?.()
    setStage('opening')
  }

  return (
    <div
      className={`envelope-screen is-${stage}`}
      onClick={open}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && open()}
      role="button"
      tabIndex={0}
      aria-label="Tap to open the invitation"
    >
      <div className="env-stage">
        <div className="env-back" />
        <div className="env-liner" />

        <div className="env-card">
          <p className="ec-kicker">The Nikah of</p>
          <p className="ec-save">Save the Date</p>
          <p className="ec-date">{event.dateShort}</p>
          <p className="ec-names">
            {couple.groomShort} <span>&amp;</span> {couple.brideShort}
          </p>
          <p className="ec-place">Vengara · Malappuram</p>
        </div>
        <div className="env-photo">
          <img src={photos.coupleBw} alt="" />
        </div>

        <div className="env-pocket" />
        <div className="env-flap">
          <LaceFlap />
        </div>

        <div className="env-text">
          <p className="env-kicker">You&rsquo;ve got mail from:</p>
          <p className="env-name">{couple.groomShort}</p>
          <p className="env-amp">&amp;</p>
          <p className="env-name">{couple.brideShort}</p>
        </div>

        <Seal initials={couple.monogram} className="env-seal" />
        <p className="env-tap">Tap to open</p>
      </div>
    </div>
  )
}
