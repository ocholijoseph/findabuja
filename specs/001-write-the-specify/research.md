# Phase 0: Research Findings for Feature Specification Creation

## Research Tasks Completed
- Best practices for parsing natural language feature descriptions in TypeScript.
- Markdown generation and templating in Node.js/Next.js environments.
- Detecting and marking ambiguities in requirements (e.g., vague terms like "fast", "user-friendly").
- Integration patterns for spec generation as a Next.js API route.
- Alignment with FINDABUJA project context (AI-powered directory app features).

## Consolidated Findings

### 1. Parsing User Descriptions
**Decision**: Use Zod schema for structured input validation combined with simple regex/pattern matching to extract actors, actions, data, constraints. For complex NLP, fallback to keyword extraction and manual heuristics rather than full LLM to keep lightweight.

**Rationale**: Ensures type safety (Zod) and quick parsing for common patterns (e.g., "As a [actor], I want [action]"). Aligns with constitution's type safety principle. For FINDABUJA specs, this handles descriptions like "AI web scraping for businesses" by identifying entities (businesses, locations) and actions (scan, extract).

**Alternatives Considered**:
- Full NLP library like compromise.js: Rejected due to added bundle size (~50KB) and overkill for spec gen; simple regex sufficient for 80% cases.
- Integrate external LLM (e.g., Grok API): Possible extension, but adds latency/cost; defer for v2.

### 2. Markdown Templating and Generation
**Decision**: Use ES6 template literals with placeholders for dynamic sections (e.g., `${userStories}`), combined with a fixed spec-template.md as base. Output directly to file system via fs.promises in API route.

**Rationale**: Simple, no deps needed, maintains modularity. Supports inserting [NEEDS CLARIFICATION] markers during generation. For multi-language support in FINDABUJA (e.g., Hausa), extend with i18n placeholders.

**Alternatives Considered**:
- Markdown-it or unified/mdast: More powerful for AST manipulation, but unnecessary for basic templating; adds complexity.
- Handlebars.js: Templating engine, but introduces dep; template literals are native and performant.

### 3. Ambiguity Detection and Clarification
**Decision**: Implement heuristic scanner: Flag vague adjectives (e.g., "fast", "easy") via regex, check for missing details (e.g., no quantifiable metrics in performance reqs), auto-insert [NEEDS CLARIFICATION: question] based on common underspecified areas (user types, scale, errors).

**Rationale**: Makes specs testable per guidelines; reduces rework. For FINDABUJA, flags like "continuously scan" → [NEEDS CLARIFICATION: Scan frequency?]. Aligns with TDD by ensuring requirements are measurable.

**Alternatives Considered**:
- AI-based detection (e.g., prompt LLM for vagueness score): Accurate but slow/expensive; heuristics faster for initial impl.
- No detection, manual review: Violates automation goal; heuristics enable proactive marking.

### 4. API Integration in Next.js
**Decision**: POST /api/spec-generate route: Body {description: string}, response {specPath: string, ambiguities: array}. Use async/await for fs write; error handling with NextResponse.

**Rationale**: Fits existing src/app/api structure; server-side for security (no client MD gen). Supports quickstart testing via curl/Postman.

**Alternatives Considered**:
- CLI command via package.json script: Useful for local dev, but API better for app integration (e.g., UI button to generate spec).
- WebSocket for real-time gen: Overkill; HTTP sufficient.

### 5. Alignment with FINDABUJA Project
**Decision**: Design spec gen to handle data-heavy features (e.g., entities like Business, Embassy with fields: name, location, contacts). Include optional sections like Key Entities based on description keywords (e.g., "data", "store").

**Rationale**: This meta-feature enables planning for core FINDABUJA impl (scraping, search, UX). Ensures specs cover non-functional reqs like compliance, offline mode.

**Alternatives Considered**:
- Generic spec gen only: Insufficient; tailor prompts to detect app-specific categories (businesses, schools).

All NEEDS CLARIFICATION from spec.md resolved: Vagueness threshold = >2 ambiguities → prompt user; testability = includes Given/When/Then; dependencies = template files in .specify/.