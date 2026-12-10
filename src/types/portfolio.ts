export type Language = 'en' | 'ar';
export type Theme = 'dark' | 'light';

export type SkillTabId =
  | 'ml-techniques'
  | 'soft'
  | 'tools'
  | 'languages'
  | 'exploring';

export type ProjectTrack =
  | 'All'
  | 'Aviation Engineering'
  | 'Data Analysis & ML'
  | 'AI Systems';

export interface NavLinkItem {
  id: string;
  label: string;
}

export interface EducationItem {
  id: string;
  period: string;
  title: string;
  institution: string;
  officialUrl?: string;
  officialLabel?: string;
  details: string;
  facultyLabel?: string;
  category?: 'ai' | 'data';
  logo: string;
  type: 'degree' | 'certificate';
  certificateImage?: string;
  tags: string[];
}

export interface ToolItem {
  id: string;
  name: string;
  category: string;
}

export interface SpokenLanguage {
  name: string;
  level: string;
}

export interface ExploringItem {
  title: string;
  tag: string;
  description: string;
}

export interface SoftSkillItem {
  id: string;
  index: string;
  cluster: 'analytical' | 'collaboration' | 'growth';
  title: string;
  description: string;
  contextTag: string;
  connectedIds: string[];
}

export interface ExperienceItem {
  id: string;
  title: string;
  organization: string;
  officialUrl?: string;
  officialLabel?: string;
  meta: string;
  logo: string;
  challenge: string;
  action: string[];
  result: string;
  tools: string[];
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  description: string;
  problem: string;
  result: string;
  tools: string[];
}

export interface PricingPlanItem {
  id: 'data-cleaning-eda' | 'advanced-data-analysis' | 'machine-learning';
  code: string;
  title: string;
  pricePrefix?: string;
  price: string;
  pricingLabel?: string;
  featured?: boolean;
  features: string[];
  ctaLabel: string;
  subjectPrefill: string;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  role: string;
  company?: string;
  testimonialText: string;
  photo?: string;
}

export interface MilestoneItem {
  id: string;
  title: string;
  org: string;
  officialUrl?: string;
  officialLabel?: string;
  description: string;
}

export interface ProjectComponentBlock {
  title: string;
  points: string[];
}

export interface ProjectVisualization {
  title: string;
  description: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectExtras {
  aircraftModels?: string;
  dataset?: string;
  workflow?: string;
  componentsHeading?: string | null;
  components?: ProjectComponentBlock[];
  visualizations?: ProjectVisualization[];
  modelComparison?: string | null;
  hyperparameterTuning?: string | null;
  evaluationMetrics?: ProjectMetric[] | null;
  finalResults?: string | null;
  screenshots?: Array<{ src: string; alt: string }> | null;
  githubUrl?: string | null;
  driveUrl?: string | null;
  demoUrl?: string | null;
}

export interface ProjectItem {
  id: string;
  initials: string;
  category: string;
  filterTrack: Exclude<ProjectTrack, 'All'>;
  title: string;
  summary: string;
  outcome?: string;
  challenge: string;
  action: string;
  actionSteps?: string[];
  result?: string;
  coverImage: string;
  coverAlt: string;
  tags: string[];
  showTechIcons?: boolean;
  status?: string;
  extras: ProjectExtras;
}

export interface FreelancePlatform {
  id: string;
  nameEn: string;
  nameAr: string;
  logo: string;
  bgClass: string;
  imgClass: string;
  profileUrl: string;
}
