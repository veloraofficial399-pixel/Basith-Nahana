import { useCallback, useEffect, useRef, useState } from 'react'
import Envelope from './components/Envelope.jsx'
import { Divider } from './components/Ornaments.jsx'
import Credit from './Credit.jsx'
import { couple, event, families, photos, text, venue } from './data/wedding.js'

function useReveal(active) {
  useEffect(() => {
    if (!active) return
    const els = document.querySelectorAll('.rv')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))),
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [active])
}

function Countdown() {
  const target = Date.parse(event.startISO)
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const diff = Math.max(0, target - now)
  if (diff === 0) return <p className="cd-done">Alhamdulillah — today is the day</p>
  const parts = [
    ['Days', Math.floor(diff / 864e5)],
    ['Hours', Math.floor(diff / 36e5) % 24],
    ['Minutes', Math.floor(diff / 6e4) % 60],
    ['Seconds', Math.floor(diff / 1e3) % 60],
  ]
  return (
    <div className="countdown" aria-label="Countdown to the reception">
      {parts.map(([label, v]) => (
        <div key={label} className="cd-cell">
          <span className="cd-num">{String(v).padStart(2, '0')}</span>
          <span className="cd-lbl">{label}</span>
        </div>
      ))}
    </div>
  )
}

const calTitle = `Wedding Reception of ${couple.groom} & ${couple.bride}`
const calDetails = `${event.dayLong}, ${event.dateLong}, ${event.time}. Map: ${venue.mapUrl}`
const calLocation = `${venue.name}, ${venue.line}, ${venue.pin}`
const utc = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const googleCal =
  'https://calendar.google.com/calendar/render?action=TEMPLATE' +
  `&text=${encodeURIComponent(calTitle)}&dates=${utc(event.startISO)}/${utc(event.endISO)}` +
  `&details=${encodeURIComponent(calDetails)}&location=${encodeURIComponent(calLocation)}`

function downloadIcs() {
  const esc = (s) => s.replace(/([,;\\])/g, '\\$1')
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Velora//Invitation//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    'UID:basith-nahana-reception@velora', `DTSTAMP:${utc(new Date().toISOString())}`,
    `DTSTART:${utc(event.startISO)}`, `DTEND:${utc(event.endISO)}`,
    `SUMMARY:${esc(calTitle)}`, `LOCATION:${esc(calLocation)}`, `DESCRIPTION:${esc(calDetails)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'basith-nahana-reception.ics' })
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

function Hero() {
  return (
    <section className="sec hero">
      <img className="flora flora-hero-tr" src="/images/bn/flora-tr.webp" alt="" aria-hidden="true" />
      <img className="flora flora-hero-bl" src="/images/bn/flora-bl.webp" alt="" aria-hidden="true" />
      <div className="frame">
        <p className="arabic bismillah rv">{text.bismillahAr}</p>
        <p className="small-caps muted rv d1">{text.bismillahEn}</p>
        <Divider className="rv d2" />
        <p className="kicker rv d2">The Wedding Reception of</p>
        <h1 className="names rv d3">
          <span>{couple.groomShort}</span>
          <span className="amp">&amp;</span>
          <span>{couple.brideShort}</span>
        </h1>
        <p className="hero-date rv d4">{event.dateShort}</p>
        <p className="small-caps rv d4">{venue.short}</p>
      </div>
      <div className="scroll-cue" aria-hidden="true">
        <span />
      </div>
    </section>
  )
}

function OnceUponATime() {
  return (
    <section className="sec story">
      <div className="story-card rv">
        <p className="kicker">Once upon a time</p>
        <p className="story-names">
          {couple.groomShort}
          <span>&amp;</span>
          {couple.brideShort}
        </p>
        <p className="story-date">16 | 01 | 2027</p>
        <figure className="story-photo">
          <img src={photos.kidsTogether} alt={`Little ${couple.groomShort} and ${couple.brideShort}`} loading="lazy" />
        </figure>
        <p className="story-line">Two little hearts, written for each other long before they met…</p>
      </div>
    </section>
  )
}

function Verse() {
  return (
    <section className="sec verse">
      <Divider className="rv" />
      <p className="arabic verse-ar rv d1">{text.verseAr}</p>
      <p className="verse-en rv d2">&ldquo;{text.verseEn}&rdquo;</p>
      <p className="small-caps muted rv d3">{text.verseRef}</p>
      <Divider className="rv d3" />
    </section>
  )
}

function Invitation() {
  return (
    <section className="sec invite">
      <p className="invite-lead rv">
        With the blessings of Almighty Allah, we joyfully request the honour of your presence at the wedding reception of
      </p>
      <div className="person rv d1">
        <h2 className="person-name">{couple.groom}</h2>
        <p className="person-rel">{families.groom.relation}</p>
        <p className="person-parents">{families.groom.parents}</p>
        <p className="person-grand">{families.groom.grand}</p>
        <p className="person-addr">{families.groom.address}</p>
      </div>
      <p className="with rv d2">with</p>
      <div className="person rv d2">
        <h2 className="person-name">{couple.bride}</h2>
        <p className="person-rel">{families.bride.relation}</p>
        <p className="person-parents">{families.bride.parents}</p>
        <p className="person-grand">{families.bride.grand}</p>
        <p className="person-addr">{families.bride.address}</p>
      </div>
    </section>
  )
}

function DateBlock() {
  return (
    <section className="sec date">
      <p className="kicker light rv">Insha&rsquo;Allah, on</p>
      <div className="date-row rv d1">
        <span className="date-side">{event.dayLong}</span>
        <span className="date-big">16</span>
        <span className="date-side">January 2027</span>
      </div>
      <p className="date-time rv d2">{event.time}</p>
      <div className="rv d3">
        <Countdown />
      </div>
      <div className="btn-row rv d3">
        <a className="btn btn-ivory" href={googleCal} target="_blank" rel="noreferrer">
          Add to Google Calendar
        </a>
        <button type="button" className="btn btn-ghost-ivory" onClick={downloadIcs}>
          Apple / Outlook (.ics)
        </button>
      </div>
    </section>
  )
}

function Venue() {
  return (
    <section className="sec venue">
      <p className="kicker rv">The Venue</p>
      <h2 className="venue-name rv d1">{venue.name}</h2>
      <p className="venue-line rv d1">
        {venue.line}
        <br />
        {venue.pin}
      </p>
      <div className="map-wrap rv d2">
        <iframe title="Map to Zubaida Park Auditorium" src={venue.embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </div>
      <div className="venue-actions rv d3">
        <a className="btn btn-wine" href={venue.mapUrl} target="_blank" rel="noreferrer">
          Open in Google Maps
        </a>
        <figure className="qr">
          <img src={venue.qr} alt="QR code for the venue location" />
          <figcaption>Scan for directions</figcaption>
        </figure>
      </div>
    </section>
  )
}

function Now() {
  return (
    <section className="sec now">
      <p className="kicker rv">…and now, forever</p>
      <div className="now-frame rv d1">
        <img src={photos.couple} alt={`${couple.groomShort} and ${couple.brideShort}`} loading="lazy" />
      </div>
    </section>
  )
}

function Dua() {
  return (
    <section className="sec dua">
      <p className="kicker rv">A Dua for the Couple</p>
      <p className="arabic dua-ar rv d1">{text.duaAr}</p>
      <p className="dua-tr rv d2">{text.duaTr}</p>
      <p className="dua-en rv d2">{text.duaEn}</p>
    </section>
  )
}

function Closing() {
  return (
    <section className="sec closing">
      <img className="flora flora-close-bl" src="/images/bn/flora-bl.webp" alt="" aria-hidden="true" />
      <img className="flora flora-close-br" src="/images/bn/flora-br.webp" alt="" aria-hidden="true" />
      <p className="closing-line rv">Your presence and duas are the greatest gift we could ask for.</p>
      <p className="closing-script rv d1">With love,</p>
      <p className="closing-fam rv d2">The families of {couple.groomShort} &amp; {couple.brideShort}</p>
      <p className="monogram rv d3">
        {couple.monogram[0]}
        <span>&amp;</span>
        {couple.monogram[1]}
      </p>
    </section>
  )
}

function MusicToggle({ playing, onToggle }) {
  return (
    <button type="button" className={`music ${playing ? 'on' : ''}`} onClick={onToggle} aria-label={playing ? 'Pause music' : 'Play music'}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {playing ? (
          <path d="M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm10-2a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" />
        ) : (
          <path d="M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm10-2a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM3 3l18 18" />
        )}
      </svg>
    </button>
  )
}

export default function App() {
  const [opened, setOpened] = useState(false) // envelope removed
  const [revealed, setRevealed] = useState(false) // first page starts showing (cross-fade under the envelope)
  const [playing, setPlaying] = useState(false)
  const audio = useRef(null)
  useReveal(revealed)

  useEffect(() => {
    document.documentElement.classList.toggle('locked', !opened)
  }, [opened])

  const startMusic = useCallback(() => {
    const a = audio.current
    if (!a) return
    a.volume = 0.55
    a.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
  }, [])
  const toggle = () => {
    const a = audio.current
    if (!a) return
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => {})
    else (a.pause(), setPlaying(false))
  }
  const reveal = useCallback(() => {
    window.scrollTo(0, 0)
    setRevealed(true)
  }, [])
  const done = useCallback(() => {
    setOpened(true)
    window.scrollTo(0, 0)
  }, [])

  return (
    <>
      <audio ref={audio} src="/audio/zariya.mp3" loop preload="auto" />
      {!opened && <Envelope onOpen={startMusic} onReveal={reveal} onDone={done} />}
      <main className={`site ${revealed ? 'shown' : ''}`}>
        <Hero />
        <OnceUponATime />
        <Verse />
        <Invitation />
        <DateBlock />
        <Venue />
        <Now />
        <Dua />
        <Closing />
        <footer className="footer">
          <Credit />
        </footer>
      </main>
      {opened && <MusicToggle playing={playing} onToggle={toggle} />}
    </>
  )
}
