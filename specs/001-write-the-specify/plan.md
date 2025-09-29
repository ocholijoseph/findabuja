
# Implementation Plan: Feature Specification Creation

**Branch**: `001-write-the-specify` | **Date**: 2025-09-28 | **Spec**: specs/001-write-the-specify/spec.md
**Input**: Feature specification from `specs/001-write-the-specify/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from file system structure or context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Fill the Constitution Check section based on the content of the constitution document.
4. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
5. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, `GEMINI.md` for Gemini CLI, `QWEN.md` for Qwen Code or `AGENTS.md` for opencode).
7. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
Generate a feature specification document (spec.md) from a natural language user description, parsing key elements, marking ambiguities with [NEEDS CLARIFICATION], ensuring testable requirements, and following the spec template structure. Technical approach: Implement as a TypeScript service in Next.js API route, using Zod for input validation and markdown templating for output, integrated into the FINDABUJA app for feature planning.

## Technical Context
**Language/Version**: TypeScript 5
**Primary Dependencies**: Next.js 15, Zod, React Hook Form, Tailwind CSS, shadcn/ui
**Storage**: N/A (file system for spec output; Prisma for any persistent feature tracking if extended)
**Testing**: Vitest (unit/integration for spec generation logic)
**Target Platform**: Web (server-side API route in Next.js, accessible via POST request)
**Project Type**: web
**Performance Goals**: Response time <500ms for spec generation; Core Web Vitals >90 for any UI integration
**Constraints**: WCAG 2.1 AA accessibility if UI added; strict type safety with Zod; no external deps beyond stack
**Scale/Scope**: Small (single service ~200 LOC); supports generating specs for large features like FINDABUJA data aggregation (10k+ entities)

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Type Safety First**: PASS - Zod schemas in data-model.md ensure runtime validation; TS types for all entities.
- **II. Component Modularity**: PASS - API route and lib function modular; contracts define reusable interfaces.
- **III. Accessibility and Responsiveness**: N/A (API-only; UI if extended would use shadcn).
- **IV. Performance Optimization**: PASS - In-memory ops; no heavy deps in research decisions.
- **V. Testing Discipline**: PASS - Quickstart outlines TDD; contracts ready for failing tests.
- **Technology Stack Constraints**: PASS - Sticks to Next.js API, Zod, Vitest; no deviations.
- **Development Workflow**: PASS - Artifacts support PR with tests/docs.

Post-Design Re-evaluation: No new violations; design aligns fully.

## Project Structure

### Documentation (this feature)
```
specs/[###-feature]/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
src/
├── lib/
│   └── spec-generator.ts  # Core logic: parse description, generate markdown
├── app/
│   └── api/
│       └── spec-generate/
│           └── route.ts  # API endpoint: POST /api/spec-generate {description}
└── hooks/  # If UI integration needed
    └── use-spec-generation.ts

tests/
├── unit/
│   └── spec-generator.test.ts  # Test parsing, ambiguity marking
└── integration/
    └── api-spec-generate.test.ts  # E2E API test
```

**Structure Decision**: Single Next.js project (web app with integrated API). Add spec generation as a lib module and API route under src/app/api; tests in existing tests/ dir. Aligns with current repo structure (src/app for pages/API, src/lib for utils).

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - For each NEEDS CLARIFICATION → research task
   - For each dependency → best practices task
   - For each integration → patterns task

2. **Generate and dispatch research agents**:
   ```
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all NEEDS CLARIFICATION resolved

[Generated: specs/001-write-the-specify/research.md]

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - Entity name, fields, relationships
   - Validation rules from requirements
   - State transitions if applicable

2. **Generate API contracts** from functional requirements:
   - For each user action → endpoint
   - Use standard REST/GraphQL patterns
   - Output OpenAPI/GraphQL schema to `/contracts/`

3. **Generate contract tests** from contracts:
   - One test file per endpoint
   - Assert request/response schemas
   - Tests must fail (no implementation yet)

4. **Extract test scenarios** from user stories:
   - Each story → integration test scenario
   - Quickstart test = story validation steps

5. **Update agent file incrementally** (O(1) operation):
   - Run `.specify/scripts/powershell/update-agent-context.ps1 -AgentType kilocode`
     **IMPORTANT**: Execute it exactly as specified above. Do not add or remove any arguments.
   - If exists: Add only NEW tech from current plan
   - Preserve manual additions between markers
   - Update recent changes (keep last 3)
   - Keep under 150 lines for token efficiency
   - Output to repository root

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, agent-specific file

[Generated: specs/001-write-the-specify/data-model.md, specs/001-write-the-specify/contracts/spec-generate-openapi.yaml, specs/001-write-the-specify/quickstart.md; Agent context updated via script; Failing tests to be created in Phase 2 tasks.]

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Load `.specify/templates/tasks-template.md` as base
- Generate tasks from Phase 1 design docs (contracts, data model, quickstart)
- For spec-generate contract: Create failing Vitest test for API schema validation [P]
- For FeatureDescription/SpecificationDocument entities: Tasks for Zod schemas and type defs [P]
- For user stories (e.g., valid input → spec gen): Integration test tasks with Given/When/Then
- Implementation tasks: Parse logic, template filling, ambiguity scanner, API route impl to pass tests
- Additional: Update .specify/scripts for spec gen integration if CLI needed

**Ordering Strategy**:
- TDD order: Write failing tests first (contract, unit for parser, integration for API)
- Dependency order: Types/Zod → Parser service → API route → Quickstart validation
- Mark [P] for parallel: Schema tests, entity types (independent)

**Estimated Output**: 15-20 numbered tasks (smaller scope for meta-feature): e.g., 1. Create Zod input schema [P], 2. Write failing parser test, ..., 18. Run quickstart validation.

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |


## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved (via /clarify; feature-specific ambiguities addressed in research)
- [ ] Complexity deviations documented

---
*Based on Constitution v1.0.0 - See `/memory/constitution.md`*
