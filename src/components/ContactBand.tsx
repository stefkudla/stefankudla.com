import Link from 'next/link'
import { LogoMark } from './Logo'

const ContactBand: React.FC = () => (
  <section className="band">
    <LogoMark oneColor className="band-mark" />
    <div className="sheet">
      <h2 className="title">Have something to build?</h2>
      <Link href="/contact" className="button mt-9">
        Contact me
      </Link>
    </div>
  </section>
)

export default ContactBand
