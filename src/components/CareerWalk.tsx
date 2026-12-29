import Image from 'next/image'
import { jobDates } from '@/lib/career'
import { WORK_HISTORY } from '@/lib/profile'
import { LogoMark } from './Logo'
import Stage from './Stage'
import Still from './Still'

/**
 * The work history as a walk down a street, first job to latest. Each job is a
 * panel of words and a model of the kind of work it was.
 */
const CareerWalk: React.FC = () => {
  const jobs = WORK_HISTORY.toReversed()
  return (
    <section className="career" aria-labelledby="career-title">
      <Stage jobs={jobs.map(job => job.work)}>
        <div className="panel" data-panel>
          <Still name="career-0" first />
          <div className="sheet">
            <div className="panel-words">
              <h2 id="career-title" className="title">
                Work history
              </h2>
              <p className="lead">
                From my first job in software to the studio I run now. Each
                model is the kind of work I did there.
              </p>
            </div>
          </div>
        </div>
        {jobs.map((job, index) => (
          <div key={job.company} className="panel" data-panel>
            <Still name={`career-${index + 1}`} />
            <div className="sheet">
              <div className="panel-words">
                <h3 className="title !text-[clamp(1.75rem,3.4vw,3.25rem)]">
                  {job.logo ? (
                    <Image
                      src={job.logo}
                      alt=""
                      width={48}
                      height={48}
                      unoptimized={job.logo.endsWith('.svg')}
                      className="mb-5 h-12 w-12 object-cover"
                    />
                  ) : (
                    <LogoMark className="mb-5 h-10 w-12 text-fore-primary" />
                  )}
                  {job.company}
                </h3>
                <p className="heading mt-3">{job.role}</p>
                <p className="mt-1 text-fore-subtle">{jobDates(job)}</p>
                <div className="mt-5 space-y-3">
                  {job.story.map(paragraph => (
                    <p key={paragraph} className="copy">
                      {paragraph}
                    </p>
                  ))}
                  {job.link && (
                    <p>
                      <a href={job.link.url} className="text-link">
                        {job.link.label}
                      </a>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </Stage>
    </section>
  )
}

export default CareerWalk
