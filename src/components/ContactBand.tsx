import Link from 'next/link'
import { LogoIcon } from './Logo'

const ContactBand: React.FC = () => (
  <section className="band">
    <LogoIcon className="band-mark" />
    <div className="sheet">
      <h2 className="title">Have something to build?</h2>
      <Link href="/contact" className="button mt-9">
        Contact me
      </Link>
    </div>
  </section>
)

export default ContactBand
