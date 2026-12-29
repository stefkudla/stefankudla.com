import Link from 'next/link'
import { PROJECTS } from '@/lib/profile'
import ProjectDrawing from './ProjectDrawing'

/** `detailed` adds what each project is built with, for /projects. */
const ProjectList: React.FC<{ detailed?: boolean }> = ({ detailed }) => {
  const Heading = detailed ? 'h2' : 'h3'
  return (
    <ul className="projects">
      {PROJECTS.map(project => (
        <li key={project.slug} className="project">
          <div className="project-art">
            <ProjectDrawing slug={project.slug} />
          </div>
          <div className="space-y-3 px-[var(--gutter)] py-8">
            <Heading className="heading">
              <a href={project.url} className="text-link">
                {project.title}
              </a>
            </Heading>
            <p className="copy">{project.summary}</p>
            {detailed && (
              <>
                {project.details.length > 0 && (
                  <ul className="copy list-disc pl-5">
                    {project.details.map(detail => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                )}
                <p className="copy">Built with {project.tech.join(', ')}.</p>
                {project.post && (
                  <p>
                    <Link href={project.post} className="text-link">
                      Read how I built it
                    </Link>
                  </p>
                )}
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

export default ProjectList
