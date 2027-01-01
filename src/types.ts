export type ProjectStatus = 'deployed' | 'prototype' | 'concept' | 'coming-soon';

export interface Project {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  categories: string[];
  status: ProjectStatus;
  statusNote: string;
  tagline: string;
  description: string;
  liveUrl: string;
  thumb: string;
  screenshots: { src: string; caption: string }[];
  features: string[];
  overview: string;
  problem: string;
  solution: string;
  workflows: string[];
  contribution: string;
  stack: string;
  challenges: string;
  accent: string;
  resumeBlurb?: string;
  published: boolean;
}

export interface Content {
  profile: {
    name: string;
    headline: string;
    heroHeadline: string;
    heroDescription: string;
    philosophy: string;
    photo: string;
    email: string;
    linkedin: string;
    github: string;
    resumePdf: string;
    footerTagline: string;
  };
  about: {
    qualification: string;
    branch: string;
    institution: string;
    year: string;
    graduationYear: string;
    paragraphs: string[];
    interests: string[];
    timeline: { label: string; title: string; text: string }[];
  };
  projects: Project[];
  skills: {
    category: string;
    blurb: string;
    items: { name: string; note: string }[];
  }[];
  experience: {
    role: string;
    organization: string;
    description: string;
    dates: string;
    photos: string[];
    published: boolean;
  }[];
  achievements: {
    title: string;
    issuer: string;
    date: string;
    description: string;
    image: string;
    published: boolean;
  }[];
  resume: {
    summary: string;
    educationNote: string;
  };
  sections: { key: string; label: string; visible: boolean }[];
}
