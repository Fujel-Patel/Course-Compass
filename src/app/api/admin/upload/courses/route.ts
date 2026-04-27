import { NextResponse } from 'next/server';
import type { Course } from '@/lib/types';
import { csvBool, csvList, csvNumber, parseCsvRows } from '@/lib/csv';
import { upsertCourses } from '@/lib/services/catalog';
import { getServerAdminSession } from '@/lib/auth';

export const runtime = 'nodejs';

function mapCourseRow(row: Record<string, string>): Course {
  const uniqueId = row['Unique ID']?.trim();
  const courseName = row['Course Name']?.trim();
  const universityCode = row['University Code']?.trim();

  if (!uniqueId || !courseName || !universityCode) {
    throw new Error('Each row must include Unique ID, Course Name and University Code.');
  }

  return {
    uniqueId,
    courseName,
    courseCode: row['Course Code']?.trim() || uniqueId,
    universityCode,
    universityName: row['University Name']?.trim() || 'Unknown University',
    departmentSchool: row['Department/School']?.trim() || 'General Department',
    disciplineMajor: row['Discipline/Major']?.trim() || 'General Studies',
    specialization: row['Specialization']?.trim() || undefined,
    courseLevel: (row['Course Level']?.trim() as Course['courseLevel']) || 'Undergraduate',
    overviewDescription: row['Overview/Description']?.trim() || 'No description provided.',
    summary: row['Summary']?.trim() || 'No summary provided.',
    prerequisites: csvList(row['Prerequisites (comma-separated)']),
    learningOutcomes: csvList(row['Learning Outcomes (comma-separated)']),
    teachingMethodology: row['Teaching Methodology']?.trim() || 'Not specified',
    assessmentMethods: csvList(row['Assessment Methods (comma-separated)']),
    credits: csvNumber(row['Credits'], 0),
    durationMonths: csvNumber(row['Duration (Months)'], 12),
    languageOfInstruction: row['Language of Instruction']?.trim() || 'English',
    syllabusUrl: row['Syllabus URL']?.trim() || undefined,
    keywords: csvList(row['Keywords (comma-separated)']),
    professorName: row['Professor Name']?.trim() || undefined,
    professorEmail: row['Professor Email']?.trim() || undefined,
    officeLocation: row['Office Location']?.trim() || undefined,
    openForIntake: row['Open for Intake (Year/Semester)']?.trim() || undefined,
    admissionOpenYears: row['Admission Open Years']?.trim() || '2026',
    attendanceType: (row['Attendance Type']?.trim() as Course['attendanceType']) || 'Full-time',
    firstYearTuitionFee: csvNumber(row['1st Year Tuition Fee']),
    totalTuitionFee: csvNumber(row['Total Tuition Fee']),
    tuitionFeeCurrency: row['Tuition Fee Currency']?.trim() || 'USD',
    applicationFeeAmount: csvNumber(row['Application Fee Amount']),
    applicationFeeCurrency: row['Application Fee Currency']?.trim() || 'USD',
    applicationFeeWaived: csvBool(row['Application Fee Waived (Yes/No)']),
    requiredApplicationMaterials: row['Required Application Materials']?.trim() || 'Not specified',
    twelfthGradeRequirement: row['12th Grade Requirement']?.trim() || undefined,
    undergraduateDegreeRequirement: row['Undergraduate Degree Requirement']?.trim() || undefined,
    minimumIELTSScore: csvNumber(row['Minimum IELTS Score'], 0) || undefined,
    minimumTOEFLScore: csvNumber(row['Minimum TOEFL Score'], 0) || undefined,
    minimumPTEScore: csvNumber(row['Minimum PTE Score'], 0) || undefined,
    minimumDuolingoScore: csvNumber(row['Minimum Duolingo Score'], 0) || undefined,
    minimumCambridgeEnglishScore: row['Minimum Cambridge English Score']?.trim() || undefined,
    otherEnglishTestsAccepted: row['Other English Tests Accepted']?.trim() || undefined,
    greRequired: csvBool(row['GRE Required (Yes/No)']),
    greScore: row['GRE Score']?.trim() || undefined,
    gmatRequired: csvBool(row['GMAT Required (Yes/No)']),
    gmatScore: row['GMAT Score']?.trim() || undefined,
    satRequired: csvBool(row['SAT Required (Yes/No)']),
    satScore: row['SAT Score']?.trim() || undefined,
    actRequired: csvBool(row['ACT Required (Yes/No)']),
    actScore: row['ACT Score']?.trim() || undefined,
    waiverOptions: row['Waiver Options']?.trim() || undefined,
    partnerCourse: csvBool(row['Partner Course (Yes/No)']),
    ftRanking2024: csvNumber(row['FT Ranking 2024'], 0) || undefined,
    acceptanceRate: csvNumber(row['Acceptance Rate'], 0) || undefined,
    domesticApplicationDeadline: row['Domestic Application Deadline']?.trim() || new Date().toISOString(),
    internationalApplicationDeadline: row['International Application Deadline']?.trim() || new Date().toISOString(),
    courseUrl: row['Course URL']?.trim() || `/courses/${uniqueId}`,
  };
}

export async function POST(request: Request) {
  try {
    const session = await getServerAdminSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ message: 'CSV file is required.' }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith('.csv')) {
      return NextResponse.json({ message: 'Only .csv files are accepted.' }, { status: 400 });
    }

    const text = await file.text();
    const rows = parseCsvRows(text);
    console.log(`Processing ${rows.length} course rows...`);
    
    const courses = rows.map((row, index) => {
      try {
        return mapCourseRow(row);
      } catch (e) {
        console.error(`Error mapping course row at index ${index}:`, e.message);
        console.error('Row data:', row);
        throw new Error(`Row ${index + 1}: ${e.message}`);
      }
    });

    console.log('Upserting courses to database...');
    const result = await upsertCourses(courses);
    console.log('Upsert successful:', result.count);

    return NextResponse.json({ ok: true, imported: result.count });
  } catch (error) {
    console.error('Full Course Upload Error:', error);
    const message = error instanceof Error ? error.message : 'Course upload failed.';
    return NextResponse.json({ message }, { status: 500 });
  }
}
