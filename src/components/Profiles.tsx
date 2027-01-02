import { PERSON, PROFILES } from '@/lib/profile'

const Profiles: React.FC = () => (
  <ul className="flex flex-wrap gap-x-7 gap-y-1">
    {[{ name: 'Email', url: `mailto:${PERSON.email}` }, ...PROFILES].map(
      ({ name, url }) => (
        <li key={name}>
          <a
            href={url}
            className="text-link inline-flex min-h-[2.75rem] items-center"
            {...(url.startsWith('http') && { rel: 'me noopener' })}
          >
            {name}
          </a>
        </li>
      )
    )}
  </ul>
)

export default Profiles
