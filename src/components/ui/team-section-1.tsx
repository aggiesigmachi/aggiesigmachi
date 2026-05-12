"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TeamMember {
  name?:      string;
  position:   string;
  location?:  string;
  instagram?: string;
  image?:     string;
}

export interface TeamSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  eyebrow?:     string;
  title:        string;
  description?: string;
  members:      TeamMember[];
}

// ─── Instagram SVG (not in lucide-react v1) ───────────────────────────────────

function InstagramIcon() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

// ─── Avatar placeholder — dark variant ───────────────────────────────────────

function AvatarPlaceholder() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-crimson-container/50">
      <svg
        className="w-14 h-14 text-cream/30"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
      </svg>
    </div>
  );
}

// ─── Member card — glassmorphism on crimson ───────────────────────────────────

export function TeamMemberCard({
  member,
  className,
}: {
  member: TeamMember;
  className?: string;
}) {
  return (
    <div
      className={cn(
        // overflow-hidden required for the semicircle arc to clip correctly
        "group relative flex flex-col items-center overflow-hidden",
        "backdrop-blur-md bg-[#570000]/40 border border-[#e2bfb9]/20 border-t-[2px] border-t-gold-light rounded-[4px]",
        "p-4 pb-6 cursor-default",
        // Pop-out: scale + lift shadow on hover
        "transition-all duration-300 ease-out",
        "hover:scale-[1.06] hover:border-[#e2bfb9]/50 [@media(hover:none)]:hover:scale-100",
        className
      )}
      style={{
        boxShadow: "0 4px 24px rgba(0,0,0,0.20)",
        // Deeper dramatic shadow on hover via CSS custom property trick isn't
        // possible in Tailwind, so we use a data-attribute approach below
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.boxShadow =
          "0 20px 60px rgba(0,0,0,0.50), 0 8px 24px rgba(201,168,76,0.15)";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.boxShadow =
          "0 4px 24px rgba(0,0,0,0.20)";
      }}
    >
      {/* Semicircle arc — rises from bottom on hover, frames the Instagram row */}
      <div
        className={cn(
          "absolute bottom-0 left-1/2 -translate-x-1/2",
          // Wide ellipse so it reads as a natural arc across the card bottom
          "w-[160%] h-24 rounded-t-[50%]",
          "origin-bottom scale-y-0 group-hover:scale-y-100",
          "transition-transform duration-500 ease-out"
        )}
        style={{
          background:
            "radial-gradient(ellipse at 50% 100%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.10) 50%, transparent 75%)",
        }}
        aria-hidden="true"
      />

      {/* Portrait */}
      <div className="relative z-10 w-20 h-20 sm:w-28 sm:h-28 rounded-full overflow-hidden border-[2px] border-[#e2bfb9]/25 mb-3 transition-all duration-300 group-hover:border-gold-light group-hover:scale-[1.04]">
        {member.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={member.image}
            alt={member.name ?? member.position}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <AvatarPlaceholder />
        )}
      </div>

      {/* Name */}
      <h3 className="relative z-10 font-serif text-cream font-bold text-lg leading-snug tracking-[-0.01em] text-center mb-1">
        {member.name ?? "—"}
      </h3>

      {/* Position */}
      <p className="relative z-10 font-inter text-[10px] font-semibold tracking-[0.1em] sm:tracking-[0.15em] uppercase text-gold-light text-center mb-1 leading-snug">
        {member.position}
      </p>

      {/* Location — only rendered when provided */}
      {member.location && (
        <p className="relative z-10 font-inter text-[12px] text-cream/55 text-center">
          {member.location}
        </p>
      )}

      {/* Instagram — only rendered when provided */}
      {member.instagram && (
        <div className="relative z-10 mt-3 flex items-center gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 delay-100">
          <a
            href={`https://instagram.com/${member.instagram}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-gold-light hover:text-gold-container transition-colors duration-200 cursor-pointer"
            aria-label={`Instagram: @${member.instagram}`}
          >
            <InstagramIcon />
            <span className="font-inter text-[12px] font-semibold">
              @{member.instagram}
            </span>
          </a>
        </div>
      )}
    </div>
  );
}

// ─── TeamSection ──────────────────────────────────────────────────────────────

export const TeamSection = React.forwardRef<HTMLDivElement, TeamSectionProps>(
  ({ eyebrow, title, description, members, className, ...props }, ref) => {
    const [vp, ...chairs] = members;

    return (
      <section
        ref={ref}
        className={cn("bg-crimson w-full", className)}
        {...props}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10 pt-12 md:pt-16 pb-12 md:pb-16">

          {/* Section header */}
          <div className="text-center mb-8 md:mb-10">
            {eyebrow && (
              <p className="font-inter text-[11px] font-semibold tracking-[0.15em] uppercase text-gold-light mb-3">
                {eyebrow}
              </p>
            )}
            <h2
              className="font-serif text-cream font-bold leading-[0.94] tracking-[-0.02em]"
              style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)" }}
            >
              {title}
            </h2>
            {description && (
              <p className="font-inter text-gold-light text-base leading-[1.6] mt-3 font-semibold tracking-[0.08em]">
                {description}
              </p>
            )}
          </div>

          {/* All 7 profiles — 4-column grid (row 1: VP + 3 chairs, row 2: 3 chairs) */}
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
            {members.map((member, i) => (
              <TeamMemberCard key={i} member={member} />
            ))}
          </div>
        </div>
      </section>
    );
  }
);

TeamSection.displayName = "TeamSection";
