'use client';

import { useRef, forwardRef } from "react";
import { cn } from "cn";

import Header from "@/components/pages/header/Header";

import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";

const Circle = forwardRef<
  HTMLDivElement,
  { className?: string; children?: React.ReactNode }
>(({ className, children }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "z-10 flex size-12 items-center justify-center rounded-full border-2 bg-white p-3 shadow-[0_0_20px_-12px_rgba(0,0,0,0.8)]",
        className
      )}
    >
      {children}
    </div>
  )
})

Circle.displayName = "Circle"

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const div1 = useRef<HTMLDivElement>(null);
  const div2 = useRef<HTMLDivElement>(null);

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

        <div className="container px-4 mx-auto">
          <Card className="max-w-4xl mx-auto">
            <CardHeader className="mb-6">
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-5 w-1/2 mt-3" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-96 w-full rounded-xl" />
            </CardContent>
            <CardFooter className="flex items-center justify-between mt-6 pt-4 border-t">
              <div className="flex gap-3">
                <Skeleton className="h-6 w-24 rounded" />
                <Skeleton className="h-6 w-24 rounded" />
                <Skeleton className="h-6 w-24 rounded" />
              </div>
              <Skeleton className="h-10 w-32 rounded-lg" />
            </CardFooter>
          </Card>
        </div>
      </section>

      <section>
        <div ref={containerRef}>
          <div className="flex">
            <Circle ref={div1}>
            </Circle>
            <Circle ref={div2}></Circle>
          </div>
        </div>
      </section>
    </div>
  );
}
