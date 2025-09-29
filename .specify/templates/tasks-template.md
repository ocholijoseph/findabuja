# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks (e.g., Business, School)
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests, AI accuracy tests
   → Core: models, services, CLI commands
   → AI/Scraping: Extraction, dedup, scheduler
   → Integration: DB, middleware, logging, offline sync
   → Mobile: Platform-specific UI, builds
   → Polish: unit tests, performance, docs, compliance audit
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
   → AI features have verification tasks?
   → Mobile platforms covered?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root
- **Web app**: `backend/src/`, `frontend/src/`
- **Mobile**: `api/src/`, `ios/src/` or `android/src/`
- **AI Directory**: `backend/src/`, `apps/web/src/`, `apps/mobile/src/`
- Paths shown below assume single project - adjust based on plan.md structure

## Phase 3.1: Setup
- [ ] T001 Create project structure per implementation plan
- [ ] T002 Initialize [language] project with [framework] dependencies (e.g., Next.js, React Native)
- [ ] T003 [P] Configure linting and formatting tools
- [ ] T004 [P] Setup AI libs (Puppeteer, transformers)
- [ ] T005 [P] Configure DB (Prisma migrate)

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T006 [P] Contract test POST /api/search in tests/contract/test_search_post.py
- [ ] T007 [P] Contract test GET /api/listings/{id} in tests/contract/test_listings_get.py
- [ ] T008 [P] Integration test data scraping in tests/integration/test_scraping.py
- [ ] T009 [P] Integration test AI extraction in tests/integration/test_ai_extract.py
- [ ] T010 [P] Integration test user registration in tests/integration/test_registration.py
- [ ] T011 [P] Integration test auth flow in tests/integration/test_auth.py
- [ ] T012 [P] Mobile e2e test search screen in apps/mobile/e2e/test_search.e2e.js

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T013 [P] Business entity model in backend/src/models/business.ts
- [ ] T014 [P] School entity model in backend/src/models/school.ts
- [ ] T015 [P] SearchService in backend/src/services/search_service.ts
- [ ] T016 [P] Recommendation engine in backend/src/services/recommendation_service.ts
- [ ] T017 [P] CLI --scrape-sources in backend/src/cli/scrape_commands.ts
- [ ] T018 POST /api/search endpoint in backend/src/api/search.ts
- [ ] T019 GET /api/listings/{id} endpoint in backend/src/api/listings.ts
- [ ] T020 Input validation with Zod
- [ ] T021 Error handling and logging

## Phase 3.4: AI/Scraping Implementation
- [ ] T022 [P] Web scraper script in backend/src/scrapers/abuja_scraper.ts
- [ ] T023 [P] NLP extraction for entities in backend/src/ai/extract_entities.ts
- [ ] T024 Deduplication logic in backend/src/ai/deduplicate.ts
- [ ] T025 Scheduler for continuous updates in backend/src/scheduler/update_job.ts
- [ ] T026 Offline caching setup in apps/web/src/lib/offline.ts and apps/mobile/src/utils/offline.ts

## Phase 3.5: Integration
- [ ] T027 Connect services to DB with Prisma
- [ ] T028 Auth middleware for API
- [ ] T029 Request/response logging
- [ ] T030 CORS and security headers
- [ ] T031 Map integration (react-native-maps/Leaflet)
- [ ] T032 Multi-language i18n setup

## Phase 3.6: Mobile-Specific
- [ ] T033 [P] Mobile search screen in apps/mobile/src/screens/SearchScreen.tsx
- [ ] T034 [P] Mobile listing detail view in apps/mobile/src/screens/ListingDetail.tsx
- [ ] T035 Offline sync for mobile using AsyncStorage
- [ ] T036 EAS build config for Android/iOS

## Phase 3.7: Polish
- [ ] T037 [P] Unit tests for AI extraction in tests/unit/test_ai.ts
- [ ] T038 Performance tests (<200ms search)
- [ ] T039 [P] Update docs/api.md
- [ ] T040 Remove duplication across platforms
- [ ] T041 Run manual-testing.md
- [ ] T042 Compliance audit for NDPA and scraping ethics

## Dependencies
- Tests (T006-T012) before implementation (T013-T021)
- Models (T013-T014) block services (T015-T016)
- AI impl (T022-T025) after core models
- Mobile (T033-T036) after web integration
- Polish (T037-T042) after all implementation

## Parallel Example
```
# Launch T006-T012 together:
Task: "Contract test POST /api/search in tests/contract/test_search_post.py"
Task: "Contract test GET /api/listings/{id} in tests/contract/test_listings_get.py"
Task: "Integration test scraping in tests/integration/test_scraping.py"
Task: "Integration test AI extract in tests/integration/test_ai_extract.py"
Task: "Integration test registration in tests/integration/test_registration.py"
Task: "Integration test auth in tests/integration/test_auth.py"
Task: "Mobile e2e search in apps/mobile/e2e/test_search.e2e.js"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Avoid: vague tasks, same file conflicts
- For AI: Include accuracy verification in tests
- For Mobile: Test on emulators/devices

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - Each contract file → contract test task [P]
   - Each endpoint → implementation task

2. **From Data Model**:
   - Each entity → model creation task [P] (e.g., Business, Embassy)
   - Relationships → service layer tasks

3. **From User Stories**:
   - Each story → integration test [P]
   - Quickstart scenarios → validation tasks
   - AI stories → extraction/dedup tests

4. **AI-Specific**:
   - Scraping endpoints → crawler setup tasks
   - NLP requirements → model integration tasks
   - Scheduler → cron job tasks

5. **Compliance**:
   - Data handling → consent/verification tasks
   - Scraping → robots.txt respect tasks

6. **Ordering**:
   - Setup → Tests → Models → Services → AI → Integration → Mobile → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [ ] All contracts have corresponding tests
- [ ] All entities have model tasks
- [ ] All tests come before implementation
- [ ] Parallel tasks truly independent
- [ ] Each task specifies exact file path
- [ ] No task modifies same file as another [P] task
- [ ] AI features have dedicated tests and impl
- [ ] Mobile platforms have UI and build tasks
- [ ] Compliance tasks included for data/AI

---
*Based on Constitution v2.0.0 - See `/memory/constitution.md`*