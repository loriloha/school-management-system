import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link, router } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import { Input } from "@/Components/UI/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/UI/table";
import {
    FileText,
    ArrowLeft,
    Search,
    Eye,
    Calendar,
    User,
    CheckCircle,
    Clock,
    Download,
    Filter,
    AlertTriangle,
    TrendingUp,
    Sheet,
    ChevronDown,
} from "lucide-react";
import { useState, useMemo, useRef, useEffect } from "react";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";

export default function AssignmentSubmissions({ assignment }) {
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [isExporting, setIsExporting] = useState(false);
    const [showHeaderExportDropdown, setShowHeaderExportDropdown] = useState(false);
    const [showQuickActionsExportDropdown, setShowQuickActionsExportDropdown] = useState(false);
    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });
    const headerDropdownRef = useRef(null);
    const quickActionsDropdownRef = useRef(null);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (headerDropdownRef.current && !headerDropdownRef.current.contains(event.target)) {
                setShowHeaderExportDropdown(false);
            }
            if (quickActionsDropdownRef.current && !quickActionsDropdownRef.current.contains(event.target)) {
                setShowQuickActionsExportDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const filteredSubmissions = useMemo(() => {
        let submissions = assignment.submissions || [];

        // Apply search filter
        if (searchTerm) {
            submissions = submissions.filter(
                (submission) =>
                    submission.student.user.first_name
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()) ||
                    submission.student.user.last_name
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()) ||
                    submission.student.admission_number
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase())
            );
        }

        // Apply status filter
        if (statusFilter !== "all") {
            submissions = submissions.filter((submission) => {
                switch (statusFilter) {
                    case "graded":
                        return submission.grade !== null;
                    case "ungraded":
                        return submission.grade === null;
                    case "late":
                        return submission.status === "late";
                    default:
                        return true;
                }
            });
        }

        return submissions;
    }, [assignment.submissions, searchTerm, statusFilter]);

    const getStatusColor = (submission) => {
        if (submission.grade !== null)
            return "bg-green-100 text-green-800 border-green-200";
        if (submission.status === "late")
            return "bg-yellow-100 text-yellow-800 border-yellow-200";
        return "bg-blue-100 text-blue-800 border-blue-200";
    };

    const getStatusText = (submission) => {
        if (submission.grade !== null) return "Graded";
        if (submission.status === "late") return "Late";
        return "Submitted";
    };

    const getStatusIcon = (submission) => {
        if (submission.grade !== null)
            return <CheckCircle className="w-3 h-3" />;
        if (submission.status === "late")
            return <AlertTriangle className="w-3 h-3" />;
        return <Clock className="w-3 h-3" />;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatDateForExport = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const calculateAverageGrade = () => {
        const gradedSubmissions =
            assignment.submissions?.filter((s) => s.grade !== null) || [];
        if (gradedSubmissions.length === 0) return 0;
        const total = gradedSubmissions.reduce(
            (sum, sub) => sum + parseFloat(sub.grade),
            0
        );
        return (total / gradedSubmissions.length).toFixed(1);
    };

    const calculateSubmissionRate = () => {
        const totalStudents =
            assignment.total_students || assignment.class?.students_count || 0;
        if (totalStudents === 0) return 0;
        return Math.round(
            ((assignment.submissions?.length || 0) / totalStudents) * 100
        );
    };

    const getGradeColor = (grade) => {
        if (!grade) return "text-gray-600";
        const percentage = (grade / assignment.total_marks) * 100;
        if (percentage >= 90) return "text-green-600 font-bold";
        if (percentage >= 80) return "text-blue-600 font-bold";
        if (percentage >= 70) return "text-yellow-600 font-bold";
        if (percentage >= 60) return "text-orange-600 font-bold";
        return "text-red-600 font-bold";
    };

    const getGradePercentage = (grade) => {
        if (!grade) return null;
        return Math.round((grade / assignment.total_marks) * 100);
    };

    const getNextUngradedSubmission = () => {
        return assignment.submissions?.find((s) => s.grade === null);
    };

    const showConfirmation = (config) => {
        setDialogState({
            open: true,
            title: config.title,
            message: config.message,
            variant: config.variant || "default",
            confirmText: config.confirmText || "Confirm",
            cancelText: config.cancelText || "Cancel",
            onConfirm: config.onConfirm,
            isLoading: false,
        });
    };

    const showErrorDialog = (title, message) => {
        showConfirmation({
            title: title,
            message: message,
            variant: "destructive",
            confirmText: "OK",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, open: false }));
            },
        });
    };

    // Close all dropdowns
    const closeAllDropdowns = () => {
        setShowHeaderExportDropdown(false);
        setShowQuickActionsExportDropdown(false);
    };

    // Export to PDF function
    const exportToPDF = async () => {
        setIsExporting(true);
        closeAllDropdowns();
        try {
            // Import jsPDF and autotable
            const { jsPDF } = await import("jspdf");
            const autoTable = await import("jspdf-autotable");

            // Initialize jsPDF
            const doc = new jsPDF();

            // Add header
            doc.setFontSize(20);
            doc.setTextColor(40, 40, 40);
            doc.text("Assignment Grades Report", 105, 15, { align: "center" });

            doc.setFontSize(12);
            doc.setTextColor(100, 100, 100);
            doc.text(
                `Generated on: ${new Date().toLocaleDateString()}`,
                105,
                22,
                { align: "center" }
            );

            // Add assignment information
            doc.setFontSize(14);
            doc.setTextColor(40, 40, 40);
            doc.text("Assignment Details", 14, 35);

            doc.setFontSize(10);
            const assignmentData = [
                ["Title", assignment.title],
                ["Class", `${assignment.class?.name}${assignment.class?.section ? ` - ${assignment.class.section}` : ''}`],
                ["Subject", assignment.subject?.name || "No subject"],
                ["Due Date", formatDateForExport(assignment.due_date)],
                ["Total Marks", assignment.total_marks.toString()],
                ["Total Students", (assignment.total_students || assignment.class?.students_count || 0).toString()],
                ["Submissions", `${assignment.submissions?.length || 0} (${calculateSubmissionRate()}%)`],
                ["Average Grade", `${calculateAverageGrade()}/${assignment.total_marks}`],
                ["Grading Progress", `${Math.round(((assignment.submissions?.filter(s => s.grade !== null).length || 0) / (assignment.submissions?.length || 1)) * 100)}%`],
            ];

            // Use autoTable function directly
            autoTable.default(doc, {
                startY: 40,
                head: [["Property", "Value"]],
                body: assignmentData,
                theme: "grid",
                headStyles: { fillColor: [59, 130, 246] },
                styles: { fontSize: 10, cellPadding: 3 },
                margin: { left: 14, right: 14 },
            });

            // Add submissions data
            const submissionsStartY = doc.lastAutoTable.finalY + 15;
            doc.setFontSize(14);
            doc.setTextColor(40, 40, 40);
            doc.text("Student Submissions & Grades", 14, submissionsStartY);

            const submissionsData = filteredSubmissions.map((submission, index) => [
                (index + 1).toString(),
                `${submission.student.user.first_name} ${submission.student.user.last_name}`,
                submission.student.admission_number || "N/A",
                submission.submitted_at ? formatDateForExport(submission.submitted_at) : "Not submitted",
                submission.grade ? submission.grade.toString() : "Not graded",
                submission.grade ? `${getGradePercentage(submission.grade)}%` : "N/A",
                submission.status === "late" ? "Late" : (submission.grade ? "Graded" : "Submitted"),
                submission.feedback || "No feedback"
            ]);

            autoTable.default(doc, {
                startY: submissionsStartY + 5,
                head: [["#", "Student Name", "Admission No", "Submitted Date", "Grade", "Percentage", "Status", "Feedback"]],
                body: submissionsData,
                theme: "grid",
                headStyles: { fillColor: [59, 130, 246] },
                styles: { fontSize: 8, cellPadding: 2 },
                margin: { left: 14, right: 14 },
            });

            // Add summary statistics
            const summaryStartY = doc.lastAutoTable.finalY + 15;
            doc.setFontSize(14);
            doc.setTextColor(40, 40, 40);
            doc.text("Summary Statistics", 14, summaryStartY);

            const summaryData = [
                ["Total Submissions", (assignment.submissions?.length || 0).toString()],
                ["Graded Submissions", (assignment.submissions?.filter(s => s.grade !== null).length || 0).toString()],
                ["Ungraded Submissions", (assignment.submissions?.filter(s => s.grade === null).length || 0).toString()],
                ["Late Submissions", (assignment.submissions?.filter(s => s.status === "late").length || 0).toString()],
                ["Average Grade", `${calculateAverageGrade()}/${assignment.total_marks}`],
                ["Submission Rate", `${calculateSubmissionRate()}%`],
                ["Highest Grade", `${Math.max(...(assignment.submissions?.filter(s => s.grade !== null).map(s => parseFloat(s.grade)) || [0]))}/${assignment.total_marks}`],
                ["Lowest Grade", `${Math.min(...(assignment.submissions?.filter(s => s.grade !== null).map(s => parseFloat(s.grade)) || [0]))}/${assignment.total_marks}`],
            ];

            autoTable.default(doc, {
                startY: summaryStartY + 5,
                head: [["Metric", "Value"]],
                body: summaryData,
                theme: "grid",
                headStyles: { fillColor: [16, 185, 129] },
                styles: { fontSize: 9, cellPadding: 3 },
                margin: { left: 14, right: 14 },
            });

            // Add footer
            const pageCount = doc.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(150, 150, 150);
                doc.text(
                    `Page ${i} of ${pageCount}`,
                    105,
                    doc.internal.pageSize.height - 10,
                    { align: "center" }
                );
            }

            doc.save(
                `assignment-grades-${assignment.title.replace(/\s+/g, '-')}-${new Date().getTime()}.pdf`
            );
        } catch (error) {
            console.error("Error generating PDF:", error);
            showErrorDialog(
                "PDF Generation Failed",
                "Error generating PDF report. Please try again."
            );
        } finally {
            setIsExporting(false);
        }
    };

    // Export to Excel function
    const exportToExcel = async () => {
        setIsExporting(true);
        closeAllDropdowns();

        try {
            // Check if exceljs is available
            let ExcelJS;
            try {
                ExcelJS = await import("exceljs");
            } catch (importError) {
                console.error("Failed to import exceljs:", importError);
                throw new Error(
                    "Excel export functionality is not available. Please try again later."
                );
            }

            // Create workbook
            const workbook = new ExcelJS.Workbook();
            workbook.creator = "School Management System";
            workbook.created = new Date();

            // Add assignment summary sheet
            const summarySheet = workbook.addWorksheet("Assignment Summary");

            // Set column widths and headers for summary
            summarySheet.columns = [
                { header: "Property", key: "property", width: 25 },
                { header: "Value", key: "value", width: 40 },
            ];

            // Style summary header
            const summaryHeader = summarySheet.getRow(1);
            summaryHeader.values = ["Property", "Value"];
            summaryHeader.font = { bold: true, color: { argb: "FFFFFFFF" } };
            summaryHeader.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FF3B82F6" },
            };
            summaryHeader.alignment = {
                vertical: "middle",
                horizontal: "center",
            };

            // Add assignment data
            const assignmentData = [
                ["Title", assignment.title],
                ["Description", assignment.description],
                ["Instructions", assignment.instructions || "No instructions"],
                ["Class", `${assignment.class?.name}${assignment.class?.section ? ` - ${assignment.class.section}` : ''}`],
                ["Subject", assignment.subject?.name || "No subject"],
                ["Due Date", formatDateForExport(assignment.due_date)],
                ["Total Marks", assignment.total_marks],
                ["Total Students", assignment.total_students || assignment.class?.students_count || 0],
                ["Submissions", assignment.submissions?.length || 0],
                ["Submission Rate", `${calculateSubmissionRate()}%`],
                ["Graded", assignment.submissions?.filter(s => s.grade !== null).length || 0],
                ["Ungraded", assignment.submissions?.filter(s => s.grade === null).length || 0],
                ["Late Submissions", assignment.submissions?.filter(s => s.status === "late").length || 0],
                ["Average Grade", calculateAverageGrade()],
                ["Grading Progress", `${Math.round(((assignment.submissions?.filter(s => s.grade !== null).length || 0) / (assignment.submissions?.length || 1)) * 100)}%`],
            ];

            assignmentData.forEach(([property, value], index) => {
                const row = summarySheet.addRow([property, value]);
                if (index === 0 || index === 5 || index === 9 || index === 13) {
                    row.getCell(1).font = { bold: true };
                    row.getCell(2).font = { bold: true };
                }
            });

            // Add submissions sheet
            const submissionsSheet = workbook.addWorksheet("Student Submissions");

            // Set column widths and headers for submissions
            submissionsSheet.columns = [
                { header: "Student Name", key: "studentName", width: 25 },
                { header: "Admission Number", key: "admissionNumber", width: 15 },
                { header: "Email", key: "email", width: 25 },
                { header: "Submitted Date", key: "submittedDate", width: 20 },
                { header: "Grade", key: "grade", width: 10 },
                { header: "Percentage", key: "percentage", width: 12 },
                { header: "Status", key: "status", width: 15 },
                { header: "Feedback", key: "feedback", width: 30 },
            ];

            // Style submissions header
            const submissionsHeader = submissionsSheet.getRow(1);
            submissionsHeader.values = ["Student Name", "Admission Number", "Email", "Submitted Date", "Grade", "Percentage", "Status", "Feedback"];
            submissionsHeader.font = { bold: true, color: { argb: "FFFFFFFF" } };
            submissionsHeader.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FF3B82F6" },
            };
            submissionsHeader.alignment = {
                vertical: "middle",
                horizontal: "center",
            };

            // Add submissions data
            filteredSubmissions.forEach((submission) => {
                const percentage = submission.grade ? getGradePercentage(submission.grade) : null;
                const row = submissionsSheet.addRow({
                    studentName: `${submission.student.user.first_name} ${submission.student.user.last_name}`,
                    admissionNumber: submission.student.admission_number || "N/A",
                    email: submission.student.user.email,
                    submittedDate: submission.submitted_at ? formatDateForExport(submission.submitted_at) : "Not submitted",
                    grade: submission.grade || "Not graded",
                    percentage: percentage ? `${percentage}%` : "N/A",
                    status: submission.status === "late" ? "Late" : (submission.grade ? "Graded" : "Submitted"),
                    feedback: submission.feedback || "No feedback"
                });

                // Style based on grading status and performance
                const statusCell = row.getCell(7);
                const gradeCell = row.getCell(5);
                const percentageCell = row.getCell(6);

                if (submission.grade) {
                    statusCell.fill = {
                        type: "pattern",
                        pattern: "solid",
                        fgColor: { argb: "FFE6F7E6" }, // Light green for graded
                    };

                    const percentageValue = percentage || 0;
                    if (percentageValue >= 90) {
                        gradeCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE6F7E6" } };
                        percentageCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE6F7E6" } };
                    } else if (percentageValue >= 70) {
                        gradeCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFF9E6" } };
                        percentageCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFF9E6" } };
                    } else {
                        gradeCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFE6E6" } };
                        percentageCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFE6E6" } };
                    }
                } else {
                    statusCell.fill = {
                        type: "pattern",
                        pattern: "solid",
                        fgColor: { argb: "FFFFF9E6" }, // Light yellow for pending
                    };
                }

                if (submission.status === "late") {
                    statusCell.fill = {
                        type: "pattern",
                        pattern: "solid",
                        fgColor: { argb: "FFFFF9E6" }, // Light yellow for late
                    };
                }
            });

            // Add statistics sheet
            const statsSheet = workbook.addWorksheet("Statistics");

            statsSheet.columns = [
                { header: "Metric", key: "metric", width: 25 },
                { header: "Value", key: "value", width: 20 },
            ];

            // Style stats header
            const statsHeader = statsSheet.getRow(1);
            statsHeader.values = ["Metric", "Value"];
            statsHeader.font = { bold: true, color: { argb: "FFFFFFFF" } };
            statsHeader.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FF10B981" },
            };
            statsHeader.alignment = {
                vertical: "middle",
                horizontal: "center",
            };

            const gradedSubmissions = assignment.submissions?.filter(s => s.grade !== null) || [];
            const grades = gradedSubmissions.map(s => parseFloat(s.grade));
            const highestGrade = grades.length > 0 ? Math.max(...grades) : 0;
            const lowestGrade = grades.length > 0 ? Math.min(...grades) : 0;

            const statsData = [
                ["Total Students", assignment.total_students || assignment.class?.students_count || 0],
                ["Total Submissions", assignment.submissions?.length || 0],
                ["Submission Rate", `${calculateSubmissionRate()}%`],
                ["Graded Submissions", gradedSubmissions.length],
                ["Ungraded Submissions", assignment.submissions?.filter(s => s.grade === null).length || 0],
                ["Late Submissions", assignment.submissions?.filter(s => s.status === "late").length || 0],
                ["Average Grade", calculateAverageGrade()],
                ["Highest Grade", highestGrade],
                ["Lowest Grade", lowestGrade],
                ["Grade Distribution", ""],
                ["A (90-100%)", gradedSubmissions.filter(s => getGradePercentage(s.grade) >= 90).length],
                ["B (80-89%)", gradedSubmissions.filter(s => getGradePercentage(s.grade) >= 80 && getGradePercentage(s.grade) < 90).length],
                ["C (70-79%)", gradedSubmissions.filter(s => getGradePercentage(s.grade) >= 70 && getGradePercentage(s.grade) < 80).length],
                ["D (60-69%)", gradedSubmissions.filter(s => getGradePercentage(s.grade) >= 60 && getGradePercentage(s.grade) < 70).length],
                ["F (Below 60%)", gradedSubmissions.filter(s => getGradePercentage(s.grade) < 60).length],
            ];

            statsData.forEach(([metric, value], index) => {
                const row = statsSheet.addRow([metric, value]);
                if (index === 0 || index === 3 || index === 6 || index === 9) {
                    row.getCell(1).font = { bold: true };
                    row.getCell(2).font = { bold: true };
                }
            });

            // Generate filename
            const filename = `assignment-grades-${assignment.title.replace(/\s+/g, '-')}-${new Date().getTime()}.xlsx`;

            // Save the workbook
            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });

            // Create download link
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();

            // Cleanup
            setTimeout(() => {
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
            }, 100);
        } catch (error) {
            console.error("Error generating Excel:", error);
            showErrorDialog(
                "Excel Generation Failed",
                "Error generating Excel report. Please try again or use PDF export instead."
            );
        } finally {
            setIsExporting(false);
        }
    };

    const clearFilters = () => {
        setSearchTerm("");
        setStatusFilter("all");
    };

    const hasActiveFilters = searchTerm || statusFilter !== "all";

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link
                                href={route(
                                    "teacher.assignments.show",
                                    assignment.id
                                )}
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Assignment
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Submissions - {assignment.title}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                {assignment.class?.name} •{" "}
                                {assignment.subject?.name || "No subject"}
                            </p>
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        {/* Header Export Dropdown */}
                        <div className="relative" ref={headerDropdownRef}>
                            <Button
                                variant="outline"
                                disabled={isExporting || filteredSubmissions.length === 0}
                                className="flex items-center gap-2"
                                onClick={() => setShowHeaderExportDropdown(!showHeaderExportDropdown)}
                            >
                                <Download className="w-4 h-4 mr-2" />
                                {isExporting ? "Exporting..." : "Export"}
                                <ChevronDown className="w-4 h-4 ml-1" />
                            </Button>

                            {/* Header Dropdown menu */}
                            {showHeaderExportDropdown && (
                                <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                                    <div className="py-1">
                                        <button
                                            onClick={exportToPDF}
                                            disabled={isExporting || filteredSubmissions.length === 0}
                                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FileText className="w-4 h-4 mr-2 text-red-500" />
                                            Export as PDF
                                        </button>
                                        <button
                                            onClick={exportToExcel}
                                            disabled={isExporting || filteredSubmissions.length === 0}
                                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <Sheet className="w-4 h-4 mr-2 text-green-500" />
                                            Export as Excel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {getNextUngradedSubmission() && (
                            <Button asChild>
                                <Link
                                    href={route(
                                        "teacher.assignments.submission.detail",
                                        {
                                            assignment: assignment.id,
                                            submission:
                                                getNextUngradedSubmission().id,
                                        }
                                    )}
                                >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Grade Next
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`Submissions - ${assignment.title}`} />

            {/* Confirmation Dialog */}
            <ConfirmationDialog
                open={dialogState.open}
                onOpenChange={(open) =>
                    setDialogState((prev) => ({ ...prev, open }))
                }
                title={dialogState.title}
                message={dialogState.message}
                variant={dialogState.variant}
                confirmText={dialogState.confirmText}
                cancelText={dialogState.cancelText}
                onConfirm={dialogState.onConfirm}
                isLoading={dialogState.isLoading}
            />

            {/* Export Info Banner */}
            {filteredSubmissions.length > 0 && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center">
                        <Download className="h-5 w-5 text-blue-600 mr-3" />
                        <div>
                            <h4 className="text-sm font-medium text-blue-800">
                                Export Grades & Submissions
                            </h4>
                            <p className="text-sm text-blue-700 mt-1">
                                Download detailed student submissions, grades, and comprehensive statistics in PDF or Excel format.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Submission Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Total Submissions
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {assignment.submissions?.length || 0}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    of{" "}
                                    {assignment.total_students ||
                                        assignment.class?.students_count ||
                                        0}{" "}
                                    students
                                </p>
                            </div>
                            <FileText className="h-8 w-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Graded
                                </p>
                                <p className="text-2xl font-bold text-green-600">
                                    {assignment.submissions?.filter(
                                        (s) => s.grade !== null
                                    ).length || 0}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {assignment.submissions?.length
                                        ? Math.round(
                                              (assignment.submissions.filter(
                                                  (s) => s.grade !== null
                                              ).length /
                                                  assignment.submissions
                                                      .length) *
                                                  100
                                          )
                                        : 0}
                                    % complete
                                </p>
                            </div>
                            <CheckCircle className="h-8 w-8 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Average Grade
                                </p>
                                <p className="text-2xl font-bold text-purple-600">
                                    {calculateAverageGrade()}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    / {assignment.total_marks}
                                </p>
                            </div>
                            <TrendingUp className="h-8 w-8 text-purple-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Late Submissions
                                </p>
                                <p className="text-2xl font-bold text-yellow-600">
                                    {assignment.submissions?.filter(
                                        (s) => s.status === "late"
                                    ).length || 0}
                                </p>
                            </div>
                            <Clock className="h-8 w-8 text-yellow-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Submission Rate
                                </p>
                                <p className="text-2xl font-bold text-cyan-600">
                                    {calculateSubmissionRate()}%
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    of class submitted
                                </p>
                            </div>
                            <FileText className="h-8 w-8 text-cyan-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search and Filters */}
            <Card className="mb-6">
                <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
                        <div className="flex-1 relative w-full">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                            <Input
                                placeholder="Search students by name or admission number..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                            <div className="flex items-center space-x-2">
                                <Filter className="w-4 h-4 text-muted-foreground" />
                                <select
                                    value={statusFilter}
                                    onChange={(e) =>
                                        setStatusFilter(e.target.value)
                                    }
                                    className="px-3 py-2 border border-border rounded-md bg-background text-foreground text-sm"
                                >
                                    <option value="all">All Status</option>
                                    <option value="ungraded">Ungraded</option>
                                    <option value="graded">Graded</option>
                                    <option value="late">Late</option>
                                </select>
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    onClick={clearFilters}
                                    disabled={!hasActiveFilters}
                                    className="flex-1 sm:flex-none"
                                >
                                    Clear Filters
                                </Button>
                            </div>
                        </div>
                    </div>

                    {hasActiveFilters && (
                        <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                            <span>
                                Showing {filteredSubmissions.length} of{" "}
                                {assignment.submissions?.length || 0}{" "}
                                submissions
                            </span>
                            {searchTerm && (
                                <Badge variant="secondary" className="text-xs">
                                    Search: "{searchTerm}"
                                </Badge>
                            )}
                            {statusFilter !== "all" && (
                                <Badge variant="secondary" className="text-xs">
                                    Status: {statusFilter}
                                </Badge>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Submissions Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        Student Submissions
                        <span className="text-muted-foreground font-normal">
                            ({filteredSubmissions.length})
                        </span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[300px]">
                                        Student
                                    </TableHead>
                                    <TableHead>Admission No.</TableHead>
                                    <TableHead>Submitted</TableHead>
                                    <TableHead className="text-center">
                                        Grade
                                    </TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredSubmissions.map((submission) => {
                                    const gradePercentage = getGradePercentage(
                                        submission.grade
                                    );
                                    return (
                                        <TableRow
                                            key={submission.id}
                                            className="hover:bg-muted/50 group"
                                        >
                                            <TableCell>
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                                                        <User className="h-5 w-5 text-foreground" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-medium text-foreground truncate">
                                                            {
                                                                submission
                                                                    .student
                                                                    .user
                                                                    .first_name
                                                            }{" "}
                                                            {
                                                                submission
                                                                    .student
                                                                    .user
                                                                    .last_name
                                                            }
                                                        </p>
                                                        <p className="text-sm text-muted-foreground truncate">
                                                            {
                                                                submission
                                                                    .student
                                                                    .user.email
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-mono text-sm">
                                                {
                                                    submission.student
                                                        .admission_number
                                                }
                                            </TableCell>
                                            <TableCell>
                                                <div className="space-y-1">
                                                    <div className="flex items-center space-x-2">
                                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                                        <span className="text-sm">
                                                            {formatDate(
                                                                submission.submitted_at
                                                            )}
                                                        </span>
                                                    </div>
                                                    {submission.status ===
                                                        "late" && (
                                                        <Badge
                                                            variant="outline"
                                                            className="bg-yellow-100 text-yellow-800 border-yellow-200 text-xs"
                                                        >
                                                            Late
                                                        </Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-center">
                                                {submission.grade !== null ? (
                                                    <div className="space-y-1">
                                                        <span
                                                            className={`text-lg ${getGradeColor(
                                                                submission.grade
                                                            )}`}
                                                        >
                                                            {submission.grade}
                                                        </span>
                                                        <div className="text-xs text-muted-foreground">
                                                            /{" "}
                                                            {
                                                                assignment.total_marks
                                                            }
                                                        </div>
                                                        {gradePercentage && (
                                                            <Badge
                                                                variant="outline"
                                                                className="text-xs"
                                                            >
                                                                {
                                                                    gradePercentage
                                                                }
                                                                %
                                                            </Badge>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-muted-foreground italic">
                                                        Not graded
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={`flex items-center gap-1 w-fit ${getStatusColor(
                                                        submission
                                                    )}`}
                                                >
                                                    {getStatusIcon(submission)}
                                                    {getStatusText(submission)}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end space-x-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        asChild
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <Link
                                                            href={route(
                                                                "teacher.assignments.submission.detail",
                                                                {
                                                                    assignment:
                                                                        assignment.id,
                                                                    submission:
                                                                        submission.id,
                                                                }
                                                            )}
                                                        >
                                                            <Eye className="h-4 w-4 mr-2" />
                                                            {submission.grade !==
                                                            null
                                                                ? "Review"
                                                                : "Grade"}
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>

                    {filteredSubmissions.length === 0 && (
                        <div className="text-center py-12">
                            <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-medium text-foreground mb-2">
                                {hasActiveFilters
                                    ? "No submissions match your filters"
                                    : "No submissions yet"}
                            </h3>
                            <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                                {hasActiveFilters
                                    ? "Try adjusting your search terms or filters to see more results."
                                    : "Students haven't submitted their work yet. They will appear here once they submit."}
                            </p>
                            {hasActiveFilters && (
                                <Button
                                    variant="outline"
                                    onClick={clearFilters}
                                >
                                    Clear All Filters
                                </Button>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Grading Progress & Quick Actions */}
            {assignment.submissions && assignment.submissions.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm flex items-center gap-2">
                                <TrendingUp className="w-4 h-4" />
                                Grading Progress
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm text-muted-foreground mb-2">
                                        <span>Overall Progress</span>
                                        <span>
                                            {
                                                assignment.submissions.filter(
                                                    (s) => s.grade !== null
                                                ).length
                                            }{" "}
                                            / {assignment.submissions.length}{" "}
                                            graded
                                        </span>
                                    </div>
                                    <div className="w-full bg-muted rounded-full h-3">
                                        <div
                                            className="h-3 rounded-full bg-green-500 transition-all duration-500"
                                            style={{
                                                width: `${
                                                    (assignment.submissions.filter(
                                                        (s) => s.grade !== null
                                                    ).length /
                                                        assignment.submissions
                                                            .length) *
                                                    100
                                                }%`,
                                            }}
                                        ></div>
                                    </div>
                                </div>

                                <div className="flex justify-center">
                                    {getNextUngradedSubmission() ? (
                                        <Button asChild className="w-full">
                                            <Link
                                                href={route(
                                                    "teacher.assignments.submission.detail",
                                                    {
                                                        assignment:
                                                            assignment.id,
                                                        submission:
                                                            getNextUngradedSubmission()
                                                                .id,
                                                    }
                                                )}
                                            >
                                                <CheckCircle className="w-4 h-4 mr-2" />
                                                Grade Next Submission
                                                <Badge
                                                    variant="secondary"
                                                    className="ml-2"
                                                >
                                                    {
                                                        assignment.submissions.filter(
                                                            (s) =>
                                                                s.grade === null
                                                        ).length
                                                    }{" "}
                                                    left
                                                </Badge>
                                            </Link>
                                        </Button>
                                    ) : (
                                        <div className="text-center w-full py-2">
                                            <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                                            <p className="text-green-600 font-medium">
                                                All submissions graded!
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">
                                Quick Actions
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {/* Quick Actions Export Dropdown */}
                            <div className="relative" ref={quickActionsDropdownRef}>
                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                    onClick={() => setShowQuickActionsExportDropdown(!showQuickActionsExportDropdown)}
                                    disabled={isExporting || filteredSubmissions.length === 0}
                                >
                                    <Download className="w-4 h-4 mr-2" />
                                    {isExporting ? "Exporting..." : "Export All Grades"}
                                    <ChevronDown className="w-4 h-4 ml-1" />
                                </Button>

                                {/* Quick Actions Dropdown Menu */}
                                {showQuickActionsExportDropdown && (
                                    <div className="absolute left-0 right-0 mt-1 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                                        <div className="py-1">
                                            <button
                                                onClick={exportToPDF}
                                                disabled={isExporting || filteredSubmissions.length === 0}
                                                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <FileText className="w-4 h-4 mr-2 text-red-500" />
                                                Export as PDF
                                            </button>
                                            <button
                                                onClick={exportToExcel}
                                                disabled={isExporting || filteredSubmissions.length === 0}
                                                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <Sheet className="w-4 h-4 mr-2 text-green-500" />
                                                Export as Excel
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                asChild
                            >
                                <Link
                                    href={route(
                                        "teacher.assignments.show",
                                        assignment.id
                                    )}
                                >
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Back to Assignment
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}
        </TeacherLayout>
    );
}
