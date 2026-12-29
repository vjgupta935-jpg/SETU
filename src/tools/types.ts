import type { ComponentType } from 'react';

export type ToolCategory = 'Data' | 'Security' | 'DevOps' | 'APIs';

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolStep {
  title: string;
  description: string;
}

export interface ToolMetadata {
  slug: string;
  name: string;
  shortName: string;
  category: ToolCategory;
  tagline: string;
  /** 40–60 word plain-text answer-first summary for AEO/GEO right under <h1> */
  answerFirstSummary: string;
  /** SEO <title> (<60 chars) */
  seoTitle: string;
  /** SEO <meta name="description"> (<155 chars) */
  seoDescription: string;
  keywords: string[];
  howItWorks: [ToolStep, ToolStep, ToolStep];
  faqs: [ToolFaq, ToolFaq, ToolFaq, ToolFaq, ToolFaq];
  relatedSlugs: string[];
  applicationSubCategory: string;
}

export interface ToolDefinition extends ToolMetadata {
  component: ComponentType;
}
