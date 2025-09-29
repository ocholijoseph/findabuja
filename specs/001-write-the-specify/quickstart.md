# Quickstart: Feature Specification Creation

## Overview
This quickstart validates the core functionality of generating a spec.md from a natural language description via the /api/spec-generate endpoint. Follow these steps to test acceptance scenarios.

## Prerequisites
- Next.js dev server running: `npm run dev`
- Vitest for running tests: `npm test`
- Postman or curl for API testing
- Existing project structure with src/lib/spec-generator.ts and src/app/api/spec-generate/route.ts (placeholders for now)

## Step 1: Run Contract Tests (Failing Until Implementation)
Execute contract tests to validate request/response schemas against OpenAPI spec. These should fail initially.

```bash
npm test -- tests/contract/spec-generate.test.ts
```

Expected: Tests fail with "No implementation" or schema mismatch errors.

## Step 2: API Endpoint Testing
Test the POST /api/spec-generate endpoint with sample inputs.

### Basic Success Case
**Request** (curl):
```bash
curl -X POST http://localhost:3000/api/spec-generate \
  -H "Content-Type: application/json" \
  -d '{"description": "As a developer, I want to generate a spec for user login."}'
```

**Expected Response** (200):
```json
{
  "specContent": "# Feature Specification: User Login\n\n## User Scenarios...\n[full markdown with sections]",
  "specPath": "specs/generated/user-login/spec.md",
  "ambiguities": ["Define auth method (e.g., email/password or OAuth?)"]
}
```

**Validation**:
- specContent includes mandatory sections: User Scenarios & Testing, Requirements.
- ambiguities array has at least one entry if vague.
- No tech details in content (e.g., no "use NextAuth").

### Edge Case: Empty Description
**Request**:
```bash
curl -X POST http://localhost:3000/api/spec-generate \
  -H "Content-Type: application/json" \
  -d '{"description": ""}'
```

**Expected Response** (400):
```json
{"error": "No feature description provided"}
```

### Edge Case: Ambiguous Description
**Request**:
```bash
curl -X POST http://localhost:3000/api/spec-generate \
  -H "Content-Type: application/json" \
  -d '{"description": "Make the app fast and user-friendly."}'
```

**Expected Response** (200):
- specContent with [NEEDS CLARIFICATION: What performance metrics for 'fast'? What aspects of 'user-friendly'?]
- ambiguities: ["Performance targets?", "UX specifics?"]

## Step 3: Integration Test Scenarios
From acceptance scenarios in spec.md:

1. **Valid Description Input**:
   - Given: Valid description provided.
   - When: POST to endpoint.
   - Then: Returns specContent with filled sections; saves to file if configured.

2. **Invalid/Empty Input**:
   - Given: Empty description.
   - When: POST to endpoint.
   - Then: Returns 400 error; no file created.

3. **Ambiguous Input**:
   - Given: Description with vagueness (e.g., no quantifiable reqs).
   - When: POST to endpoint.
   - Then: specContent includes [NEEDS CLARIFICATION] markers; ambiguities array non-empty.

## Step 4: Manual Validation
- Inspect generated specContent: Confirm testable requirements (e.g., FR-001: "System MUST parse..."), no implementation details.
- Run review checklist manually: All [x] for content quality; flag remaining [ ].
- For FINDABUJA context: Test with project description snippet; verify Key Entities extracted (e.g., Business with fields: name, location).

## Troubleshooting
- If 500 error: Check server logs for parsing issues.
- If no ambiguities marked: Verify heuristic scanner in spec-generator.ts.
- Coverage: Run `npm test -- --coverage`; aim for >80% on new code.

This quickstart confirms the feature meets acceptance criteria once implemented.