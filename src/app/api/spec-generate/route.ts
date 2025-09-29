import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateSpecification } from '@/lib/spec-generator';
import { FeatureDescriptionSchema } from '@/lib/spec-entities';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = FeatureDescriptionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'No feature description provided' }, { status: 400 });
    }

    const { description } = parsed.data;
    if (!description || description.trim().length === 0) {
      return NextResponse.json({ error: 'No feature description provided' }, { status: 400 });
    }

    const result = await generateSpecification(description);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Spec generation error:', error);
    return NextResponse.json({ error: 'Failed to generate spec' }, { status: 500 });
  }
}