import { render, screen } from '@testing-library/react';
import ReportModal from '../components/ReportModal';
import { classService } from '../services/ClassService';
import { softwareEngineering } from '../test-support/fixtures';
import { ReportData } from '../types/Report';

jest.mock('../services/ClassService', () => ({ classService: { getClassReport: jest.fn() } }));

const report: ReportData = {
  classId: softwareEngineering.id, topic: softwareEngineering.topic,
  year: softwareEngineering.year, semester: softwareEngineering.semester,
  totalEnrolled: 1, studentsAverage: 7.25,
  approvedCount: 1, inFinalCount: 0, approvedFinalCount: 0, notApprovedCount: 0,
  evaluationPerformance: [], students: [{ studentId: '1', name: 'Ana', finalGrade: 7.25, status: 'APPROVED' }],
  generatedAt: new Date()
};

describe('ReportModal summary', () => {
  test('shows enrollment count and the supplied class average', async () => {
    (classService.getClassReport as jest.Mock).mockResolvedValue(report);
    render(<ReportModal classObj={softwareEngineering} onClose={jest.fn()} onError={jest.fn()} />);
    expect(await screen.findByText('Enrolled Students: 1')).toBeInTheDocument();
    expect(screen.getByText('Class Average: 7.3')).toBeInTheDocument();
  });

  test('does not show a zero average as a calculated average for an empty class', async () => {
    (classService.getClassReport as jest.Mock).mockResolvedValue({ ...report, totalEnrolled: 0, studentsAverage: 0, approvedCount: 0, students: [] });
    render(<ReportModal classObj={softwareEngineering} onClose={jest.fn()} onError={jest.fn()} />);
    expect(await screen.findByText('Enrolled Students: 0')).toBeInTheDocument();
    expect(screen.getByText('Class Average: —')).toBeInTheDocument();
  });
});
