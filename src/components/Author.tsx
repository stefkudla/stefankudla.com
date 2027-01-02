import Profiles from './Profiles'

const Author: React.FC = () => (
  <section className="mt-16 max-w-[46rem] space-y-4 border-t border-line pt-8">
    <h2 className="heading">About Stefan Kudla</h2>
    <p className="copy">
      Lead Full Stack Developer at Euronet Worldwide, based in Las Vegas. I
      build digital payments systems by day and write about agentic engineering
      here. When I&apos;m not creating, you can usually find me brushing my
      teeth with coffee or looking for the best view atop a mountain.
    </p>
    <Profiles />
  </section>
)

export default Author
