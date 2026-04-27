'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Upload, FileText, Building2, Download, LogOut } from 'lucide-react';

function UploadCard({
  title,
  description,
  onUpload,
  onDownloadTemplate,
}: {
  title: string;
  description: string;
  onUpload: (file: File) => Promise<void>;
  onDownloadTemplate?: () => void;
}) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      if (file.type === 'text/csv') {
        setSelectedFile(file);
      } else {
        toast({
          variant: 'destructive',
          title: 'Invalid File Type',
          description: 'Please select a .csv file.',
        });
        setSelectedFile(null);
        event.target.value = '';
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      return;
    }

    setIsUploading(true);
    try {
      await onUpload(selectedFile);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed.';
      toast({
        variant: 'destructive',
        title: 'Upload Failed',
        description: message,
      });
    } finally {
      setIsUploading(false);
      setSelectedFile(null);
      const fileInput = document.getElementById(`file-upload-${title}`) as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start gap-4">
          <div>
            <CardTitle className="flex items-center gap-2 font-headline text-2xl">
              {title === 'Universities' ? <Building2 className="text-accent" /> : <FileText className="text-accent" />}
              {title} Data
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          {onDownloadTemplate && (
            <Button variant="outline" size="sm" onClick={onDownloadTemplate}>
              <Download className="mr-2 h-4 w-4" />
              Template
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input
          id={`file-upload-${title}`}
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          disabled={isUploading}
          className="file:text-primary file:font-semibold"
        />
        {selectedFile && <p className="text-sm text-muted-foreground">Selected file: {selectedFile.name}</p>}
        <Button onClick={handleUpload} disabled={!selectedFile || isUploading} className="w-full">
          {isUploading ? (
            'Uploading...'
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" /> Upload CSV
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboardClient() {
  const router = useRouter();
  const { toast } = useToast();

  const handleUniversityUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/admin/upload/universities', {
      method: 'POST',
      body: formData,
    });

    const data = (await response.json()) as { imported?: number; message?: string };

    if (!response.ok) {
      throw new Error(data.message || 'Unable to upload university CSV.');
    }

    toast({
      title: 'Success',
      description: `${data.imported || 0} universities imported from "${file.name}".`,
    });
  };

  const handleCourseUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/admin/upload/courses', {
      method: 'POST',
      body: formData,
    });

    const data = (await response.json()) as { imported?: number; message?: string };

    if (!response.ok) {
      throw new Error(data.message || 'Unable to upload course CSV.');
    }

    toast({
      title: 'Success',
      description: `${data.imported || 0} courses imported from "${file.name}".`,
    });
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    toast({ title: 'Logged out', description: 'Admin session closed.' });
    router.push('/admin/login');
  };

  const handleUniversityTemplateDownload = () => {
    const headers = [
      'University Name', 'Unique Code', 'Image URL', 'Location (City, Country)',
      'Full Address', 'Established Year', 'Type', 'Partner University (Yes/No)',
      'Description', 'Long Description', 'Official Website', 'Email', 'Contact Number',
      'Application Fee Waived (Yes/No)', 'US News & World Report', 'QS Ranking',
      'THE (Times Higher Education)', 'ARWU (Shanghai Ranking)', 'Our Ranking',
      'Fields of Study (comma-separated)', 'Program Offerings (IDs) (comma-separated IDs)',
      'Tuition Fees Min', 'Tuition Fees Max', 'Tuition Fees Currency',
      'Tuition Fees Notes', 'Admission Requirements (use "" for multiline)',
      'Campus Life (use "" for multiline)',
    ];
    const csvHeader = headers.map((header) => `"${header.replace(/"/g, '""')}"`).join(',');
    const blob = new Blob([csvHeader], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'university_template.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const handleCourseTemplateDownload = () => {
    const headers = [
      'Unique ID', 'Course Name', 'Course Code', 'University Code', 'University Name',
      'Department/School', 'Discipline/Major', 'Specialization', 'Course Level',
      'Overview/Description', 'Summary', 'Prerequisites (comma-separated)',
      'Learning Outcomes (comma-separated)', 'Teaching Methodology',
      'Assessment Methods (comma-separated)', 'Credits', 'Duration (Months)',
      'Language of Instruction', 'Syllabus URL', 'Keywords (comma-separated)',
      'Professor Name', 'Professor Email', 'Office Location',
      'Open for Intake (Year/Semester)', 'Admission Open Years', 'Attendance Type',
      '1st Year Tuition Fee', 'Total Tuition Fee', 'Tuition Fee Currency',
      'Application Fee Amount', 'Application Fee Currency', 'Application Fee Waived (Yes/No)',
      'Required Application Materials', '12th Grade Requirement', 'Undergraduate Degree Requirement',
      'Minimum IELTS Score', 'Minimum TOEFL Score', 'Minimum PTE Score',
      'Minimum Duolingo Score', 'Minimum Cambridge English Score', 'Other English Tests Accepted',
      'GRE Required (Yes/No)', 'GRE Score', 'GMAT Required (Yes/No)', 'GMAT Score',
      'SAT Required (Yes/No)', 'SAT Score', 'ACT Required (Yes/No)', 'ACT Score',
      'Waiver Options', 'Partner Course (Yes/No)', 'FT Ranking 2024', 'Acceptance Rate',
      'Domestic Application Deadline', 'International Application Deadline', 'Course URL',
    ];
    const csvHeader = headers.map((header) => `"${header.replace(/"/g, '""')}"`).join(',');
    const blob = new Blob([csvHeader], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'course_template.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-headline text-4xl font-bold mb-2 text-primary">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage university and course data from here.</p>
        </div>
        <Button variant="outline" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" /> Logout
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <UploadCard
          title="Universities"
          description="Upload a CSV file with university information."
          onUpload={handleUniversityUpload}
          onDownloadTemplate={handleUniversityTemplateDownload}
        />
        <UploadCard
          title="Courses"
          description="Upload a CSV file with course information."
          onUpload={handleCourseUpload}
          onDownloadTemplate={handleCourseTemplateDownload}
        />
      </div>
    </div>
  );
}
