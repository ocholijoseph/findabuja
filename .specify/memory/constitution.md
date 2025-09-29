<!--
Sync Impact Report:
- Version change: 1.0.0 → 2.0.0
- List of modified principles: I. Type Safety First (adapted for data schemas), II. Component Modularity (for React/React Native), III. Accessibility and Responsiveness (mobile-first emphasis), IV. Performance Optimization (added offline), V. Testing Discipline (added mobile e2e)
- Added sections: VI. Data Privacy and Compliance, VII. AI-Powered Data Management, VIII. Multi-Platform Development
- Removed sections: None
- Templates requiring updates:
  - .specify/templates/plan-template.md: ✅ updated (added mobile/AI structure options, research for scraping/NLP)
  - .specify/templates/spec-template.md: ✅ updated (added Data Compliance and AI Requirements sections)
  - .specify/templates/tasks-template.md: ✅ updated (added phases for mobile builds, AI integration tasks)
  - .specify/templates/commands/: No change (generic)
  - README.md: ✅ updated (rewritten for FINDABUJA project overview, tech stack, quickstart)
- Follow-up TODOs: None
-->

# FINDABUJA Project Constitution

## Core Principles

### I. Type Safety First
All code MUST be written in TypeScript with strict type checking enabled. Data schemas for entities (businesses, schools, etc.) MUST use Zod for runtime validation. No JavaScript files allowed except for build scripts.

### II. Component Modularity
Every UI element MUST be a reusable, self-contained component following shadcn/ui patterns for web and NativeBase for mobile. Components MUST be documented with props interfaces and exported from appropriate directories (src/components for web, components/ for mobile). No inline styles or duplicated logic across platforms.

### III. Accessibility and Responsiveness
All components MUST meet WCAG 2.1 AA standards using Radix UI (web) or accessible native components (mobile). Designs MUST be mobile-first with Tailwind responsive utilities (web) and adaptive layouts (mobile). Multi-language support (English, Hausa, Igbo, Yoruba, French) is mandatory with i18n libraries. Keyboard navigation, voice input, and screen reader support required.

### IV. Performance Optimization
App MUST achieve Core Web Vitals scores above 90 (web) and 60 FPS (mobile). Images MUST use optimized components (Next.js Image web, react-native-fast-image mobile). Bundles MUST be tree-shaken; no unused dependencies. Lazy loading for non-critical components. Offline mode MUST cache listings using IndexedDB (web) or AsyncStorage (mobile) for accessibility without internet.

### V. Testing Discipline
TDD MUST be followed: Write failing tests before implementation. Unit tests for hooks/utilities; integration tests for components/API routes; e2e tests for mobile flows using Detox/Appium. Coverage MUST exceed 80% for new code. Use Vitest/Jest for web, Jest for mobile.

### VI. Data Privacy and Compliance
All data handling MUST comply with the Nigerian Data Protection Act (NDPA) and international scraping laws (e.g., respect robots.txt, rate limiting). User suggestions/updates MUST require consent and verification. No storage of sensitive personal data without encryption. Ethical scraping: only public sources, no login bypassing. Audits for compliance in every release.

### VII. AI-Powered Data Management
AI MUST be used for web scraping (Puppeteer/Cheerio), data extraction (NLP with compromise.js or Hugging Face transformers), cleaning, deduplication, and categorization. Continuous updates via scheduler (cron jobs). Models MUST predict missing details (e.g., geo-coords from addresses) with human review fallback. Verification workflows to ensure accuracy >95%.

### VIII. Multi-Platform Development
Development MUST support mobile-first (React Native for Android/iOS) with shared business logic and responsive web (Next.js). Use monorepo structure (apps/web, apps/mobile). Map integration (react-native-maps/Leaflet) for directions. Cross-platform testing mandatory. Offline functionality synchronized on reconnect.

## Technology Stack Constraints

Core technologies MUST be adhered to:
- Framework: Next.js 15 (web), React Native 0.75 (mobile) with Expo
- Language: TypeScript 5
- Styling: Tailwind CSS 4 (web), NativeWind (mobile)
- UI: shadcn/ui on Radix UI (web), NativeBase (mobile)
- Forms: React Hook Form + Zod
- State: Zustand (shared)
- Data: TanStack Query + Axios
- DB: Prisma ORM with PostgreSQL (primary) or MongoDB (flexible schemas)
- AI/Scraping: Puppeteer/Cheerio, NLP (compromise.js or @xenova/transformers)
- Maps: react-native-maps (mobile), Leaflet (web)
- Auth: NextAuth.js (web), Expo Auth (mobile)
- Offline: react-query-offline (web), Redux Persist/AsyncStorage (mobile)
No deviations without documented justification and migration plan.

## Development Workflow

- Code changes MUST follow Red-Green-Refactor cycle.
- PRs MUST include tests, docs updates, changelog entry, and compliance check.
- Reviews require 2 approvals; CI/CD (GitHub Actions) MUST pass (lint, test, build web/mobile) before merge.
- Mobile builds: Use EAS for Android/iOS previews.
- Deployments: Web to Vercel/Netlify, Mobile to app stores; require staging validation and compliance audit.
- Weekly code audits for adherence to principles, including AI ethics review.

## Governance

This constitution supersedes all other practices. Amendments require:
- Proposal via issue with impact analysis.
- 2/3 maintainer approval via PR.
- Automated migration for breaking changes.
- Version bump and changelog update.

All PRs and reviews MUST verify compliance, including data privacy and AI usage. Use README.md for runtime development guidance.

**Version**: 2.0.0 | **Ratified**: 2025-09-28 | **Last Amended**: 2025-09-28