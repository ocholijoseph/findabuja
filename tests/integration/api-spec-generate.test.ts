import { test, expect, describe } from 'vitest';
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { APIResponseSchema } from '../contract/spec-generate.test'; // Reuse schema

describe('Integration Tests: POST /api/spec-generate', () => {
  test('T005: Valid description input returns specContent with sections', async () => {
    const validInput = {
      description: 'As a user, I want to search for businesses in Abuja.',
    };

    // This will fail until route is implemented
    const { POST } = await import('../../src/app/api/spec-generate/route');
    const request = new NextRequest('http://localhost:3000/api/spec-generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validInput),
    });

    const start = performance.now();
    const response = await POST(request);
    const end = performance.now();
    const duration = end - start;

    expect(duration).toBeLessThan(500);
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data).toHaveProperty('specContent');
    expect(data.specContent).toContain('## User Scenarios');
    expect(data.specContent).toContain('## Requirements');
    const parsed = APIResponseSchema.safeParse(data);
    expect(parsed.success).toBe(true);
  });

  test('T006: Empty/invalid input returns 400 error', async () => {
    const invalidInput = {
      description: '',
    };

    // This will fail until route is implemented
    const { POST } = await import('../../src/app/api/spec-generate/route');
    const request = new NextRequest('http://localhost:3000/api/spec-generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invalidInput),
    });

    const response = await POST(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toBe('No feature description provided');
  });

  test('T007: Ambiguous input includes [NEEDS CLARIFICATION] markers', async () => {
    const ambiguousInput = {
      description: 'Make the app fast and user-friendly.',
    };

    // This will fail until route is implemented
    const { POST } = await import('../../src/app/api/spec-generate/route');
    const request = new NextRequest('http://localhost:3000/api/spec-generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ambiguousInput),
    });

    const response = await POST(request);
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data).toHaveProperty('specContent');
    expect(data.specContent).toContain('[NEEDS CLARIFICATION');
    expect(data.ambiguities.length).toBeGreaterThanOrEqual(2);
    expect(data.ambiguities.some(a => a.includes('fast'))).toBe(true);
    expect(data.ambiguities.some(a => a.includes('user-friendly'))).toBe(true);
  });
});