// src/ai/flows/course-match.ts
'use server';
/**
 * @fileOverview A course recommendation AI agent.
 *
 * - courseMatch - A function that handles the course recommendation process.
 * - CourseMatchInput - The input type for the courseMatch function.
 * - CourseMatchOutput - The return type for the courseMatch function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { CourseMatchInputSchema } from '@/ai/schemas';
import { getCourses } from '@/lib/services/catalog';
import type { Course } from '@/lib/types';

export type CourseMatchInput = z.infer<typeof CourseMatchInputSchema>;

const CourseMatchOutputSchema = z.object({
  suggestions: z.array(
    z.object({
      courseName: z.string().describe('The name of the suggested course.'),
      universityName: z.string().describe('The name of the university offering the course.'),
      matchScore: z.number().describe('A score indicating how well the course matches the student interests and background.'),
      rationale: z.string().describe('Explanation of why the course is a good match.')
    })
  ).describe('A list of suggested courses and programs of study.'),
});
export type CourseMatchOutput = z.infer<typeof CourseMatchOutputSchema>;

export async function courseMatch(input: CourseMatchInput): Promise<CourseMatchOutput> {
  return courseMatchFlow(input);
}

function buildFallbackSuggestions(description: string, courses: Course[]): CourseMatchOutput {
  const queryTerms = description
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((term) => term.trim())
    .filter((term) => term.length > 2);

  const scored = courses.map((course) => {
    const searchable = [
      course.courseName,
      course.disciplineMajor,
      course.overviewDescription,
      course.summary,
      ...(course.keywords || []),
    ]
      .join(' ')
      .toLowerCase();

    const hits = queryTerms.reduce((count, term) => count + (searchable.includes(term) ? 1 : 0), 0);
    const ratio = queryTerms.length > 0 ? hits / queryTerms.length : 0;
    const matchScore = Math.max(55, Math.min(95, Math.round(55 + ratio * 40)));

    return { course, hits, matchScore };
  });

  const ordered = scored
    .sort((a, b) => {
      if (b.hits !== a.hits) {
        return b.hits - a.hits;
      }
      return b.matchScore - a.matchScore;
    })
    .slice(0, 4);

  return {
    suggestions: ordered.map(({ course, matchScore, hits }) => ({
      courseName: course.courseName,
      universityName: course.universityName,
      matchScore,
      rationale:
        hits > 0
          ? `Matched ${hits} key interest terms from your description against course topics and outcomes.`
          : 'Recommended based on broad alignment with your academic interests and profile.',
    })),
  };
}

const prompt = ai.definePrompt({
  name: 'courseMatchPrompt',
  input: {schema: CourseMatchInputSchema},
  output: {schema: CourseMatchOutputSchema},
  prompt: `You are an expert academic advisor specializing in recommending courses and programs of study to students.

You will use the student's description, specific topics of interest, and their current skill level to suggest relevant courses from the provided catalog.

Student Description: {{{description}}}
{{#if topics}}
Interests/Topics: {{#each topics}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}
{{#if skillLevel}}
Current Skill Level: {{skillLevel}}
{{/if}}

Provide a list of suggestions including the course name, university name, a match score (0-100), and a brief explanation of why the course is a good match based on their profile.`, 
});

const courseMatchFlow = ai.defineFlow(
  {
    name: 'courseMatchFlow',
    inputSchema: CourseMatchInputSchema,
    outputSchema: CourseMatchOutputSchema,
  },
  async input => {
    // 1. Data Grounding: Fetch available courses from the database to ensure recommendations are real.
    const catalogCourses = await getCourses({ limit: 40 });
    const compactCatalog = catalogCourses.map((course) => ({
      uniqueId: course.uniqueId,
      courseName: course.courseName,
      universityName: course.universityName,
      level: course.courseLevel,
      major: course.disciplineMajor,
      tuition: `${course.firstYearTuitionFee} ${course.tuitionFeeCurrency}`,
      summary: course.summary,
    }));

    try {
      /**
       * GEMINI AI API INTEGRATION POINT
       * -------------------------------
       * The call below uses the Genkit framework to interact with the Gemini AI API.
       * The API Key is retrieved from the GOOGLE_API_KEY environment variable.
       * If GOOGLE_API_KEY is not provided or quota is exceeded, the flow falls back to a 
       * heuristic-based recommendation system to ensure the UI remains functional.
       */
      const {output} = await prompt({
        ...input,
        description: `${input.description}\n\nAvailable course catalog (choose from this list only):\n${JSON.stringify(compactCatalog)}`,
      });
      return output!;
    } catch (e) {
      console.error('Gemini AI API Error:', e);
      // Fallback to mock/static recommendations if API fails (as per assessment requirements)
      return buildFallbackSuggestions(input.description, catalogCourses);
    }
  }
);
