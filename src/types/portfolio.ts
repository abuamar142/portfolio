interface PersonalInfo {
  fullname: string
  nickname: string
  title: string
  email: string
  phone: string
  location: string
  github?: string
  linkedin?: string
  instagram?: string
  whatsApp?: string
  website?: string
  bio_en?: string
  bio_id?: string
  about_en?: string
  about_id?: string
  /** English version of any field above and in the types below. */
  en?: Partial<PersonalInfo>
}

export interface Experience {
  company: string
  position: string
  duration: string
  description: string[]
  technologies?: string[]
  en?: Partial<Experience>
}

export interface Project {
  title: string
  description: string
  technologies: string[]
  githubUrl?: string
  liveUrl?: string
  imageUrl?: string
  /** The blog post that tells how it was made; empty without one. */
  storySlug?: string
  en?: Partial<Project>
}

export interface Skill {
  name: string
  category: 'mobile' | 'web' | 'backend' | 'tools'
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert'
}

export interface Education {
  institution: string
  degree: string
  field: string
  duration: string
  gpa?: string
  en?: Partial<Education>
}

export interface Achievement {
  id: string
  title: string
  organizer: string
  date: string
  type: 'certificate' | 'certification' | 'webinar' | 'seminar' | 'contribution'
  file_key?: string | null
  file_name?: string | null
  file_size?: number | null
  certificate_number?: string
  participant_as?: string
  description?: string
  valid_until?: string
  order_index: number
  created_at: string
  en?: Partial<Pick<Achievement, 'title' | 'organizer' | 'participant_as' | 'description'>>
}

export interface Portfolio {
  personalInfo: PersonalInfo
  about: string
  experiences: Experience[]
  projects: Project[]
  skills: Skill[]
  education: Education[]
  achievements: Achievement[]
}

