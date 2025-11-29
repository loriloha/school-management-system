import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import {
    FileText,
    Calendar,
    Users,
    BookOpen,
    ArrowLeft,
    BarChart3,
    Edit,
    Clock,
    AlertTriangle,
    CheckCircle,
    Mail,
    Download,
    Sheet,
    ChevronDown,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";

export default function AssignmentShow({ assignment }) {
    const [isExporting, setIsExporting] = useState(false);
    const [showExportDropdown, setShowExportDropdown] = useState(false);
    const [showQuickActionsDropdown, setShowQuickActionsDropdown] = useState(false);
    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });
    const dropdownRef = useRef(null);
    const quickActionsDropdownRef = useRef(null);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowExportDropdown(false);
            }
            if (quickActionsDropdownRef.current && !quickActionsDropdownRef.current.contains(event.target)) {
                setShowQuickActionsDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const isOverdue = () => {
        return new Date(assignment.due_date) < new Date();
    };

    const getStatusColor = () => {
        switch (assignment.status) {
            case "draft":
                return "bg-gray-100 text-gray-800 border-gray-200";
            case "closed":
                return "bg-blue-100 text-blue-800 border-blue-200";
            case "published":
                return isOverdue()
                    ? "bg-red-100 text-red-800 border-red-200"
                    : "bg-green-100 text-green-800 border-green-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    const getStatusText = () => {
        switch (assignment.status) {
            case "draft":
                return "Draft";
            case "closed":
                return "Closed";
            case "published":
                return isOverdue() ? "Overdue" : "Active";
            default:
                return assignment.status;
        }
    };

    const getStatusIcon = () => {
        switch (assignment.status) {
            case "draft":
                return <Clock className="w-4 h-4" />;
            case "closed":
                return <CheckCircle className="w-4 h-4" />;
            case "published":
                return isOverdue() ? (
                    <AlertTriangle className="w-4 h-4" />
                ) : (
                    <CheckCircle className="w-4 h-4" />
                );
            default:
                return <Clock className="w-4 h-4" />;
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // FIXED: Consistent calculation functions
    const getTotalStudents = () => {
        return (
            assignment.total_students || assignment.class?.students_count || 0
        );
    };

    const getSubmittedCount = () => {
        return assignment.submissions_count || 0;
    };

    const getGradedCount = () => {
        return assignment.graded_count || 0;
    };

    const getNotSubmittedCount = () => {
        const totalStudents = getTotalStudents();
        const submittedCount = getSubmittedCount();
        return Math.max(0, totalStudents - submittedCount);
    };

    const calculateSubmissionRate = () => {
        const totalStudents = getTotalStudents();
        const submittedCount = getSubmittedCount();

        if (!totalStudents || totalStudents === 0) return 0;
        return Math.round((submittedCount / totalStudents) * 100);
    };

    const calculateGradingProgress = () => {
        const submittedCount = getSubmittedCount();
        const gradedCount = getGradedCount();

        if (!submittedCount || submittedCount === 0) return 0;
        return Math.round((gradedCount / submittedCount) * 100);
    };

    const getPendingGradingCount = () => {
        const submittedCount = getSubmittedCount();
        const gradedCount = getGradedCount();
        return Math.max(0, submittedCount - gradedCount);
    };

    const handleSendReminder = () => {
        if (confirm("Send reminder to all students about this assignment?")) {
            // Implement reminder logic here
            console.log("Sending reminders...");
        }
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

    // Export to PDF function
    const exportToPDF = async () => {
        setIsExporting(true);
        setShowExportDropdown(false);
        setShowQuickActionsDropdown(false);
        try {
            // Import jsPDF and autotable
            const { jsPDF } = await import("jspdf");
            const autoTable = await import("jspdf-autotable");

            // Initialize jsPDF
            const doc = new jsPDF();

            // Add header
            doc.setFontSize(20);
            doc.setTextColor(40, 40, 40);
            doc.text("Assignment Submissions Report", 105, 15, { align: "center" });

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
                ["Due Date", formatDate(assignment.due_date)],
                ["Total Marks", assignment.total_marks.toString()],
                ["Status", getStatusText()],
                ["Total Students", getTotalStudents().toString()],
                ["Submissions", `${getSubmittedCount()} (${calculateSubmissionRate()}%)`],
                ["Graded", `${getGradedCount()} (${calculateGradingProgress()}%)`],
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

            // Add submissions data if available
            if (assignment.recent_submissions && assignment.recent_submissions.length > 0) {
                const submissionsStartY = doc.lastAutoTable.finalY + 15;
                doc.setFontSize(14);
                doc.setTextColor(40, 40, 40);
                doc.text("Recent Submissions", 14, submissionsStartY);

                const submissionsData = assignment.recent_submissions.map((submission, index) => [
                    (index + 1).toString(),
                    submission.student?.user?.name || submission.student_name || "Unknown Student",
                    submission.submitted_at ? formatDate(submission.submitted_at) : "Not submitted",
                    submission.grade ? `${submission.grade}/${assignment.total_marks}` : "Pending",
                    submission.status || "Not graded"
                ]);

                autoTable.default(doc, {
                    startY: submissionsStartY + 5,
                    head: [["#", "Student Name", "Submitted At", "Grade", "Status"]],
                    body: submissionsData,
                    theme: "grid",
                    headStyles: { fillColor: [59, 130, 246] },
                    styles: { fontSize: 8, cellPadding: 2 },
                    margin: { left: 14, right: 14 },
                });
            }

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
                `assignment-${assignment.title.replace(/\s+/g, '-')}-submissions-${new Date().getTime()}.pdf`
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
        setShowExportDropdown(false);
        setShowQuickActionsDropdown(false);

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
                ["Due Date", formatDate(assignment.due_date)],
                ["Total Marks", assignment.total_marks],
                ["Status", getStatusText()],
                ["Total Students", getTotalStudents()],
                ["Submissions", getSubmittedCount()],
                ["Submission Rate", `${calculateSubmissionRate()}%`],
                ["Graded", getGradedCount()],
                ["Grading Progress", `${calculateGradingProgress()}%`],
                ["Pending Grading", getPendingGradingCount()],
                ["Not Submitted", getNotSubmittedCount()],
                ["Created Date", formatDate(assignment.created_at)],
            ];

            assignmentData.forEach(([property, value], index) => {
                const row = summarySheet.addRow([property, value]);
                if (index === 0 || index === 5 || index === 9 || index === 11) {
                    row.getCell(1).font = { bold: true };
                    row.getCell(2).font = { bold: true };
                }
            });

            // Add submissions sheet if there are submissions
            if (assignment.recent_submissions && assignment.recent_submissions.length > 0) {
                const submissionsSheet = workbook.addWorksheet("Submissions");

                // Set column widths and headers for submissions
                submissionsSheet.columns = [
                    { header: "Student Name", key: "studentName", width: 25 },
                    { header: "Submitted At", key: "submittedAt", width: 20 },
                    { header: "Grade", key: "grade", width: 10 },
                    { header: "Status", key: "status", width: 15 },
                    { header: "Feedback", key: "feedback", width: 30 },
                ];

                // Style submissions header
                const submissionsHeader = submissionsSheet.getRow(1);
                submissionsHeader.values = ["Student Name", "Submitted At", "Grade", "Status", "Feedback"];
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
                assignment.recent_submissions.forEach((submission) => {
                    const row = submissionsSheet.addRow({
                        studentName: submission.student?.user?.name || submission.student_name || "Unknown Student",
                        submittedAt: submission.submitted_at ? formatDate(submission.submitted_at) : "Not submitted",
                        grade: submission.grade ? `${submission.grade}/${assignment.total_marks}` : "Pending",
                        status: submission.status || "Not graded",
                        feedback: submission.feedback || "No feedback"
                    });

                    // Style based on grading status
                    const statusCell = row.getCell(4);
                    if (submission.grade) {
                        statusCell.fill = {
                            type: "pattern",
                            pattern: "solid",
                            fgColor: { argb: "FFE6F7E6" }, // Light green for graded
                        };
                    } else {
                        statusCell.fill = {
                            type: "pattern",
                            pattern: "solid",
                            fgColor: { argb: "FFFFF9E6" }, // Light yellow for pending
                        };
                    }
                });
            }

            // Generate filename
            const filename = `assignment-${assignment.title.replace(/\s+/g, '-')}-submissions-${new Date().getTime()}.xlsx`;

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

    // Use the getter functions for consistent data
    const totalStudents = getTotalStudents();
    const submittedCount = getSubmittedCount();
    const gradedCount = getGradedCount();
    const notSubmittedCount = getNotSubmittedCount();
    const pendingGradingCount = getPendingGradingCount();
    const submissionRate = calculateSubmissionRate();
    const gradingProgress = calculateGradingProgress();

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("teacher.assignments.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Assignments
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                {assignment.title}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                {assignment.class?.name} •{" "}
                                {assignment.subject?.name || "No subject"}
                            </p>
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        {/* Export Dropdown */}
                        <div className="relative" ref={dropdownRef}>
                            <Button
                                variant="outline"
                                disabled={isExporting}
                                className="flex items-center gap-2"
                                onClick={() => setShowExportDropdown(!showExportDropdown)}
                            >
                                <Download className="w-4 h-4 mr-2" />
                                {isExporting ? "Exporting..." : "Export"}
                                <ChevronDown className="w-4 h-4 ml-1" />
                            </Button>

                            {/* Dropdown menu */}
                            {showExportDropdown && (
                                <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                                    <div className="py-1">
                                        <button
                                            onClick={exportToPDF}
                                            disabled={isExporting}
                                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FileText className="w-4 h-4 mr-2 text-red-500" />
                                            Export as PDF
                                        </button>
                                        <button
                                            onClick={exportToExcel}
                                            disabled={isExporting}
                                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <Sheet className="w-4 h-4 mr-2 text-green-500" />
                                            Export as Excel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <Button variant="outline" size="sm" asChild>
                            <Link
                                href={route(
                                    "teacher.assignments.edit",
                                    assignment.id
                                )}
                            >
                                <Edit className="w-4 h-4 mr-2" />
                                Edit
                            </Link>
                        </Button>
                        {submittedCount > 0 && (
                            <Button variant="default" size="sm" asChild>
                                <Link
                                    href={route(
                                        "teacher.assignments.submissions",
                                        assignment.id
                                    )}
                                >
                                    <BarChart3 className="w-4 h-4 mr-2" />
                                    Grade Submissions ({submittedCount})
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={assignment.title} />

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
            {submittedCount > 0 && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center">
                        <Download className="h-5 w-5 text-blue-600 mr-3" />
                        <div>
                            <h4 className="text-sm font-medium text-blue-800">
                                Export Assignment Data
                            </h4>
                            <p className="text-sm text-blue-700 mt-1">
                                Download assignment details and submission data in PDF or Excel format for record keeping and analysis.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Assignment Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Assignment Information */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="w-5 h-5" />
                                Assignment Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div>
                                <h3 className="text-lg font-semibold text-foreground mb-3">
                                    {assignment.title}
                                </h3>
                                <div className="prose prose-sm max-w-none">
                                    <p className="text-foreground whitespace-pre-wrap leading-relaxed">
                                        {assignment.description}
                                    </p>
                                </div>
                            </div>

                            {assignment.instructions && (
                                <div>
                                    <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                                        <BookOpen className="w-4 h-4" />
                                        Instructions for Students
                                    </h4>
                                    <div className="bg-muted/30 p-4 rounded-lg border">
                                        <p className="text-foreground whitespace-pre-wrap leading-relaxed">
                                            {assignment.instructions}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Submission Statistics */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BarChart3 className="w-5 h-5" />
                                Submission Statistics
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mb-6">
                                <div className="space-y-1">
                                    <div className="text-2xl font-bold text-foreground">
                                        {submittedCount}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Submitted
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <div className="text-2xl font-bold text-amber-600">
                                        {notSubmittedCount}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Not Submitted
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <div className="text-2xl font-bold text-green-600">
                                        {gradedCount}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Graded
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {submissionRate}%
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Submission Rate
                                    </p>
                                </div>
                            </div>

                            {/* Progress Bars */}
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm text-muted-foreground mb-2">
                                        <span className="flex items-center gap-1">
                                            <Users className="w-4 h-4" />
                                            Submission Progress
                                        </span>
                                        <span>{submissionRate}%</span>
                                    </div>
                                    <div className="w-full bg-muted rounded-full h-3">
                                        <div
                                            className="h-3 rounded-full bg-blue-500 transition-all duration-500"
                                            style={{
                                                width: `${submissionRate}%`,
                                            }}
                                        ></div>
                                    </div>
                                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                                        <span>{submittedCount} submitted</span>
                                        <span>
                                            {totalStudents} total students
                                        </span>
                                    </div>
                                </div>

                                {submittedCount > 0 && (
                                    <div>
                                        <div className="flex justify-between text-sm text-muted-foreground mb-2">
                                            <span className="flex items-center gap-1">
                                                <CheckCircle className="w-4 h-4" />
                                                Grading Progress
                                            </span>
                                            <span>{gradingProgress}%</span>
                                        </div>
                                        <div className="w-full bg-muted rounded-full h-3">
                                            <div
                                                className="h-3 rounded-full bg-green-500 transition-all duration-500"
                                                style={{
                                                    width: `${gradingProgress}%`,
                                                }}
                                            ></div>
                                        </div>
                                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                                            <span>{gradedCount} graded</span>
                                            <span>
                                                {pendingGradingCount} to grade
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column - Sidebar Information */}
                <div className="space-y-6">
                    {/* Assignment Details */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="w-5 h-5" />
                                Assignment Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Status
                                </span>
                                <Badge
                                    variant="outline"
                                    className={`flex items-center gap-1 ${getStatusColor()}`}
                                >
                                    {getStatusIcon()}
                                    {getStatusText()}
                                </Badge>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Class
                                </span>
                                <Badge variant="outline">
                                    {assignment.class?.name}
                                    {assignment.class?.section &&
                                        ` - ${assignment.class.section}`}
                                </Badge>
                            </div>

                            {assignment.subject && (
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">
                                        Subject
                                    </span>
                                    <Badge variant="secondary">
                                        {assignment.subject.name}
                                    </Badge>
                                </div>
                            )}

                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Total Marks
                                </span>
                                <span className="font-medium">
                                    {assignment.total_marks}
                                </span>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Due Date
                                </span>
                                <div className="text-right">
                                    <span
                                        className={`font-medium ${
                                            isOverdue()
                                                ? "text-red-600"
                                                : "text-foreground"
                                        }`}
                                    >
                                        {formatDate(assignment.due_date)}
                                    </span>
                                    {isOverdue() && (
                                        <p className="text-xs text-red-600 mt-1">
                                            Past due date
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Total Students
                                </span>
                                <span className="font-medium">
                                    {totalStudents}
                                </span>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Created
                                </span>
                                <span className="text-sm">
                                    {formatDate(assignment.created_at)}
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Actions */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="w-5 h-5" />
                                Quick Actions
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {submittedCount > 0 ? (
                                <Button
                                    className="w-full justify-start"
                                    asChild
                                >
                                    <Link
                                        href={route(
                                            "teacher.assignments.submissions",
                                            assignment.id
                                        )}
                                    >
                                        <BarChart3 className="w-4 h-4 mr-2" />
                                        Grade Submissions
                                        {pendingGradingCount > 0 && (
                                            <Badge
                                                variant="destructive"
                                                className="ml-2"
                                            >
                                                {pendingGradingCount} to grade
                                            </Badge>
                                        )}
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    className="w-full justify-start"
                                    disabled
                                    variant="outline"
                                >
                                    <BarChart3 className="w-4 h-4 mr-2" />
                                    No Submissions Yet
                                </Button>
                            )}

                            <div className="grid grid-cols-2 gap-2">
                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                    asChild
                                >
                                    <Link
                                        href={route(
                                            "teacher.assignments.edit",
                                            assignment.id
                                        )}
                                    >
                                        <Edit className="w-4 h-4 mr-2" />
                                        Edit
                                    </Link>
                                </Button>

                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                    onClick={handleSendReminder}
                                    disabled={assignment.status === "draft"}
                                >
                                    <Mail className="w-4 h-4 mr-2" />
                                    Remind
                                </Button>
                            </div>

                            {submittedCount > 0 && (
                                <div className="relative" ref={quickActionsDropdownRef}>
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start"
                                        onClick={() => setShowQuickActionsDropdown(!showQuickActionsDropdown)}
                                        disabled={isExporting}
                                    >
                                        <Download className="w-4 h-4 mr-2" />
                                        {isExporting ? "Exporting..." : "Export Submissions"}
                                        <ChevronDown className="w-4 h-4 ml-1" />
                                    </Button>

                                    {/* Quick Actions Dropdown Menu */}
                                    {showQuickActionsDropdown && (
                                        <div className="absolute left-0 right-0 mt-1 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                                            <div className="py-1">
                                                <button
                                                    onClick={exportToPDF}
                                                    disabled={isExporting}
                                                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    <FileText className="w-4 h-4 mr-2 text-red-500" />
                                                    Export as PDF
                                                </button>
                                                <button
                                                    onClick={exportToExcel}
                                                    disabled={isExporting}
                                                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    <Sheet className="w-4 h-4 mr-2 text-green-500" />
                                                    Export as Excel
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Recent Activity */}
                    {assignment.recent_submissions &&
                        assignment.recent_submissions.length > 0 && (
                            <Card className="bg-card border-border">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-sm">
                                        <Users className="w-4 h-4" />
                                        Recent Submissions
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {assignment.recent_submissions
                                        .slice(0, 5)
                                        .map((submission) => (
                                            <div
                                                key={submission.id}
                                                className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-medium text-foreground truncate">
                                                        {submission.student
                                                            ?.user?.name ||
                                                            submission.student_name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {formatDate(
                                                            submission.submitted_at
                                                        )}
                                                    </p>
                                                </div>
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        submission.grade
                                                            ? "bg-green-100 text-green-800 border-green-200"
                                                            : "bg-yellow-100 text-yellow-800 border-yellow-200"
                                                    }
                                                >
                                                    {submission.grade
                                                        ? `${submission.grade}/${assignment.total_marks}`
                                                        : "Pending"}
                                                </Badge>
                                            </div>
                                        ))}
                                    {assignment.recent_submissions.length >
                                        5 && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="w-full"
                                            asChild
                                        >
                                            <Link
                                                href={route(
                                                    "teacher.assignments.submissions",
                                                    assignment.id
                                                )}
                                            >
                                                View all submissions
                                            </Link>
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                </div>
            </div>
        </TeacherLayout>
    );
}
