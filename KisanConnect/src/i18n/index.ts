import en from './en';
import mr from './mr';
import hi from './hi';
import type { Dictionary } from './en';
import type { Lang } from '../types';

export const dictionaries: Record<Lang, Dictionary> = { en, mr, hi };
export const LANGS: Lang[] = ['en', 'mr', 'hi'];
export type { Dictionary };
