import Image from 'next/image'
import { BIO, WORK_HISTORY } from '@/lib/profile'
import { LogoMark } from './Logo'
import Profiles from './Profiles'

/**
 * The bio and the work history, for both the About drawer and /about. The
 * drawer only exists once it's opened, so /about is where these words are in
 * the server HTML (D-06).
 */
export const Bio: React.FC = () => (
  <div className="space-y-6">
    {BIO.map(paragraph => (
      <p key={paragraph} className="lead !max-w-[42rem]">
        {paragraph}
      </p>
    ))}
    <Profiles />
  </div>
)

export const WorkHistory: React.FC = () => (
  <ol className="rows border-t border-line">
    {WORK_HISTORY.map(job => (
      <li
        key={job.company}
        className="grid gap-x-10 gap-y-4 px-[var(--gutter)] py-9 md:grid-cols-[13rem_minmax(0,1fr)]"
      >
        <p className="text-fore-subtle">{job.dates}</p>
        <div className="space-y-4">
          <h3 className="heading flex items-center gap-3">
            {job.logo ? (
              <Image
                src={job.logo}
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 object-cover"
              />
            ) : (
              <LogoMark className="h-7 w-8 text-fore-primary" />
            )}
            {job.company}
          </h3>
          {job.story.map(paragraph => (
            <p key={paragraph} className="copy">
              {paragraph}
            </p>
          ))}
        </div>
      </li>
    ))}
  </ol>
)
