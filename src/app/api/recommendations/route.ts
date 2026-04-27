import { NextResponse } from 'next/server';
import { courseMatch } from '@/ai/flows/course-match';
import { getCachedData, setCachedData } from '@/lib/redis';

/**
 * 1b. Gemini AI Course Recommendation Endpoint
 * -------------------------------------------
 * This endpoint accepts user preferences (description, topics, skillLevel) 
 * and returns AI-generated course recommendations using the Gemini API.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { description, topics, skillLevel } = body;

    if (!description) {
      return NextResponse.json({ message: 'Description is required.' }, { status: 400 });
    }

    // Advanced Search & Caching Implementation
    const cacheKey = `recommendations:${JSON.stringify({ description, topics, skillLevel }).toLowerCase()}`;
    const cached = await getCachedData(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    /**
     * GEMINI AI API CALL
     * ------------------
     * The internal courseMatch function handles the prompt construction and 
     * interaction with the Gemini AI model.
     * 
     * API KEY: The application uses process.env.GOOGLE_API_KEY as the placeholder/key.
     * LOCATION: The direct API interaction is encapsulated within src/ai/flows/course-match.ts
     */
    const result = await courseMatch({ description, topics, skillLevel });
    
    // Cache the result to minimize API costs and improve performance
    await setCachedData(cacheKey, result, 3600); 

    return NextResponse.json(result);
  } catch (error) {
    console.error('Recommendations API error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
