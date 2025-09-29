# FindAbuja

A Next.js app for finding businesses, embassies, and services in Abuja using AI-powered scraping and search.

## Features

- Web scraping for data aggregation
- Search API for businesses
- Scheduler for updates
- Spec generation for feature planning (new)

## Tech Stack

- Next.js 15
- TypeScript 5
- Zod for validation
- Tailwind CSS, shadcn/ui
- Prisma for DB
- Vitest for testing
- Socket.IO for real-time

## API Endpoints

### POST /api/spec-generate

Generate a feature specification from natural language description.

**Request Body:**
```json
{
  "description": "As a user, I want to search for businesses in Abuja."
}
```

**Response (200):**
```json
{
  "specContent": "# Generated Spec...\n\n## User Scenarios\n...\n## Requirements\n...",
  "specPath": "specs/generated/spec-uuid.md",
  "ambiguities": ["[NEEDS CLARIFICATION: Define search criteria?]"]
}
```

**Error (400):**
```json
{
  "error": "No feature description provided"
}
```

## Quickstart

1. `npm install`
2. `npm run dev`
3. Test spec generation:
   ```bash
   curl -X POST http://localhost:3000/api/spec-generate \
     -H "Content-Type: application/json" \
     -d '{"description": "Add user login feature."}'
   ```

## Testing

- `npm test` - Run all tests
- Contract tests: Validate schemas
- Integration tests: API behavior
- Unit tests: SpecGenerator logic

## Compliance

- No sensitive data in specs
- WCAG AA for UI components
- Type safety with Zod/TS

## Recent Changes

- Added spec generation API with Zod validation and markdown templating
