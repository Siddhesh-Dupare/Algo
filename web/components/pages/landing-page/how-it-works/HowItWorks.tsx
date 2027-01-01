
interface ProcessSteps {
  number: string;
  title: string;
  description: string;
}

export default function HowItWorks() {
  const process: ProcessSteps[] = [
    {
      number: "01",
      title: "Choose a code file",
      description:
        "Start with a source file in a python language and open it in the playground."
    },
    {
      number: "02",
      title: "Generate a trace",
      description:
        "LearnByTrace turns the code into an ordered view of its important execution steps."
    },
    {
      number: "03",
      title: "Follow each change",
      description:
        "Explore the values, decisions, and result that make the program work."
    }
  ];

  return (
    <section
      id="how-it-works"
      className="bg-secondary/25 px-5 py-16 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            From source code to a clearer picture
          </h2>
          <p className="mt-4 leading-7 text-foreground/70">
            Focus on what your program is doing, without losing your place in the logic.
          </p>
        </div>

        <div className="my-10 grid gap-4 md:grid-cols-3">
          {process.map((step) => (
            <article
              key={step.number}
              className="rounded-xl border border-foreground/10 bg-background/50 p-6">
              <span className="font-mono text-sm text-primary">
                {step.number}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 leading-7 text-foreground/65">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
