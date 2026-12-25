import type { Project } from '@/types/portfolio'
import wacca from '@/assets/projects/wacca.webp'
import waccaSmall from '@/assets/projects/wacca-640.webp'
import medaliMas from '@/assets/projects/medali-mas.webp'
import medaliMasSmall from '@/assets/projects/medali-mas-640.webp'
import runway from '@/assets/projects/runway.webp'
import runwaySmall from '@/assets/projects/runway-640.webp'
import experiencehub from '@/assets/projects/experiencehub.webp'
import experiencehubSmall from '@/assets/projects/experiencehub-640.webp'
import mtsn from '@/assets/projects/mtsn-14-jombang.webp'
import mtsnSmall from '@/assets/projects/mtsn-14-jombang-640.webp'
import pprtq from '@/assets/projects/pprtq-bagorwetan.webp'
import pprtqSmall from '@/assets/projects/pprtq-bagorwetan-640.webp'
import asySyaikhoni from '@/assets/projects/asy-syaikhoni.webp'
import asySyaikhoniSmall from '@/assets/projects/asy-syaikhoni-640.webp'
import plasma from '@/assets/projects/plasma-token-usage.webp'
import plasmaSmall from '@/assets/projects/plasma-token-usage-640.webp'
import tambangan from '@/assets/projects/tambangan.webp'
import tambanganSmall from '@/assets/projects/tambangan-640.webp'
import absensi from '@/assets/projects/absensi-rfid.webp'
import absensiSmall from '@/assets/projects/absensi-rfid-640.webp'
import sikat from '@/assets/projects/sikat-asrama.webp'
import sikatSmall from '@/assets/projects/sikat-asrama-640.webp'

interface ProjectShot {
  src: string
  srcset?: string
}

/** 1280x800, with a 640x400 twin. */
const shot = (large: string, small: string): ProjectShot => ({
  src: large,
  srcset: `${small} 640w, ${large} 1280w`,
})

/**
 * Screenshots kept in the repo, by repository or live URL (titles get edited),
 * or by the slug of the story for a project with neither.
 */
const SHOTS: Record<string, ProjectShot | undefined> = {
  'https://play.google.com/store/apps/details?id=com.ikavia.wacca': shot(wacca, waccaSmall),
  'https://www.tenun-medalimas.store/': shot(medaliMas, medaliMasSmall),
  'https://github.com/abuamar142/herdr-runway': shot(runway, runwaySmall),
  'https://experiencehub.id/': shot(experiencehub, experiencehubSmall),
  'https://mtsn14jombang.sch.id/': shot(mtsn, mtsnSmall),
  'https://pprtq-bagorwetan.experiencehub.id/': shot(pprtq, pprtqSmall),
  'https://asyaikhoni.abuamar.online': shot(asySyaikhoni, asySyaikhoniSmall),
  'https://github.com/abuamar142/plasma-tokenusage': shot(plasma, plasmaSmall),
  'https://github.com/abuamar142/tambangan': shot(tambangan, tambanganSmall),
  'proyek-absensi-rfid-sso-madrasah': shot(absensi, absensiSmall),
  'proyek-sikat-asrama': shot(sikat, sikatSmall),
}

/** An image set in the project data wins over the one in the repo. */
export function projectShot(project: Project): ProjectShot | undefined {
  if (project.imageUrl) return { src: project.imageUrl }
  return SHOTS[project.githubUrl || project.liveUrl || project.storySlug || '']
}

/** The first `max` projects that have a picture, and everything else. */
export function splitFeatured(projects: Project[], max: number) {
  const featured = projects.filter(projectShot).slice(0, max)
  return { featured, rest: projects.filter((project) => !featured.includes(project)) }
}
