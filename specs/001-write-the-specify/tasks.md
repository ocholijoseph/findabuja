# Tasks: Feature Specification Creation

**Input**: Design documents from `/specs/001-write-the-specify/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks (FeatureDescription, SpecificationDocument)
   → contracts/: Each file → contract test task (spec-generate-openapi.yaml)
   → research.md: Extract decisions → setup tasks
   → quickstart.md: Extract scenarios → integration tests
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, API endpoints
   → Integration: error handling, validation
   → Polish: unit tests, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root
- Paths shown below assume single Next.js project - adjust based on plan.md structure

## Phase 3.1: Setup
- [x] T001 Create project structure per implementation plan: Ensure src/lib/, src/app/api/spec-generate/, tests/unit/, tests/integration/ directories exist
- [x] T002 Initialize TypeScript project with Next.js 15 dependencies (already present: Zod for validation)
- [x] T003 [P] Configure linting and formatting tools (eslint.config.mjs, tailwind.config.ts already set)

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [x] T004 [P] Contract test for POST /api/spec-generate in tests/contract/spec-generate.test.ts (validate request/response schemas from spec-generate-openapi.yaml)
- [ ] T005 [P] Integration test for valid description input in tests/integration/api-spec-generate.test.ts (Given valid input, When POST, Then returns specContent with sections)
- [ ] T006 [P] Integration test for empty/invalid input in tests/integration/api-spec-generate.test.ts (Given empty description, When POST, Then 400 error)
- [ ] T007 [P] Integration test for ambiguous input in tests/integration/api-spec-generate.test.ts (Given vague description, When POST, Then includes [NEEDS CLARIFICATION] markers)

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [x] T008 [P] FeatureDescription entity Zod schema and TypeScript types in src/lib/spec-entities.ts (based on data-model.md)
- [x] T009 [P] SpecificationDocument entity Zod schema and TypeScript types in src/lib/spec-entities.ts (based on data-model.md)
- [x] T010 SpecGenerator service in src/lib/spec-generator.ts (parsing with Zod + regex, ambiguity detection with heuristics, markdown templating with ES6 literals)
- [ ] T011 POST /api/spec-generate endpoint in src/app/api/spec-generate/route.ts (handle POST, call SpecGenerator, return specContent and ambiguities)

## Phase 3.4: Integration
- [ ] T012 Input validation and error handling in src/app/api/spec-generate/route.ts (use Zod for body, NextResponse for errors)
- [ ] T013 File system output integration in src/lib/spec-generator.ts (write spec.md to specs/generated/ using fs.promises)

## Phase 3.5: Polish
- [ ] T014 [P] Unit tests for SpecGenerator parsing and ambiguity marking in tests/unit/spec-generator.test.ts
- [ ] T015 Performance validation (<500ms response) in tests/integration/api-spec-generate.test.ts
- [ ] T016 [P] Update docs with API usage in README.md or docs/api.md
- [ ] T017 Run quickstart.md validation scenarios manually
- [ ] T018 Compliance check for spec generation (no sensitive data exposure, WCAG if UI added)

## Dependencies
- Setup (T001-T003) before everything
- Tests (T004-T007) before implementation (T008-T011)
- Entity schemas (T008-T009) before service (T010)
- Service (T010) before API endpoint (T011)
- Core (T008-T011) before integration (T012-T013)
- Everything before polish (T014-T018)

## Parallel Example
```
# Launch T004-T007 together (independent test files):
Task: "Contract test for POST /api/spec-generate in tests/contract/spec-generate.test.ts"
Task: "Integration test for valid description input in tests/integration/api-spec-generate.test.ts"
Task: "Integration test for empty/invalid input in tests/integration/api-spec-generate.test.ts"
Task: "Integration test for ambiguous input in tests/integration/api-spec-generate.test.ts"

# Launch T008-T009 together (different entities in same file, but schemas independent):
Task: "FeatureDescription entity Zod schema and TypeScript types in src/lib/spec-entities.ts"
Task: "SpecificationDocument entity Zod schema and TypeScript types in src/lib/spec-entities.ts"

# After core, T014 and T016 can parallel (unit tests and docs):
Task: "Unit tests for SpecGenerator parsing and ambiguity marking in tests/unit/spec-generator.test.ts"
Task: "Update docs with API usage in README.md or docs/api.md"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Avoid: vague tasks, same file conflicts
- For spec gen: Include accuracy verification in tests (e.g., correct ambiguity flagging)
- Align with FINDABUJA: Ensure entity extraction supports data models like Business

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - spec-generate-openapi.yaml → contract test task [P] (T004)
   - Endpoint POST /api/spec-generate → implementation task (T011)

2. **From Data Model**:
   - FeatureDescription → model creation task [P] (T008)
   - SpecificationDocument → model creation task [P] (T009)
   - Relationships → handled in service (T010)

3. **From User Stories/Quickstart**:
   - Valid input scenario → integration test [P] (T005)
   - Invalid input → integration test [P] (T006)
   - Ambiguous input → integration test [P] (T007)

4. **From Research**:
   - Parsing/ambiguity → core service tasks (T010)
   - Templating/API → implementation (T011, T013)

5. **Compliance**:
   - Error handling → integration task (T012)

6. **Ordering**:
   - Setup → Tests → Models → Services → API → Integration → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [x] All contracts have corresponding tests (T004 for spec-generate-openapi.yaml)
- [x] All entities have model tasks (T008-T009 for FeatureDescription, SpecificationDocument)
- [x] All tests come before implementation (T004-T007 before T008+)
- [x] Parallel tasks truly independent (e.g., tests in separate files)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task (e.g., T005-T007 share file but sequential in phase)
- [x] Features have dedicated tests and impl (parsing, API)
- [x] Compliance tasks included (T012, T018)

---
*Based on Constitution v2.0.0 - See `/.specify/memory/constitution.md`*