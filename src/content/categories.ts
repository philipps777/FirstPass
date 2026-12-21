import type { CategoryId } from './types.ts';

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'html-css', label: 'HTML и CSS' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'react', label: 'React' },
  { id: 'sql-mysql', label: 'SQL и MySQL' },
  { id: 'typescript-api', label: 'TypeScript и API' },
  { id: 'crm-architecture', label: 'CRM-архитектура' },
  { id: 'docker', label: 'Docker' },
  { id: 'aws', label: 'AWS' },
];

export const categoryLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
