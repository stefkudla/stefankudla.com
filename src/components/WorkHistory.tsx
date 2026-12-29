import Image from 'next/image'
import { WORK_HISTORY } from '@/lib/profile'
import { LogoMark } from './Logo'

const WorkHistory: React.FC = () => (
  <ol className="rows max-lg:border-t max-lg:border-line">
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
          <p className="font-semibold text-fore-secondary">{job.role}</p>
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

export default WorkHistory
