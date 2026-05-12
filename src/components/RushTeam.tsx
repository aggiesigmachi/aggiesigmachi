import { TeamSection } from "@/components/ui/team-section-1";
import type { TeamMember } from "@/components/ui/team-section-1";

const HARDCODED_MEMBERS: TeamMember[] = [
  {
    name:      "Braden Nott",
    position:  "Vice President of Recruitment",
    location:  "Houston, TX",
    image:     "/images/headshots/braden-nott.png",
    instagram: "braden_n04",
  },
  {
    name:      "Cayden Clayton",
    position:  "Rush Chairman",
    location:  "Houston, TX",
    image:     "/images/headshots/cayden-clayton.png",
    instagram: "cayden_clayton",
  },
  {
    name:      "Drew Dyke",
    position:  "Rush Chairman",
    location:  "Mount Pleasant, TX",
    image:     "/images/headshots/drew-dyke.png",
    instagram: "drew.dyke",
  },
  {
    name:      "Nick Smoley",
    position:  "Rush Chairman",
    location:  "Scottsdale, AZ",
    image:     "/images/headshots/nick-smoley.png",
    instagram: "nick_smoley",
  },
  {
    name:      "Dom Rivera",
    position:  "Rush Chairman",
    location:  "Houston, TX",
    image:     "/images/headshots/dom-rivera.png",
    instagram: "dom_rivera11",
  },
  {
    name:      "Isaiah King",
    position:  "Rush Chairman",
    location:  "Austin, TX",
    image:     "/images/headshots/isaiah-king.png",
    instagram: "zayking41_8",
  },
  {
    name:      "Ben Thomas",
    position:  "Rush Chairman",
    location:  "Dallas, TX",
    image:     "/images/headshots/ben-thomas.png",
    instagram: "ben23thomas",
  },
]

interface DBMember {
  id: string
  name: string
  position: string
  location: string
  instagram: string
  image_url: string | null
  sort_order: number
}

export default function RushTeam({ data, title }: { data?: DBMember[]; title?: string }) {
  const members: TeamMember[] = data && data.length > 0
    ? data.map(m => ({
        name: m.name,
        position: m.position,
        location: m.location,
        image: m.image_url ?? undefined,
        instagram: m.instagram,
      }))
    : HARDCODED_MEMBERS

  return (
    <TeamSection
      title={title || 'Fall 2026 Recruitment Team'}
      members={members}
    />
  )
}
