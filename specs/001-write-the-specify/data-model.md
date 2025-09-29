# Data Model: Feature Specification Creation

## Entities

### FeatureDescription
**Description**: Represents the raw natural language input from the user describing the desired feature.

**Fields**:
- id: string (auto-generated UUID)
- description: string (required, max 5000 chars)
- extractedActors: string[] (e.g., ["developer", "user"])
- extractedActions: string[] (e.g., ["generate", "parse"])
- extractedData: string[] (e.g., ["requirements", "scenarios"])
- extractedConstraints: string[] (e.g., ["testable", "no tech details"])
- ambiguities: string[] (e.g., ["vagueness threshold"])

**Validation Rules** (Zod schema):
```typescript
const FeatureDescriptionSchema = z.object({
  id: z.string().uuid(),
  description: z.string().min(1).max(5000),
  extractedActors: z.array(z.string()).default([]),
  extractedActions: z.array(z.string()).default([]),
  extractedData: z.array(z.string()).default([]),
  extractedConstraints: z.array(z.string()).default([]),
  ambiguities: z.array(z.string()).default([])
});
```

**State Transitions**: Raw → Parsed (after extraction) → Validated (after ambiguity check).

### SpecificationDocument
**Description**: The generated structured markdown specification file.

**Fields**:
- id: string (auto-generated UUID, matches FeatureDescription.id)
- content: string (full markdown)
- sections: {
    userScenarios: string,
    requirements: {
      functional: string[],
      nonFunctional: string[] | null,
      keyEntities: { name: string, fields: string[] }[] | null
    },
    reviewChecklist: { items: string[], status: "pass" | "warn" | "error" }[],
    executionStatus: string[]
  }
- ambiguitiesMarked: boolean
- generatedAt: Date

**Validation Rules** (Zod schema):
```typescript
const SpecificationDocumentSchema = z.object({
  id: z.string().uuid(),
  content: z.string().min(100), // Ensure meaningful content
  sections: z.object({
    userScenarios: z.string().min(50),
    requirements: z.object({
      functional: z.array(z.string()).min(1),
      nonFunctional: z.array(z.string()).optional(),
      keyEntities: z.array(z.object({
        name: z.string(),
        fields: z.array(z.string())
      })).optional()
    }),
    reviewChecklist: z.array(z.object({
      items: z.array(z.string()),
      status: z.enum(["pass", "warn", "error"])
    })),
    executionStatus: z.array(z.string())
  }),
  ambiguitiesMarked: z.boolean(),
  generatedAt: z.date()
});
```

## Relationships
- One-to-One: FeatureDescription → SpecificationDocument (generation link via id).
- No persistent storage; in-memory for API response, optional Prisma model if feature tracking added.

## Additional Notes
- Derived from spec.md Key Entities, expanded for testability.
- Supports FINDABUJA by allowing entity extraction for data-heavy specs (e.g., Business entity with location fields).
- No complex joins; simple object mapping in service.