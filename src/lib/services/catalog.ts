import type { Course, University } from '@/lib/types';
import { connectToDatabase } from '@/lib/db';
import { CourseModel } from '@/lib/models/course';
import { UniversityModel } from '@/lib/models/university';
import { courses as fallbackCourses } from '@/lib/data/courses';
import { universities as fallbackUniversities } from '@/lib/data/universities';
import { getCachedData, setCachedData } from '@/lib/redis';

export type CourseQuery = {
  search?: string;
  universityCode?: string;
  courseLevel?: string;
  maxTuition?: number;
  minTuition?: number;
  limit?: number;
};

let seeded = false;

async function ensureSeedData() {
  if (seeded) {
    return;
  }

  const [courseCount, universityCount] = await Promise.all([
    CourseModel.countDocuments(),
    UniversityModel.countDocuments(),
  ]);

  if (universityCount === 0) {
    await UniversityModel.insertMany(fallbackUniversities, { ordered: false });
  }

  if (courseCount === 0) {
    await CourseModel.insertMany(fallbackCourses, { ordered: false });
  }

  seeded = true;
}

async function withDbOrFallback<T>(dbAction: () => Promise<T>, fallbackAction: () => T) {
  try {
    await connectToDatabase();
    await ensureSeedData();
    return await dbAction();
  } catch {
    return fallbackAction();
  }
}

export async function getUniversities(): Promise<University[]> {
  return withDbOrFallback(
    async () => {
      const records = await UniversityModel.find().sort({ universityName: 1 }).lean();
      return records as University[];
    },
    () => fallbackUniversities
  );
}

export async function getCourses(query: CourseQuery = {}): Promise<Course[]> {
  const cacheKey = `courses:${JSON.stringify(query)}`;
  try {
    const cached = await getCachedData<Course[]>(cacheKey);
    if (cached) return cached;
  } catch (err) {
    console.warn('Cache read error:', err);
  }

  const result = await withDbOrFallback(
    async () => {
      const filter: Record<string, unknown> = {};

      if (query.universityCode && query.universityCode !== 'all') {
        filter.universityCode = query.universityCode;
      }

      if (query.courseLevel && query.courseLevel !== 'all') {
        filter.courseLevel = query.courseLevel;
      }

      if (query.minTuition !== undefined || query.maxTuition !== undefined) {
        filter.firstYearTuitionFee = {
          ...(query.minTuition !== undefined ? { $gte: query.minTuition } : {}),
          ...(query.maxTuition !== undefined ? { $lte: query.maxTuition } : {}),
        };
      }

      if (query.search) {
        const regex = new RegExp(query.search, 'i');
        filter.$or = [
          { courseName: regex },
          { overviewDescription: regex },
          { keywords: regex },
        ];
      }

      const limit = Math.min(Math.max(query.limit || 60, 1), 100);
      const records = await CourseModel.find(filter).sort({ courseName: 1 }).limit(limit).lean();
      return records as Course[];
    },
    () => {
      let filtered = [...fallbackCourses];

      if (query.search) {
        const search = query.search.toLowerCase();
        filtered = filtered.filter(
          (course) =>
            course.courseName.toLowerCase().includes(search) ||
            course.overviewDescription.toLowerCase().includes(search)
        );
      }

      if (query.universityCode && query.universityCode !== 'all') {
        filtered = filtered.filter((course) => course.universityCode === query.universityCode);
      }

      if (query.courseLevel && query.courseLevel !== 'all') {
        filtered = filtered.filter((course) => course.courseLevel === query.courseLevel);
      }

      if (query.minTuition !== undefined) {
        filtered = filtered.filter((course) => course.firstYearTuitionFee >= query.minTuition!);
      }

      if (query.maxTuition !== undefined) {
        filtered = filtered.filter((course) => course.firstYearTuitionFee <= query.maxTuition!);
      }

      return filtered.slice(0, query.limit || 60);
    }
  );

  try {
    await setCachedData(cacheKey, result, 300); // Cache for 5 minutes
  } catch (err) {
    console.warn('Cache write error:', err);
  }
  
  return result;
}

export async function getCourseById(id: string): Promise<Course | null> {
  return withDbOrFallback(
    async () => {
      const record = await CourseModel.findOne({ uniqueId: id }).lean();
      return (record as Course | null) || null;
    },
    () => fallbackCourses.find((course) => course.uniqueId === id) || null
  );
}

export async function upsertUniversities(universityRows: University[]) {
  await connectToDatabase();
  const operations = universityRows.map((row) => ({
    updateOne: {
      filter: { uniqueCode: row.uniqueCode },
      update: { $set: row },
      upsert: true,
    },
  }));

  if (operations.length > 0) {
    await UniversityModel.bulkWrite(operations);
  }

  seeded = true;
  return { count: operations.length };
}

export async function upsertCourses(courseRows: Course[]) {
  await connectToDatabase();
  const operations = courseRows.map((row) => ({
    updateOne: {
      filter: { uniqueId: row.uniqueId },
      update: { $set: row },
      upsert: true,
    },
  }));

  if (operations.length > 0) {
    await CourseModel.bulkWrite(operations);
  }

  seeded = true;
  return { count: operations.length };
}
