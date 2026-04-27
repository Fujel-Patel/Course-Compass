import { z } from 'zod';

export const CourseMatchInputSchema = z.object({
  description: z
    .string()
    .min(1, { message: 'Please enter a description.' })
    .describe('General description of student interests and academic background.'),
  topics: z
    .array(z.string())
    .optional()
    .describe('Specific topics of interest (e.g., AI, Web Dev, Business).'),
  skillLevel: z
    .enum(['beginner', 'intermediate', 'advanced'])
    .optional()
    .describe('Current skill level of the student.'),
});
