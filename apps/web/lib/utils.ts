import { createCn } from 'cn/config';

// The custom type tokens from app/globals.css (and DESIGN.md §3). Registered as font sizes so
// that `cn` merges them against `text-sm`/`text-base` instead of treating them as text colors
// (which silently dropped e.g. `text-primary-foreground` when a Button got `text-label-lg`).
const typeScale = [
  'display-lg',
  'display-lg-mobile',
  'headline-lg',
  'headline-lg-mobile',
  'headline-md',
  'title-lg',
  'title-md',
  'body-lg',
  'body-md',
  'body-sm',
  'label-lg',
  'label-md',
  'label-sm',
];

export const cn = createCn({
  extend: { classGroups: { 'font-size': [{ text: typeScale }] } },
});
