import { test, expect, describe } from 'vitest';
import { SpecGenerator } from '../../src/lib/spec-generator';
import { FeatureDescriptionSchema } from '../../src/lib/spec-entities';

describe('SpecGenerator Unit Tests', () => {
  test('T014: Parse description extracts actors, actions, data, constraints', () => {
    const description = 'As a developer, I want to generate a spec so that features are planned.';
    const parsed = SpecGenerator.parseDescription(description);

    expect(FeatureDescriptionSchema.safeParse(parsed).success).toBe(true);
    expect(parsed.extractedActors).toContain('developer');
    expect(parsed.extractedActions).toContain('generate a spec');
    expect(parsed.extractedData).toContain('features');
    expect(parsed.extractedConstraints).toContain('so that');
  });

  test('T014: Detect ambiguities flags vague words', () => {
    const description = 'Make the app fast and user-friendly.';
    const parsed = SpecGenerator.parseDescription(description);

    expect(parsed.ambiguities.length).toBeGreaterThan(0);
    expect(parsed.ambiguities.some(a => a.includes('fast'))).toBe(true);
    expect(parsed.ambiguities.some(a => a.includes('user-friendly'))).toBe(true);
  });

  test('T014: Generate spec produces valid markdown with sections', () => {
    const description = 'Add user login.';
    const parsed = SpecGenerator.parseDescription(description);
    const specDoc = SpecGenerator.generateSpec(parsed);

    expect(specDoc.content).toContain('## User Scenarios');
    expect(specDoc.content).toContain('## Requirements');
    expect(specDoc.ambiguitiesMarked).toBe(true);
  });

  test('T014: Write to file creates file in specs/generated', async () => {
    const description = 'Test spec.';
    const parsed = SpecGenerator.parseDescription(description);
    const specDoc = SpecGenerator.generateSpec(parsed);
    const specPath = await SpecGenerator.writeToFile(specDoc, 'tests/generated');

    expect(specPath).toContain('tests/generated');
    // Clean up
    await import('fs/promises').then(fs => fs.unlink(specPath));
  });
});