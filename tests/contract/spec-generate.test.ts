import { test, expect, describe } from 'vitest';
import { z } from 'zod';

// Schemas from data-model.md and OpenAPI
const FeatureDescriptionSchema = z.object({
  description: z.string().min(1).max(5000),
});

export const APIResponseSchema = z.object({
  specContent: z.string().min(100),
  specPath: z.string(),
  ambiguities: z.array(z.string()),
});

describe('Contract Tests: POST /api/spec-generate', () => {
  test('should validate request schema', () => {
    const validRequestBody = {
      description: 'As a developer, I want to generate a spec for user login.',
    };

    const parsedRequest = FeatureDescriptionSchema.safeParse(validRequestBody);
    expect(parsedRequest.success).toBe(true);
  });

  test('should reject invalid request schema', () => {
    const invalidRequestBody = {
      description: '', // Empty
    };

    const parsedRequest = FeatureDescriptionSchema.safeParse(invalidRequestBody);
    expect(parsedRequest.success).toBe(false);
  });

  test('should validate response schema', () => {
    const validResponseBody = {
      specContent: '# Generated Spec\n\n## User Scenarios\n- Given a valid feature description, When the user submits it, Then a structured spec is generated with sections.\n\n## Requirements\n### Functional Requirements\n- FR-001: Parse description to extract actors.\n### Non-Functional Requirements\n- NFR-001: Ensure compliance.\n\n## Review Checklist\n1. WARN: [NEEDS CLARIFICATION: Define \'fast\' (e.g., metrics for performance, criteria for user-friendliness)]\n\n## Execution Status\nGenerated, Needs Review',
      specPath: 'specs/generated/spec.md',
      ambiguities: ['Define auth method?'],
    };

    const parsedResponse = APIResponseSchema.safeParse(validResponseBody);
    expect(parsedResponse.success).toBe(true);
  });

  test('endpoint handler exists', async () => {
    // This will fail until route.ts is created and exports POST
    const { POST } = await import('../../src/app/api/spec-generate/route');
    expect(POST).toBeDefined();
  });
});