/**
 * Types for the Grok Bot community template catalog.
 * Data lives in data/grok-bot-templates.json. This file is not imported by any page.
 */

export type GrokBotTemplateBand =
  | "featured"
  | "listed"
  | "listed with caveats"
  | "not listed";

export type GrokBotTemplateSkillsSource = "listing-only" | "imported-copy";

export interface GrokBotTemplateCreated {
  date: string;
  label: string;
}

export interface GrokBotTemplateScoreBreakdown {
  jobClarity: number;
  skillsQuality: number;
  gettingStarted: number;
  safetyAndApprovals: number;
  honesty: number;
  privacy: number;
  maintenance: number;
  usefulness: number;
}

export interface GrokBotTemplateEntry {
  name: string;
  creator: string;
  description: string;
  skills: string[];
  skillsSource: GrokBotTemplateSkillsSource;
  skillsNote: string;
  created: GrokBotTemplateCreated;
  lastUpdate: string;
  score: number;
  scoreLabel: string;
  scoreBreakdown: GrokBotTemplateScoreBreakdown;
  scoreReason: string;
  band: GrokBotTemplateBand;
  shareLink: string;
  shareLinkStatus: string;
  line: string;
  category: string;
  checkedOn: string;
  importNotes: string;
}

export interface GrokBotTemplateCatalog {
  schemaVersion: 1;
  updatedOn: string;
  scoreLabel: string;
  entries: GrokBotTemplateEntry[];
}
