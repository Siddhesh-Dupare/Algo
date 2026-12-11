"use client";

import { useRef } from "react";
import gsap from "gsap";

import type { SVGProps } from "react";

interface SunProps extends SVGProps<SVGSVGElement> {
  isDark?: boolean;
}

const Sun = ({ isDark = false, onClick, ...props }: SunProps) => {
  const raysRef = useRef<SVGGElement>(null);
  const circleRef = useRef<SVGCircleElement>(null);

  function handleClick(e: React.MouseEvent<SVGSVGElement>) {

    // isDark = theme BEFORE this click, so animate toward the opposite state
    if (!isDark) {
      // going to dark -> white fill
      gsap.to(circleRef.current, {
        duration: 0.8,
        fill: "#fff",
      });
    } else {
      // going to light -> black fill
      gsap.to(circleRef.current, {
        duration: 0.8,
        fill: "#000",
      });
    }

    gsap.to(raysRef.current, {
      rotation: "+=45",
      svgOrigin: "512 512",
      duration: 0.8,
      ease: "power2.inOut",
    });

    onClick?.(e);
  }

  return (
    <svg
      {...props}
      viewBox="0 0 1024 1024"
      fill="none"
      className="cursor-pointer w-10 h-10 text-foreground"
      onClick={handleClick}
    >
      <defs>
        <line
          id="ray"
          x1="512"
          y1="260"
          x2="512"
          y2="160"
          stroke="currentColor"
          strokeWidth="48"
          strokeLinecap="round"
        />
      </defs>

      <circle
        ref={circleRef}
        cx="512"
        cy="512"
        r="180"
        stroke="currentColor"
        strokeWidth="48"
      />

      <g ref={raysRef}>
        <use href="#ray" />
        <use href="#ray" transform="rotate(45 512 512)" />
        <use href="#ray" transform="rotate(90 512 512)" />
        <use href="#ray" transform="rotate(135 512 512)" />
        <use href="#ray" transform="rotate(180 512 512)" />
        <use href="#ray" transform="rotate(225 512 512)" />
        <use href="#ray" transform="rotate(270 512 512)" />
        <use href="#ray" transform="rotate(315 512 512)" />
      </g>
    </svg>
  );
};

export default Sun;
