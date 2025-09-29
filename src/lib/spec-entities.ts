import { z } from 'zod';

export const FeatureDescriptionSchema = z.object({
  id: z.string().uuid().optional(),
  description: z.string().min(1).max(5000),
  extractedActors: z.array(z.string()).default([]),
  extractedActions: z.array(z.string()).default([]),
  extractedData: z.array(z.string()).default([]),
  extractedConstraints: z.array(z.string()).default([]),
  ambiguities: z.array(z.string()).default([]),
});

export type FeatureDescription = z.infer<typeof FeatureDescriptionSchema>;

export const SpecificationDocumentSchema = z.object({
  id: z.string().uuid(),
  content: z.string().min(100),
  sections: z.object({
    userScenarios: z.string().min(50),
    requirements: z.object({
      functional: z.array(z.string()).min(1),
      nonFunctional: z.array(z.string()).optional(),
      keyEntities: z.array(z.object({
        name: z.string(),
        fields: z.array(z.string()),
      })).optional(),
    }),
    reviewChecklist: z.array(z.object({
      items: z.array(z.string()),
      status: z.enum(['pass', 'warn', 'error']),
    })),
    executionStatus: z.array(z.string()),
  }),
  ambiguitiesMarked: z.boolean(),
  generatedAt: z.date(),
});

export type SpecificationDocument = z.infer<typeof SpecificationDocumentSchema>;