import type { Metadata } from 'next'
import RecruitmentHero from '@/components/RecruitmentHero'
import WhyRush from '@/components/WhyRush'
import RushTeam from '@/components/RushTeam'
import RushSchedule from '@/components/RushSchedule'
import PNMForm from '@/components/PNMForm'
import Footer from '@/components/Footer'
import { createClient, createServiceClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Rush Sigma Chi — Texas A&M',
  description:
    'Join the Eta Upsilon Chapter of Sigma Chi at Texas A&M. Fall 2026 Rush — Brotherhood, scholarship, and leadership.',
}

export default async function RecruitmentPage() {
  const supabase      = await createClient()
  const serviceClient = createServiceClient()
  const [{ data: blocks }, { data: rushTeam }] = await Promise.all([
    serviceClient.from('content_blocks').select('id, value'),
    supabase.from('rush_team').select('*').order('sort_order', { ascending: true }),
  ])

  const contentBlocks: Record<string, string> = {}
  for (const b of blocks ?? []) {
    contentBlocks[b.id] = typeof b.value === 'string' ? b.value : String(b.value)
  }

  return (
    <main className="bg-cream min-h-screen">
      <RecruitmentHero
        imageSrc={contentBlocks['img_recruitment_hero']}
        brothers={contentBlocks['chapter_stat_brothers']}
        eyebrow={contentBlocks['recruitment_hero_eyebrow'] || undefined}
        headline={contentBlocks['recruitment_hero_headline'] || undefined}
        subtext={contentBlocks['recruitment_hero_subtext'] || undefined}
        ctaPrimary={contentBlocks['recruitment_hero_cta_primary'] || undefined}
        ctaSecondary={contentBlocks['recruitment_hero_cta_secondary'] || undefined}
        scrollLabel={contentBlocks['recruitment_hero_scroll'] || undefined}
      />
      <WhyRush contentBlocks={contentBlocks} />
      <RushTeam data={rushTeam ?? undefined} title={contentBlocks['rush_team_heading'] || undefined} />
      <RushSchedule />
      <PNMForm contentBlocks={contentBlocks} />
      <Footer />
    </main>
  )
}
