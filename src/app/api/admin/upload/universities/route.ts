import { NextResponse } from 'next/server';
import type { University } from '@/lib/types';
import { csvBool, csvList, csvNumber, parseCsvRows } from '@/lib/csv';
import { upsertUniversities } from '@/lib/services/catalog';
import { getServerAdminSession } from '@/lib/auth';

export const runtime = 'nodejs';

function mapUniversityRow(row: Record<string, string>): University {
  const uniqueCode = row['Unique Code']?.trim();
  const universityName = row['University Name']?.trim();

  if (!uniqueCode || !universityName) {
    throw new Error('Each row must include University Name and Unique Code.');
  }

  return {
    universityName,
    uniqueCode,
    imageUrl: row['Image URL']?.trim() || undefined,
    locationCity: row['Location City']?.trim() || row['Location (City, Country)']?.split(',')[0]?.trim() || 'Unknown',
    locationCountry: row['Location Country']?.trim() || row['Location (City, Country)']?.split(',')[1]?.trim() || 'Unknown',
    fullAddress: row['Full Address']?.trim() || 'Not provided',
    establishedYear: csvNumber(row['Established Year'], 2000),
    type: (row['Type']?.trim() as University['type']) || 'Other',
    partnerUniversity: csvBool(row['Partner University (Yes/No)']),
    description: row['Description']?.trim() || 'No description provided.',
    longDescription: row['Long Description']?.trim() || row['Description']?.trim() || 'No details provided.',
    officialWebsite: row['Official Website']?.trim() || '#',
    email: row['Email']?.trim() || 'N/A',
    contactNumber: row['Contact Number']?.trim() || 'N/A',
    applicationFeeWaived: csvBool(row['Application Fee Waived (Yes/No)']),
    usNewsWorldReport: csvNumber(row['US News & World Report'], 0) || undefined,
    qsRanking: csvNumber(row['QS Ranking'], 0) || undefined,
    theRanking: csvNumber(row['THE (Times Higher Education)'], 0) || undefined,
    arwuRanking: csvNumber(row['ARWU (Shanghai Ranking)'], 0) || undefined,
    ourRanking: csvNumber(row['Our Ranking'], 0) || undefined,
    fieldsOfStudy: csvList(row['Fields of Study (comma-separated)']),
    programOfferings: csvList(row['Program Offerings (IDs) (comma-separated IDs)']),
    tuitionFeesMin: csvNumber(row['Tuition Fees Min']),
    tuitionFeesMax: csvNumber(row['Tuition Fees Max']),
    tuitionFeesCurrency: row['Tuition Fees Currency']?.trim() || 'USD',
    tuitionFeesNotes: row['Tuition Fees Notes']?.trim() || undefined,
    admissionRequirements: row['Admission Requirements (use "" for multiline)']?.trim() || 'Not specified',
    campusLife: row['Campus Life (use "" for multiline)']?.trim() || 'Not specified',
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
    console.log(`Processing ${rows.length} university rows...`);

    const universities = rows.map((row, index) => {
      try {
        return mapUniversityRow(row);
      } catch (e) {
        console.error(`Error mapping university row at index ${index}:`, e.message);
        console.error('Row data:', row);
        throw new Error(`Row ${index + 1}: ${e.message}`);
      }
    });

    console.log('Upserting universities to database...');
    const result = await upsertUniversities(universities);
    console.log('Upsert successful:', result.count);

    return NextResponse.json({ ok: true, imported: result.count });
  } catch (error) {
    console.error('Full University Upload Error:', error);
    const message = error instanceof Error ? error.message : 'University upload failed.';
    return NextResponse.json({ message }, { status: 500 });
  }
}
