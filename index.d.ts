export type Test = 'ielts' | 'celpip' | 'pte' | 'tef' | 'tcf';
export type Ability = 'listening' | 'reading' | 'writing' | 'speaking';
export type Language = ({ test: Test } & Partial<Record<Ability, number>>) | { test: Test; clb: Record<Ability, number> };
export type WageLevel = '1.3' | '1.5' | '2.0';
export interface Profile {
  age: number;
  education: 'none' | 'secondary' | 'one' | 'two' | 'bachelor' | 'multiple' | 'master' | 'phd';
  english?: Language | null;
  french?: Language | null;
  canadianWork?: number;
  foreignWork?: '1-2' | '3+';
  highWageExperience?: WageLevel | null;
  jobOffer?: WageLevel | null;
  canadianStudy?: '1-2' | '3+' | 'no';
  tradeCertificate?: boolean;
  sibling?: boolean;
  nomination?: boolean;
  partnered?: boolean;
  partnerEducation?: Profile['education'];
  partnerLanguage?: Language | null;
  partnerCanadianWork?: number;
}
export interface Result {
  total: number;
  parts: { age: number; education: number; language: number; work: number; partner: number; skills: number; additional: number };
  workFrom: 'offer' | 'experience';
  first: 'english' | 'french';
  levels: { english: number[]; french: number[] };
}
export function score(profile: Profile): Result;
export function clb(test: Test, ability: Ability, score: number): number;
export function levels(language: Language | null): number[];
export const ABILITIES: Ability[];
export const TESTS: Record<Test, Record<Ability, number[]>>;
