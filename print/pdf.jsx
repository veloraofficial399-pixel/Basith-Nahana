// One-page PDF: main details only + a link to the digital invitation.
import { createRoot } from 'react-dom/client'
import { LaceFlap, Seal } from '../src/components/Ornaments.jsx'
import { SITE_URL, couple, event, families, text, venue } from '../src/data/wedding.js'
import './pdf.css'

const GEOM = { ax: -8, ay: 30, cx: 100, cy: 104 }

function Page() {
  return (
    <div className="page">
      <header className="top">
        <div className="lace">
          <LaceFlap geom={GEOM} viewH={130} scale={0.62} />
        </div>
        <p className="bis">{text.bismillahAr}</p>
        <p className="kick">The Wedding Reception of</p>
        <Seal initials={couple.monogram} className="pdf-seal" />
      </header>

      <main className="body">
        <h1 className="name">{couple.groom}</h1>
        <p className="rel">
          S/o {families.groom.parents}
          <br />
          {families.groom.grand}
          <br />
          <span>{families.groom.address}</span>
        </p>
        <p className="amp">&amp;</p>
        <h1 className="name">{couple.bride}</h1>
        <p className="rel">
          D/o {families.bride.parents}
          <br />
          {families.bride.grand}
          <br />
          <span>{families.bride.address}</span>
        </p>

        <div className="date">
          <span className="side">{event.dayLong}</span>
          <span className="big">16</span>
          <span className="side">January 2027</span>
        </div>
        <p className="time">{event.time}</p>

        <p className="venue-name">{venue.name}</p>
        <p className="venue-line">{venue.line}</p>


        <a className="cta" href={SITE_URL}>
          Click here to view the digital invitation&nbsp;&rsaquo;
        </a>
        <a className="url" href={SITE_URL}>{SITE_URL.replace('https://', '')}</a>
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<Page />)
