
import React, { useState, useEffect } from 'react';
import { Class } from '../types/Class';
import { ReportData } from '../types/Report';
import { classService } from '../services/ClassService';
import ReportStatusSection from './ReportStatusSection';
import ReportGoalPerformanceTable from './ReportGoalPerformanceTable';
import ReportStudentsTable from './ReportStudentsTable';

interface ReportModalProps {
    classObj: Class;
    onClose: () => void;
    onError: (errorMessage: string) => void;
}

const ReportModal: React.FC<ReportModalProps> = ({classObj, onClose, onError}) => {
    const [report, setReport] = useState<ReportData | null>(null);

    useEffect(() => {
        let cancelled = false;

        const loadReport = async () => {
            try {
                const data = await classService.getClassReport(classObj.id);
                if (!cancelled)
                    setReport(data);
            } catch (error) {
                if (!cancelled) {
                    onError((error as Error).message);
                    onClose();
                }
            }
        };

        loadReport();

        return () => {
            cancelled = true;
        };
    }, [classObj.id, onClose, onError]);

    return (
        <div className="report-overlay">
            <div className="report-modal" data-testid="report-modal">
                <div className="report-modal-header">
                    <h3>Report of {classObj.topic} ({classObj.year}.{classObj.semester})</h3>
                    <button
                        className="report-close-btn"
                        onClick={onClose}
                        title="Close"
                    >
                        ×
                    </button>
                </div>

                <div className="report-modal-content">
                    {report === null ? (
                        <p className="report-loading">Loading report...</p>
                    ) : (
                        <>
                            <div className="report-summary">
                                <p>Enrolled Students: {report.totalEnrolled}</p>
                                <p>Class Average: {report.totalEnrolled === 0 ? '—' : report.studentsAverage.toFixed(1)}</p>
                            </div>

                            <ReportStatusSection
                                report={report}
                            />

                            <ReportGoalPerformanceTable
                                performances={report.evaluationPerformance}
                            />

                            <ReportStudentsTable
                                students={report.students}
                                studentsAverage={report.studentsAverage}
                            />
                        </>
                    )}
                </div>

                {/* Outside the scrollable content, so it stays at the bottom of the window */}
                {report !== null && (
                    <div className="report-footer">
                        Generated at {new Date(report.generatedAt).toLocaleString()}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReportModal;
