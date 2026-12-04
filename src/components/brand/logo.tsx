import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  theme?: "light" | "dark" | "auto";
  size?: "sm" | "md" | "lg" | "xl";
  href?: string;
}

export function BrandMark({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-label="Linkly Brand Mark"
    >
      {/* Background container with rounded curve */}
      <rect width="40" height="40" rx="10" fill="#141713" />
      
      {/* Outer loop: Interlocking bold chain link */}
      <path
        d="M13 20C13 16.134 16.134 13 20 13H23C24.6569 13 26 14.3431 26 16C26 17.6569 24.6569 19 23 19H20C19.4477 19 19 19.4477 19 20C19 20.5523 19.4477 21 20 21H23C26.866 21 30 24.134 30 28C30 31.866 26.866 35 23 35H17C13.134 35 10 31.866 10 28C10 24.134 13.134 21 17 21"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Modern vibrant Lime connection link (The Linkly spark) */}
      <circle cx="27" cy="13" r="3.5" fill="#C8F169" />
      <path
        d="M16 13L25 13"
        stroke="#C8F169"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LinklyLogo({
  className,
  iconOnly = false,
  size = "md",
  theme = "auto",
  href,
}: LogoProps) {
  const sizeMap = {
    sm: { icon: 24, text: "text-lg", dot: "w-1.5 h-1.5" },
    md: { icon: 32, text: "text-xl", dot: "w-2 h-2" },
    lg: { icon: 40, text: "text-2xl", dot: "w-2.5 h-2.5" },
    xl: { icon: 48, text: "text-3xl", dot: "w-3 h-3" },
  };

  const current = sizeMap[size];

  const content = (
    <div className={cn("inline-flex items-center gap-2.5 select-none group", className)}>
      <BrandMark size={current.icon} />
      {!iconOnly && (
        <span
          className={cn(
            "font-display font-extrabold tracking-tight transition-colors flex items-center",
            current.text,
            theme === "dark" ? "text-white" : "text-ink group-hover:text-ink/80"
          )}
        >
          linkly
          <span className="inline-block rounded-full bg-lime-brand ml-0.5 animate-pulse w-1.5 h-1.5" />
        </span>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-brand rounded-lg"
      >
        {content}
      </Link>
    );
  }

  return content;
}
