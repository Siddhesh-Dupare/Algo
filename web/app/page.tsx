import Header from "@/components/pages/header/Header";

export default function Home() {
  return (
    <div>
      <Header />

      <section className="py-20">
        <div className="container px-4 mx-auto">
          <div className="max-w-2xl mx-auto mb-16 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold mb-4">
              Explore <span className="text-primary">Algorithms Visually</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              50+ interactive visualizations. Adjust input. Step through.
              Understand.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20"></section>
    </div>
  );
}
