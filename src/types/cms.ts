export type FeatureIconKey = 'award' | 'users' | 'trophy' | 'heart' | 'leaf' | 'book' | 'star' | 'shield';

export interface SiteConfig {
  siteName: string;
  tagline: string;
  logoUrl: string;
  address: string;
  shortAddress: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  mapLabel: string;
  mapUrl: string;
  mapEmbedUrl: string;
  socialLinks: {
    facebook: string;
    instagram: string;
    youtube: string;
    tiktok: string;
  };
  copyrightText: string;
}

export interface HeroContent {
  welcomeBadge: string;
  title: string;
  subtitle: string;
  primaryCtaTitle: string;
  primaryCtaSubtitle: string;
  secondaryCtaTitle: string;
  secondaryCtaSubtitle: string;
  videoUrl: string;
  heroImageUrl: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  icon: FeatureIconKey;
  color: 'amber' | 'green' | 'teal' | 'gold' | 'lime';
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
  icon: FeatureIconKey;
}

export interface AboutContent {
  badge: string;
  title: string;
  description: string;
  fullStory: string;
  vision: string;
  mission: string[];
  imageUrl: string;
  videoUrl: string;
  ctaText: string;
  stats: StatItem[];
}

export interface FacilityItem {
  id: string;
  title: string;
  category: string;
  description: string;
  icon: 'building' | 'book' | 'wind' | 'sparkles' | 'trees' | 'shield';
}

export interface PpdbConfig {
  badge: string;
  title: string;
  academicYear: string;
  highlights: string[];
  buttonText: string;
  isOpen: boolean;
}

export interface ProgramItem {
  id: string;
  title: string;
  level: string;
  schedule: string;
  description: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  category: string;
  date: string;
  author: string;
  summary: string;
  content: string;
  imageUrl: string;
  status: 'published' | 'draft';
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string;
  iconKey: 'book' | 'music' | 'palette' | 'compass' | 'users' | 'award';
}

export interface PpdbRegistration {
  id: string;
  childName: string;
  birthDate: string;
  gender: 'Laki-laki' | 'Perempuan';
  parentName: string;
  whatsapp: string;
  programChoice: string;
  address: string;
  notes: string;
  status: 'Menunggu' | 'Diterima' | 'Cadangan';
  submittedAt: string;
}

export interface FullCmsData {
  siteConfig: SiteConfig;
  hero: HeroContent;
  features: FeatureItem[];
  about: AboutContent;
  ppdb: PpdbConfig;
  programs: ProgramItem[];
  facilities: FacilityItem[];
  articles: ArticleItem[];
  gallery: GalleryItem[];
  registrations: PpdbRegistration[];
}

export interface AuthStatusResponse {
  hasAdmin: boolean;
  envOverrideActive: boolean;
  authenticated: boolean;
  username?: string;
}
