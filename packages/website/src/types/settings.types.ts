/**
 * Settings types and interfaces
 */

export type Theme = 'light' | 'dark' | 'system';
export type Language = 'en' | 'zh';

export interface Settings {
  apiKey: string | null;
  baseUrl: string | null;
  model: string;
  theme: Theme;
  language: Language;
}

export const defaultSettings: Settings = {
  apiKey: null,
  baseUrl: null,
  model: 'gpt-4o-mini',
  theme: 'system',
  language: 'en',
};

export const STORAGE_KEY = 'open-prompt-settings';
