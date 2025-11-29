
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
    Calendar,
    Search,
    Download,
    Eye,
    ArrowLeft,
    Users,
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
    FileText,
    Sheet,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";

// Custom debounce hook
function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}

export default function AttendanceHistory({
    attendance,
    filters,
    classes,
    class: classDetail,
    studentDetails,
}) {
    // Safe defaults for all props
    const safeAttendance = attendance || { data: [], total: 0, links: [] };
    const safeFilters = filters || {};
    const safeClasses = classes || [];
    const safeClassDetail = classDetail || null;
    const safeStudentDetails = studentDetails || [];

    const [searchTerm, setSearchTerm] = useState(safeFilters.search || "");
    const [selectedClass, setSelectedClass] = useState(
        safeFilters.class_id || ""
    );
    const [selectedDate, setSelectedDate] = useState(safeFilters.date || "");
    const [isExporting, setIsExporting] = useState(false);
    const [showExportDropdown, setShowExportDropdown] = useState(false);
    const dropdownRef = useRef(null);
    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });

    // Use debounced values for real-time filtering
    const debouncedSearchTerm = useDebounce(searchTerm, 500);
    const debouncedSelectedClass = useDebounce(selectedClass, 300);
    const debouncedSelectedDate = useDebounce(selectedDate, 300);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setShowExportDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    // Real-time filter effect
    useEffect(() => {
        const filterParams = {
            search: debouncedSearchTerm,
            class_id: debouncedSelectedClass,
            date: debouncedSelectedDate,
        };

        // Only trigger if at least one filter has a value or we're clearing filters
        if (
            debouncedSearchTerm ||
            debouncedSelectedClass ||
            debouncedSelectedDate ||
            (!debouncedSearchTerm &&
                !debouncedSelectedClass &&
                !debouncedSelectedDate)
        ) {
            // If we're viewing a specific class history, use that class ID
            if (safeClassDetail?.id) {
                router.get(
                    route("teacher.attendance.history", {
                        class: safeClassDetail.id,
                    }),
                    filterParams,
                    {
                        preserveState: true,
                        replace: true,
                    }
                );
            } else {
                // Use the all-history route for viewing all classes
                router.get(
                    route("teacher.attendance.all-history"),
                    filterParams,
                    {
                        preserveState: true,
                        replace: true,
                    }
                );
            }
        }
    }, [
        debouncedSearchTerm,
        debouncedSelectedClass,
        debouncedSelectedDate,
        safeClassDetail,
    ]);

    const clearFilters = () => {
        setSearchTerm("");
        setSelectedClass("");
        setSelectedDate("");
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "present":
                return "bg-green-100 text-green-800 border-green-200";
            case "absent":
                return "bg-red-100 text-red-800 border-red-200";
            case "late":
                return "bg-yellow-100 text-yellow-800 border-yellow-200";
            case "excused":
                return "bg-blue-100 text-blue-800 border-blue-200";
            case "half_day":
                return "bg-orange-100 text-orange-800 border-orange-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "present":
                return <CheckCircle className="h-4 w-4" />;
            case "absent":
                return <XCircle className="h-4 w-4" />;
            case "late":
                return <Clock className="h-4 w-4" />;
            case "excused":
                return <AlertCircle className="h-4 w-4" />;
            case "half_day":
                return <Clock className="h-4 w-4" />;
            default:
                return <AlertCircle className="h-4 w-4" />;
        }
    };

    const getAttendanceRateColor = (rate) => {
        if (rate >= 90) return "text-green-600";
        if (rate >= 80) return "text-blue-600";
        if (rate >= 70) return "text-yellow-600";
        return "text-red-600";
    };

    // Safe data access
    const attendanceData = safeAttendance?.data || [];
    const totalRecords = safeAttendance?.total || 0;
    const paginationLinks = safeAttendance?.links || [];
    const hasRecords = attendanceData.length > 0;
    const hasPagination = paginationLinks.length > 3;
    const showingFrom = safeAttendance?.from || 0;
    const showingTo = safeAttendance?.to || 0;

    // Get first class for "Mark Today's" button if classes exist
    const firstClass = safeClasses.length > 0 ? safeClasses[0] : null;
    const markTodayRoute = firstClass
        ? route("teacher.attendance.today", { class: firstClass.id })
        : "#";

    // Header title based on context
    const headerTitle = safeClassDetail
        ? `Attendance History - ${safeClassDetail.name}`
        : "Attendance History";

    const headerDescription = safeClassDetail
        ? `View attendance records for ${safeClassDetail.name}`
        : "View and filter attendance records across all classes";

    // Generate unique keys for table rows
    const getRecordKey = (record) => {
        return `${record.date}-${
            record.class_id || record.class?.id || "unknown"
        }`;
    };

    // Get the correct route for "View Details" button
    const getViewDetailsRoute = (record) => {
        const classId = record.class_id || record.class?.id;
        const date = record.date;
        if (classId && date) {
            return route("teacher.attendance.history", { class: classId, date: date });
        }
        return "#";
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

    // Check if we should export detailed student data
    const shouldExportDetailedData = () => {
        return safeClassDetail && safeStudentDetails.length > 0;
    };

    // Export to PDF function
    const exportToPDF = async () => {
        setIsExporting(true);
        setShowExportDropdown(false);
        try {
            // Import jsPDF and autotable
            const { jsPDF } = await import("jspdf");
            const autoTable = await import("jspdf-autotable");

            // Initialize jsPDF
            const doc = new jsPDF();

            // Add header
            doc.setFontSize(20);
            doc.setTextColor(40, 40, 40);
            doc.text("Attendance History Report", 105, 15, { align: "center" });

            doc.setFontSize(12);
            doc.setTextColor(100, 100, 100);
            doc.text(
                `Generated on: ${new Date().toLocaleDateString()}`,
                105,
                22,
                { align: "center" }
            );

            // Add context information
            if (safeClassDetail) {
                doc.text(`Class: ${safeClassDetail.name}`, 105, 28, { align: "center" });
            }
            if (selectedDate) {
                doc.text(`Date: ${new Date(selectedDate).toLocaleDateString()}`, 105, 34, { align: "center" });
            }

            // Summary section
            doc.setFontSize(14);
            doc.setTextColor(40, 40, 40);
            doc.text("Summary", 14, 45);

            doc.setFontSize(10);
            const summaryData = [
                ["Total Records", totalRecords.toString()],
                ["Date Range", `${attendanceData.length > 0 ? new Date(attendanceData[attendanceData.length - 1].date).toLocaleDateString() : 'N/A'} - ${attendanceData.length > 0 ? new Date(attendanceData[0].date).toLocaleDateString() : 'N/A'}`],
                ["Average Attendance Rate", `${calculateStatistics().averageRate}%`],
                ["Total Present", calculateStatistics().totalPresent.toString()],
                ["Total Absent", calculateStatistics().totalAbsent.toString()],
                ["Total Late", calculateStatistics().totalLate.toString()],
            ];

            // Use autoTable function directly
            autoTable.default(doc, {
                startY: 50,
                head: [["Metric", "Value"]],
                body: summaryData,
                theme: "grid",
                headStyles: { fillColor: [59, 130, 246] },
                styles: { fontSize: 10, cellPadding: 3 },
                margin: { left: 14, right: 14 },
            });

            if (shouldExportDetailedData()) {
                // Export detailed student data for specific class
                const detailedStartY = doc.lastAutoTable.finalY + 15;
                doc.setFontSize(14);
                doc.setTextColor(40, 40, 40);
                doc.text("Detailed Student Attendance", 14, detailedStartY);

                const detailedData = safeStudentDetails.map((student) => [
                    student.admission_number || 'N/A',
                    student.name || 'Unknown Student',
                    student.attendance_date ? new Date(student.attendance_date).toLocaleDateString() : 'No date',
                    student.status ? student.status.charAt(0).toUpperCase() + student.status.slice(1) : 'Not Marked',
                    student.remarks || '-'
                ]);

                autoTable.default(doc, {
                    startY: detailedStartY + 5,
                    head: [["Admission No", "Student Name", "Date", "Status", "Remarks"]],
                    body: detailedData,
                    theme: "grid",
                    headStyles: { fillColor: [59, 130, 246] },
                    styles: { fontSize: 8, cellPadding: 2 },
                    margin: { left: 14, right: 14 },
                });
            } else {
                // Export summary data for all classes
                const tableStartY = doc.lastAutoTable.finalY + 15;
                doc.setFontSize(14);
                doc.setTextColor(40, 40, 40);
                doc.text("Attendance Records", 14, tableStartY);

                const tableData = attendanceData.map((record) => {
                    const totalStudents = record.total_students || record.total || 1;
                    const presentCount = record.present || 0;
                    const attendanceRate = Math.round((presentCount / totalStudents) * 100);

                    return [
                        record.date ? new Date(record.date).toLocaleDateString() : 'No date',
                        !safeClassDetail ? (record.class_name || record.class?.name || "Unknown Class") : safeClassDetail.name,
                        presentCount.toString(),
                        (record.absent || 0).toString(),
                        (record.late || 0).toString(),
                        (record.excused || 0).toString(),
                        (record.half_day || 0).toString(),
                        `${attendanceRate}%`,
                        attendanceRate >= 90 ? "Excellent" :
                        attendanceRate >= 80 ? "Good" :
                        attendanceRate >= 70 ? "Fair" : "Poor"
                    ];
                });

                const headers = [
                    "Date",
                    ...(!safeClassDetail ? ["Class"] : []),
                    "Present",
                    "Absent",
                    "Late",
                    "Excused",
                    "Half Day",
                    "Rate",
                    "Status"
                ];

                autoTable.default(doc, {
                    startY: tableStartY + 5,
                    head: [headers],
                    body: tableData,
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
                `attendance-history-${safeClassDetail ? safeClassDetail.name.replace(/\s+/g, '-') : 'all-classes'}-${new Date().getTime()}.pdf`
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

    // Export to Excel function using exceljs
    const exportToExcel = async () => {
        setIsExporting(true);
        setShowExportDropdown(false);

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

            if (shouldExportDetailedData()) {
                // Add detailed student worksheet for specific class
                const detailedWorksheet = workbook.addWorksheet("Student Attendance Details");

                // Set column widths and headers for detailed data
                const detailedColumns = [
                    { header: "Admission Number", key: "admissionNumber", width: 18 },
                    { header: "Student Name", key: "studentName", width: 25 },
                    { header: "Date", key: "date", width: 15 },
                    { header: "Status", key: "status", width: 12 },
                    { header: "Remarks", key: "remarks", width: 20 },
                ];

                detailedWorksheet.columns = detailedColumns;

                // Add headers with styling
                const detailedHeaderRow = detailedWorksheet.getRow(1);
                detailedHeaderRow.values = detailedColumns.map(col => col.header);
                detailedHeaderRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
                detailedHeaderRow.fill = {
                    type: "pattern",
                    pattern: "solid",
                    fgColor: { argb: "FF3B82F6" },
                };
                detailedHeaderRow.alignment = { vertical: "middle", horizontal: "center" };

                // Add detailed data rows
                safeStudentDetails.forEach((student) => {
                    const row = detailedWorksheet.addRow({
                        admissionNumber: student.admission_number || 'N/A',
                        studentName: student.name || 'Unknown Student',
                        date: student.attendance_date ? new Date(student.attendance_date).toLocaleDateString() : 'No date',
                        status: student.status ? student.status.charAt(0).toUpperCase() + student.status.slice(1) : 'Not Marked',
                        remarks: student.remarks || '-'
                    });

                    // Style based on status
                    const statusCell = row.getCell(4);
                    switch (student.status) {
                        case 'present':
                            statusCell.fill = {
                                type: "pattern",
                                pattern: "solid",
                                fgColor: { argb: "FFE6F7E6" }, // Light green
                            };
                            break;
                        case 'absent':
                            statusCell.fill = {
                                type: "pattern",
                                pattern: "solid",
                                fgColor: { argb: "FFFFE6E6" }, // Light red
                            };
                            break;
                        case 'late':
                            statusCell.fill = {
                                type: "pattern",
                                pattern: "solid",
                                fgColor: { argb: "FFFFF9E6" }, // Light yellow
                            };
                            break;
                        case 'excused':
                            statusCell.fill = {
                                type: "pattern",
                                pattern: "solid",
                                fgColor: { argb: "FFE6F3FF" }, // Light blue
                            };
                            break;
                        case 'half_day':
                            statusCell.fill = {
                                type: "pattern",
                                pattern: "solid",
                                fgColor: { argb: "FFFFF0E6" }, // Light orange
                            };
                            break;
                    }
                });
            }

            // Add main worksheet (summary data)
            const worksheet = workbook.addWorksheet("Attendance Summary");

            // Set column widths and headers
            const columns = [
                { header: "Date", key: "date", width: 15 },
                ...(!safeClassDetail ? [{ header: "Class", key: "className", width: 25 }] : []),
                { header: "Present", key: "present", width: 10 },
                { header: "Absent", key: "absent", width: 10 },
                { header: "Late", key: "late", width: 10 },
                { header: "Excused", key: "excused", width: 10 },
                { header: "Half Day", key: "halfDay", width: 10 },
                { header: "Total Students", key: "totalStudents", width: 12 },
                { header: "Attendance Rate", key: "attendanceRate", width: 15 },
                { header: "Status", key: "status", width: 12 },
            ];

            worksheet.columns = columns;

            // Add headers with styling
            const headerRow = worksheet.getRow(1);
            headerRow.values = columns.map(col => col.header);
            headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
            headerRow.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FF3B82F6" },
            };
            headerRow.alignment = { vertical: "middle", horizontal: "center" };

            // Add data rows
            attendanceData.forEach((record) => {
                const totalStudents = record.total_students || record.total || 1;
                const presentCount = record.present || 0;
                const attendanceRate = Math.round((presentCount / totalStudents) * 100);

                const rowData = {
                    date: record.date ? new Date(record.date).toLocaleDateString() : 'No date',
                    present: presentCount,
                    absent: record.absent || 0,
                    late: record.late || 0,
                    excused: record.excused || 0,
                    halfDay: record.half_day || 0,
                    totalStudents: totalStudents,
                    attendanceRate: `${attendanceRate}%`,
                    status: attendanceRate >= 90 ? "Excellent" :
                           attendanceRate >= 80 ? "Good" :
                           attendanceRate >= 70 ? "Fair" : "Poor"
                };

                if (!safeClassDetail) {
                    rowData.className = record.class_name || record.class?.name || "Unknown Class";
                }

                const row = worksheet.addRow(rowData);

                // Style based on attendance rate
                const statusCell = row.getCell(columns.length);
                if (attendanceRate < 70) {
                    statusCell.fill = {
                        type: "pattern",
                        pattern: "solid",
                        fgColor: { argb: "FFFFE6E6" },
                    };
                } else if (attendanceRate >= 90) {
                    statusCell.fill = {
                        type: "pattern",
                        pattern: "solid",
                        fgColor: { argb: "FFE6F7E6" },
                    };
                }
            });

            // Add summary row
            const stats = calculateStatistics();
            const summaryRow = worksheet.addRow({
                date: "SUMMARY",
                ...(!safeClassDetail && { className: "" }),
                present: stats.totalPresent,
                absent: stats.totalAbsent,
                late: stats.totalLate,
                excused: stats.totalExcused,
                halfDay: stats.totalHalfDay,
                totalStudents: "",
                attendanceRate: `${stats.averageRate}%`,
                status: "Overall",
            });

            // Style summary row
            summaryRow.font = { bold: true };
            summaryRow.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FFF3F4F6" },
            };

            // Add summary sheet
            const summarySheet = workbook.addWorksheet("Report Summary");

            summarySheet.columns = [
                { header: "Metric", key: "metric", width: 25 },
                { header: "Value", key: "value", width: 20 },
            ];

            // Style summary header
            const summaryHeader = summarySheet.getRow(1);
            summaryHeader.values = ["Metric", "Value"];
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

            // Add summary data
            const summaryData = [
                ["Report Type", safeClassDetail ? `Class History - ${safeClassDetail.name}` : "All Classes History"],
                ["Generated On", new Date().toLocaleDateString()],
                ["Total Records", totalRecords],
                ["Date Range", `${attendanceData.length > 0 ? new Date(attendanceData[attendanceData.length - 1].date).toLocaleDateString() : 'N/A'} - ${attendanceData.length > 0 ? new Date(attendanceData[0].date).toLocaleDateString() : 'N/A'}`],
                ["Average Attendance Rate", `${stats.averageRate}%`],
                ["Total Present", stats.totalPresent],
                ["Total Absent", stats.totalAbsent],
                ["Total Late", stats.totalLate],
                ["Total Excused", stats.totalExcused],
                ["Total Half Day", stats.totalHalfDay],
            ];

            summaryData.forEach(([metric, value], index) => {
                const row = summarySheet.addRow([metric, value]);
                if (index === 0 || index === 4 || index === 5) {
                    row.getCell(1).font = { bold: true };
                    row.getCell(2).font = { bold: true };
                }
            });

            // Generate filename
            const filename = `attendance-history-${safeClassDetail ? safeClassDetail.name.replace(/\s+/g, '-') : 'all-classes'}-${new Date().getTime()}.xlsx`;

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

    // Calculate correct statistics - FIXED: Remove leading zeros
    const calculateStatistics = () => {
        if (!hasRecords) {
            return {
                averageRate: 0,
                totalPresent: 0,
                totalAbsent: 0,
                totalLate: 0,
                totalExcused: 0,
                totalHalfDay: 0
            };
        }

        let totalPresent = 0;
        let totalAbsent = 0;
        let totalLate = 0;
        let totalExcused = 0;
        let totalHalfDay = 0;
        let totalRate = 0;

        attendanceData.forEach(record => {
            const present = parseInt(record.present) || 0;
            const absent = parseInt(record.absent) || 0;
            const late = parseInt(record.late) || 0;
            const excused = parseInt(record.excused) || 0;
            const halfDay = parseInt(record.half_day) || 0;
            const totalStudents = parseInt(record.total_students) || parseInt(record.total) || 1;

            totalPresent += present;
            totalAbsent += absent;
            totalLate += late;
            totalExcused += excused;
            totalHalfDay += halfDay;

            const rate = (present / totalStudents) * 100;
            totalRate += rate;
        });

        const averageRate = Math.round(totalRate / attendanceData.length);

        return {
            averageRate,
            totalPresent,
            totalAbsent,
            totalLate,
            totalExcused,
            totalHalfDay
        };
    };

    const statistics = calculateStatistics();

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("teacher.attendance.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Overview
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                {headerTitle}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                {headerDescription}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        {firstClass ? (
                            <Button variant="outline" asChild>
                                <Link href={markTodayRoute}>
                                    <Calendar className="w-4 h-4 mr-2" />
                                    Mark Today's
                                </Link>
                            </Button>
                        ) : (
                            <Button variant="outline" disabled>
                                <Calendar className="w-4 h-4 mr-2" />
                                No Classes Available
                            </Button>
                        )}

                        {/* Export Dropdown */}
                        <div className="relative" ref={dropdownRef}>
                            <Button
                                variant="outline"
                                disabled={isExporting || !hasRecords}
                                className="flex items-center gap-2"
                                onClick={() => setShowExportDropdown(!showExportDropdown)}
                            >
                                <Download className="w-4 h-4 mr-2" />
                                {isExporting ? "Exporting..." : "Export"}
                                <svg
                                    className="w-4 h-4 ml-1"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                            </Button>

                            {/* Dropdown menu */}
                            {showExportDropdown && (
                                <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                                    <div className="py-1">
                                        <button
                                            onClick={exportToPDF}
                                            disabled={isExporting || !hasRecords}
                                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FileText className="w-4 h-4 mr-2 text-red-500" />
                                            Export as PDF
                                        </button>
                                        <button
                                            onClick={exportToExcel}
                                            disabled={isExporting || !hasRecords}
                                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <Sheet className="w-4 h-4 mr-2 text-green-500" />
                                            Export as Excel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            }
        >
            <Head title={headerTitle} />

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
            {hasRecords && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center">
                        <Download className="h-5 w-5 text-blue-600 mr-3" />
                        <div>
                            <h4 className="text-sm font-medium text-blue-800">
                                Export Attendance Data
                            </h4>
                            <p className="text-sm text-blue-700 mt-1">
                                {shouldExportDetailedData()
                                    ? "Download detailed student attendance records including individual student data."
                                    : "Download attendance history in PDF or Excel format for detailed analysis and record keeping."}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters - Real-time */}
            <Card className="mb-6">
                <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="text-sm font-medium mb-2 block text-foreground">
                                Search
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                <Input
                                    placeholder="Search by class name..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium mb-2 block text-foreground">
                                Class
                            </label>
                            <select
                                value={selectedClass}
                                onChange={(e) =>
                                    setSelectedClass(e.target.value)
                                }
                                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                            >
                                <option value="">All Classes</option>
                                {safeClasses.map((classItem) => (
                                    <option
                                        key={classItem.id}
                                        value={classItem.id}
                                    >
                                        {classItem.name} {classItem.section}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="text-sm font-medium mb-2 block text-foreground">
                                Date
                            </label>
                            <Input
                                type="date"
                                value={selectedDate}
                                onChange={(e) =>
                                    setSelectedDate(e.target.value)
                                }
                                className="focus:ring-2 focus:ring-primary"
                            />
                        </div>

                        <div className="flex items-end space-x-2">
                            <Button
                                variant="outline"
                                onClick={clearFilters}
                                disabled={
                                    !searchTerm &&
                                    !selectedClass &&
                                    !selectedDate
                                }
                                className="flex-1"
                            >
                                Clear Filters
                            </Button>
                        </div>
                    </div>

                    {/* Active filters indicator */}
                    {(searchTerm || selectedClass || selectedDate) && (
                        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                            <span>Active filters:</span>
                            {searchTerm && (
                                <Badge variant="secondary" className="text-xs">
                                    Search: "{searchTerm}"
                                </Badge>
                            )}
                            {selectedClass && (
                                <Badge variant="secondary" className="text-xs">
                                    Class:{" "}
                                    {safeClasses.find(
                                        (c) => c.id == selectedClass
                                    )?.name || "Selected"}
                                </Badge>
                            )}
                            {selectedDate && (
                                <Badge variant="secondary" className="text-xs">
                                    Date:{" "}
                                    {new Date(
                                        selectedDate
                                    ).toLocaleDateString()}
                                </Badge>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Attendance History Table */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Attendance Records ({totalRecords})
                    </CardTitle>
                    <div className="flex space-x-2">
                        <Badge variant="outline">
                            {hasRecords
                                ? attendanceData.filter((a) => a.present > 0)
                                      .length
                                : 0}{" "}
                            Records
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                {!safeClassDetail && (
                                    <TableHead>Class</TableHead>
                                )}
                                <TableHead>Present</TableHead>
                                <TableHead>Absent</TableHead>
                                <TableHead>Late</TableHead>
                                <TableHead>Excused</TableHead>
                                <TableHead>Half Day</TableHead>
                                <TableHead>Attendance Rate</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {hasRecords ? (
                                attendanceData.map((record) => {
                                    const totalStudents =
                                        record.total_students ||
                                        record.total ||
                                        1;
                                    const presentCount = record.present || 0;
                                    const attendanceRate = Math.round(
                                        (presentCount / totalStudents) * 100
                                    );

                                    const getOverallStatus = (rate) => {
                                        if (rate >= 90) return "present";
                                        if (rate >= 80) return "late";
                                        if (rate >= 70) return "half_day";
                                        return "absent";
                                    };

                                    return (
                                        <TableRow
                                            key={getRecordKey(record)}
                                            className="hover:bg-muted/50"
                                        >
                                            <TableCell className="font-medium">
                                                {record.date
                                                    ? new Date(
                                                          record.date
                                                      ).toLocaleDateString(
                                                          "en-US",
                                                          {
                                                              weekday: "short",
                                                              year: "numeric",
                                                              month: "short",
                                                              day: "numeric",
                                                          }
                                                      )
                                                    : "No date"}
                                            </TableCell>
                                            {!safeClassDetail && (
                                                <TableCell>
                                                    <div className="flex items-center space-x-2">
                                                        <Users className="h-4 w-4 text-muted-foreground" />
                                                        <span>
                                                            {record.class_name ||
                                                                record.class
                                                                    ?.name ||
                                                                "Unknown Class"}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                            )}
                                            <TableCell>
                                                <span className="font-medium text-green-600">
                                                    {presentCount}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-medium text-red-600">
                                                    {record.absent || 0}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-medium text-yellow-600">
                                                    {record.late || 0}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-medium text-blue-600">
                                                    {record.excused || 0}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-medium text-orange-600">
                                                    {record.half_day || 0}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-20 bg-gray-200 rounded-full h-2">
                                                        <div
                                                            className={`h-2 rounded-full ${
                                                                attendanceRate >=
                                                                90
                                                                    ? "bg-green-500"
                                                                    : attendanceRate >=
                                                                      80
                                                                    ? "bg-yellow-500"
                                                                    : attendanceRate >=
                                                                      70
                                                                    ? "bg-orange-500"
                                                                    : "bg-red-500"
                                                            }`}
                                                            style={{
                                                                width: `${attendanceRate}%`,
                                                            }}
                                                        ></div>
                                                    </div>
                                                    <span
                                                        className={`font-medium ${getAttendanceRateColor(
                                                            attendanceRate
                                                        )}`}
                                                    >
                                                        {attendanceRate}%
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={getStatusColor(
                                                        getOverallStatus(
                                                            attendanceRate
                                                        )
                                                    )}
                                                >
                                                    <div className="flex items-center space-x-1">
                                                        {getStatusIcon(
                                                            getOverallStatus(
                                                                attendanceRate
                                                            )
                                                        )}
                                                        <span>
                                                            {getOverallStatus(
                                                                attendanceRate
                                                            )
                                                                .charAt(0)
                                                                .toUpperCase() +
                                                                getOverallStatus(
                                                                    attendanceRate
                                                                )
                                                                    .slice(1)
                                                                    .replace(
                                                                        "_",
                                                                        " "
                                                                    )}
                                                        </span>
                                                    </div>
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={getViewDetailsRoute(
                                                            record
                                                        )}
                                                    >
                                                        <Eye className="h-4 w-4 mr-2" />
                                                        View Details
                                                    </Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={safeClassDetail ? 9 : 10}
                                        className="text-center py-8 text-muted-foreground"
                                    >
                                        No attendance records found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    {!hasRecords && (
                        <div className="text-center py-12">
                            <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-medium text-foreground mb-2">
                                No Attendance Records Found
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                {searchTerm || selectedClass || selectedDate
                                    ? "Try adjusting your filters to see more results"
                                    : "No attendance records available. Start by marking attendance for your classes."}
                            </p>
                            {firstClass &&
                                !(
                                    searchTerm ||
                                    selectedClass ||
                                    selectedDate
                                ) && (
                                    <Button asChild>
                                        <Link href={markTodayRoute}>
                                            Mark Today's Attendance
                                        </Link>
                                    </Button>
                                )}
                        </div>
                    )}

                    {/* Pagination */}
                    {hasPagination && (
                        <div className="mt-4 flex items-center justify-between">
                            <div className="text-sm text-muted-foreground">
                                Showing {showingFrom} to {showingTo} of{" "}
                                {totalRecords} records
                            </div>
                            <div className="flex gap-1">
                                {paginationLinks.map((link, index) => (
                                    <Button
                                        key={`pagination-${index}-${
                                            link.label || link.url || "empty"
                                        }`}
                                        variant={
                                            link.active ? "default" : "outline"
                                        }
                                        size="sm"
                                        asChild
                                        disabled={!link.url}
                                    >
                                        <Link
                                            href={link.url || "#"}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    </Button>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Summary Statistics - FIXED: No leading zeros */}
            {hasRecords && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
                    <Card className="bg-card border-border">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-foreground">
                                {statistics.averageRate}%
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Average Rate
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-foreground">
                                {statistics.totalPresent}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Total Present
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-foreground">
                                {statistics.totalAbsent}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Total Absent
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-foreground">
                                {statistics.totalLate}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Total Late
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}
        </TeacherLayout>
    );
}
