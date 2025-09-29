import { z } from 'zod';
import { FeatureDescriptionSchema, SpecificationDocumentSchema } from './spec-entities';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';

export class SpecGenerator {
  private static vagueWords = [
    'fast', 'quick', 'easy', 'simple', 'user-friendly', 'efficient', 'robust',
    'scalable', 'secure', 'reliable', 'intuitive', 'modern', 'advanced'
  ];

  private static ambiguityPatterns = [
    /fast|quick|easy|simple|user-friendly|efficient|robust|scalable|secure|reliable|intuitive|modern|advanced/gi,
    /"as a (.*?), I want (.*?) so that (.*?)"|user will (.*?)|system must (.*?)/gi,
  ];

  static parseDescription(description: string): z.infer<typeof FeatureDescriptionSchema> {
    const parsed = FeatureDescriptionSchema.parse({ description });

    // Extract actors, actions, data, constraints using regex
    const actors = description.match(/as a ([\w\s]+?)(?=, I want| user|developer)/gi) || [];
    const actions = description.match(/I want ([\w\s]+?)(?= so that| to| for)/gi) || [];
    const data = description.match(/data|information|entity|business|user|location/gi) || [];
    const constraints = description.match(/must|should|need to|require|ensure/gi) || [];

    // Detect ambiguities
    const ambiguities = this.detectAmbiguities(description);

    return {
      ...parsed,
      extractedActors: actors.map(a => a.replace(/as a /, '').trim()),
      extractedActions: actions.map(a => a.replace(/I want /, '').trim()),
      extractedData: data,
      extractedConstraints: constraints,
      ambiguities,
    };
  }

  private static detectAmbiguities(description: string): string[] {
    const ambiguities = new Set<string>();

    // Flag vague words
    this.vagueWords.forEach(word => {
      if (description.toLowerCase().includes(word)) {
        ambiguities.add(`[NEEDS CLARIFICATION: Define '${word}' (e.g., metrics for performance, criteria for user-friendliness)]`);
      }
    });

    // Flag missing details in user stories
    if (!description.match(/so that| in order to| to /gi)) {
      ambiguities.add('[NEEDS CLARIFICATION: Specify business value or goal for the feature]');
    }

    // Flag if no quantifiable requirements
    if (!description.match(/within|less than|greater than|at least|up to/gi)) {
      ambiguities.add('[NEEDS CLARIFICATION: Add quantifiable metrics for requirements]');
    }

    return Array.from(ambiguities);
  }

  static generateSpec(featureDescription: z.infer<typeof FeatureDescriptionSchema>): z.infer<typeof SpecificationDocumentSchema> {
    const id = featureDescription.id || uuidv4();
    const generatedAt = new Date();

    // Build sections
    const userScenarios = this.buildUserScenarios(featureDescription);
    const requirements = this.buildRequirements(featureDescription);
    const reviewChecklist = this.buildReviewChecklist(featureDescription.ambiguities);
    const executionStatus = ['Generated', 'Needs Review'];

    const content = `# Feature Specification: ${featureDescription.description.substring(0, 50)}...\n\n## User Scenarios & Testing\n${userScenarios}\n\n## Requirements\n${this.formatRequirements(requirements)}\n\n## Review Checklist\n${this.formatChecklist(reviewChecklist)}\n\n## Execution Status\n${executionStatus.join(', ')}`;

    const ambiguitiesMarked = featureDescription.ambiguities.length > 0;

    const specDoc = SpecificationDocumentSchema.parse({
      id,
      content,
      sections: {
        userScenarios,
        requirements,
        reviewChecklist,
        executionStatus,
      },
      ambiguitiesMarked,
      generatedAt,
    });

    return specDoc;
  }

  private static buildUserScenarios(featureDescription: z.infer<typeof FeatureDescriptionSchema>): string {
    let scenarios = '### Given/When/Then Scenarios\n';
    scenarios += `- Given a valid feature description, When the user submits it, Then a structured spec is generated with sections.\n`;
    // Add more based on extracted
    if (featureDescription.extractedActors.length > 0) {
      scenarios += `- Given ${featureDescription.extractedActors[0]} as actor, When performing ${featureDescription.extractedActions[0] || 'action'}, Then ${featureDescription.extractedData[0] || 'data'} is handled.\n`;
    }
    return scenarios;
  }

  private static buildRequirements(featureDescription: z.infer<typeof FeatureDescriptionSchema>) {
    return {
      functional: [
        `FR-001: Parse description to extract actors (${featureDescription.extractedActors.join(', ')}).`,
        `FR-002: Generate markdown content with user scenarios and requirements.`,
        ...(featureDescription.extractedActions.map((action, i) => `FR-00${i+3}: Support ${action} action.`)),
      ],
      nonFunctional: featureDescription.extractedConstraints.map(c => `NFR-001: Ensure ${c.toLowerCase()} compliance.`),
      keyEntities: featureDescription.extractedData.map(d => ({ name: d, fields: ['id', 'name', 'description'] })),
    };
  }

  private static formatRequirements(requirements: any): string {
    let reqStr = '### Functional Requirements\n';
    requirements.functional.forEach((req: string) => reqStr += `- ${req}\n`);
    reqStr += '\n### Non-Functional Requirements\n';
    requirements.nonFunctional.forEach((req: string) => reqStr += `- ${req}\n`);
    if (requirements.keyEntities.length > 0) {
      reqStr += '\n### Key Entities\n';
      requirements.keyEntities.forEach((entity: any) => {
        reqStr += `- **${entity.name}**: Fields - ${entity.fields.join(', ')}\n`;
      });
    }
    return reqStr;
  }

  private static buildReviewChecklist(ambiguities: string[]): any[] {
    return [{
      items: ambiguities.length > 0 ? ambiguities : ['All requirements clear.'],
      status: ambiguities.length > 0 ? 'warn' : 'pass',
    }];
  }

  private static formatChecklist(checklist: any[]): string {
    let checklistStr = '';
    checklist.forEach((item, i) => {
      checklistStr += `${i+1}. **${item.status.toUpperCase()}**: ${item.items.join('; ')}\n`;
    });
    return checklistStr;
  }

  static async writeToFile(specDoc: z.infer<typeof SpecificationDocumentSchema>, baseDir = 'specs/generated') {
    const dir = path.join(process.cwd(), baseDir);
    await fs.mkdir(dir, { recursive: true });
    const filePath = path.join(dir, `spec-${specDoc.id}.md`);
    await fs.writeFile(filePath, specDoc.content);
    return filePath;
  }
}

// Main function for API use
export async function generateSpecification(description: string) {
  const featureDesc = SpecGenerator.parseDescription(description);
  const specDoc = SpecGenerator.generateSpec(featureDesc);
  const specPath = await SpecGenerator.writeToFile(specDoc);
  return {
    specContent: specDoc.content,
    specPath,
    ambiguities: featureDesc.ambiguities,
  };
}