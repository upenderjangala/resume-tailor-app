export interface ExperienceEntry {
  company: string;
  role: string;
  dates: string;
  bullets: string[];
}

export interface ProjectEntry {
  name: string;
  bullets: string[];
}

export interface TailoredResume {
  contactInfo: string;

  originalAtsScore: number;
  updatedAtsScore: number;
  originalMatchPercentage: number;
  updatedMatchPercentage: number;
  originalMatchingKeywords: string[];
  originalMissingKeywords: string[];
  updatedMatchingKeywords: string[];
  updatedMissingKeywords: string[];

  summary: string;
  skills: string[];
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  education: string[];
  certifications: string[];

  truthfulLimitations: string[];
  suggestions: string[];
}

export interface TailorRequestBody {
  resumeText: string;
  jobDescription: string;
  candidateName?: string;
}

export interface ParseResumeResponse {
  text: string;
  fileName: string;
}

export interface ApiErrorResponse {
  error: string;
}
