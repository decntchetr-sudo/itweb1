export type ChapterAccent = 'red' | 'cyan' | 'emerald';

export interface StoryChapter {
  id: number;
  slug: string;
  navLabel: string;
  title: string;
  badge: string;
  headline: string;
  description: string;
  accent: ChapterAccent;
  accentHex: string;
  start: number;
  end: number;
  center: number;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 1,
    slug: 'chaos-without-it',
    navLabel: '01. Problem',
    title: 'The Chaos Without IT',
    badge: 'THE PROBLEM',
    headline: 'Running a Small Business Without IT Support is Risky.',
    description:
      'Slow systems, zero cloud backups, security gaps, and daily tech headaches—yet hiring a full-time IT team is out of budget.',
    accent: 'red',
    accentHex: '#EF4444',
    start: 0.0,
    end: 0.2,
    center: 0.08,
  },
  {
    id: 2,
    slug: 'agency-overhead-trap',
    navLabel: '02. Agency Trap',
    title: 'The Agency Overhead Trap',
    badge: 'TRADITIONAL IT AGENCIES',
    headline: 'Why Pay for Their Office Rent & Management Layers?',
    description:
      'Traditional IT companies charge you for their expensive offices, receptionists, sales teams, and middlemen—inflating your bill to ~3,000 SAR/month.',
    accent: 'red',
    accentHex: '#EF4444',
    start: 0.2,
    end: 0.4,
    center: 0.3,
  },
  {
    id: 3,
    slug: 'virtual-it-world',
    navLabel: '03. Virtual Core',
    title: 'Enter the Virtual IT World',
    badge: 'THE VIRTUAL IT ADVANTAGE',
    headline: 'One Dedicated Senior IT Expert. Zero Overhead.',
    description:
      'No physical office expenses. No layers of staff. Just direct, enterprise-grade remote IT management, cloud security, and instant support.',
    accent: 'cyan',
    accentHex: '#00F0FF',
    start: 0.4,
    end: 0.6,
    center: 0.5,
  },
  {
    id: 4,
    slug: 'cost-revolution',
    navLabel: '04. 90% Savings',
    title: 'The 90% Cost Revolution',
    badge: '90% SAVINGS',
    headline: 'Enterprise IT at 10% of the Cost.',
    description:
      'Get complete IT peace of mind for just 300 SAR/month instead of 3,000 SAR. Keep 90% of your budget to grow your business.',
    accent: 'emerald',
    accentHex: '#10B981',
    start: 0.6,
    end: 0.8,
    center: 0.7,
  },
  {
    id: 5,
    slug: 'command-center',
    navLabel: '05. Command Hub',
    title: 'Step Into Your Virtual IT Command Center',
    badge: 'ALL-IN-ONE COVERAGE',
    headline: 'Put Your Business IT on Autopilot.',
    description:
      'Your entire small business infrastructure—monitored, backed up, and defended around the clock from one unified Virtual IT Command Center.',
    accent: 'cyan',
    accentHex: '#00F0FF',
    start: 0.8,
    end: 1.0,
    center: 0.92,
  },
];

export const COVERAGE_SERVICES = [
  { id: 'monitoring', label: '24/7 Remote Monitoring' },
  { id: 'backups', label: 'Cloud & Data Backups' },
  { id: 'security', label: 'Cybersecurity & Firewall' },
  { id: 'support', label: 'On-Demand Tech Support' },
] as const;
