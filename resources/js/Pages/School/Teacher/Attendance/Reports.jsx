import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/UI/table";
import {
    BarChart3,
    Download,
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    CheckCircle,
    XCircle,
    Clock,
    Eye,
    FileText,
    Sheet,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";

export default function AttendanceReports({ monthlyStats, currentMonth }) {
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

    const getAttendanceColor = (rate) => {
        if (rate >= 90) return "text-green-600 bg-green-50 border-green-200";
        if (rate >= 80) return "text-blue-600 bg-blue-50 border-blue-200";
        if (rate >= 70) return "text-yellow-600 bg-yellow-50 border-yellow-200";
        return "text-red-600 bg-red-50 border-red-200";
    };

    const getStatusIcon = (rate) => {
        if (rate >= 90)
            return <TrendingUp className="h-4 w-4 text-green-600" />;
        if (rate >= 80)
            return <CheckCircle className="h-4 w-4 text-blue-600" />;
        if (rate >= 70) return <Clock className="h-4 w-4 text-yellow-600" />;
        return <TrendingDown className="h-4 w-4 text-red-600" />;
    };

    const calculateOverallAverage = () => {
        if (!monthlyStats || monthlyStats.length === 0) return 0;
        const total = monthlyStats.reduce(
            (sum, stat) => sum + stat.attendance_rate,
            0
        );
        return total / monthlyStats.length;
    };

    // Safe access to monthlyStats
    const safeMonthlyStats = monthlyStats || [];

    // Get the correct route for View History button
    const getViewHistoryRoute = (stat) => {
        if (stat.class_id) {
            return route("teacher.attendance.history", {
                class: stat.class_id,
            });
        }
        return null;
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
        try {
            // Import jsPDF and autotable
            const { jsPDF } = await import("jspdf");
            const autoTable = await import("jspdf-autotable");

            // Initialize jsPDF
            const doc = new jsPDF();

            // Add header
            doc.setFontSize(20);
            doc.setTextColor(40, 40, 40);
            doc.text("Attendance Report", 105, 15, { align: "center" });

            doc.setFontSize(12);
            doc.setTextColor(100, 100, 100);
            doc.text(
                `Generated on: ${new Date().toLocaleDateString()}`,
                105,
                22,
                { align: "center" }
            );
            doc.text(`Period: ${currentMonth}`, 105, 28, { align: "center" });

            // Summary section
            doc.setFontSize(14);
            doc.setTextColor(40, 40, 40);
            doc.text("Summary", 14, 40);

            doc.setFontSize(10);
            const summaryData = [
                ["Overall Average", `${calculateOverallAverage().toFixed(1)}%`],
                ["Classes Tracked", safeMonthlyStats.length],
                [
                    "Best Performance",
                    `${Math.max(
                        ...safeMonthlyStats.map((s) => s.attendance_rate)
                    ).toFixed(1)}%`,
                ],
                [
                    "Needs Attention",
                    safeMonthlyStats.filter((s) => s.attendance_rate < 80)
                        .length,
                ],
            ];

            // Use autoTable function directly
            autoTable.default(doc, {
                startY: 45,
                head: [["Metric", "Value"]],
                body: summaryData,
                theme: "grid",
                headStyles: { fillColor: [59, 130, 246] },
                styles: { fontSize: 10, cellPadding: 3 },
                margin: { left: 14, right: 14 },
            });

            // Detailed table
            const tableStartY = doc.lastAutoTable.finalY + 15;
            doc.setFontSize(14);
            doc.setTextColor(40, 40, 40);
            doc.text("Class-wise Attendance Details", 14, tableStartY);

            const tableData = safeMonthlyStats.map((stat) => [
                stat.class_name || "Unknown Class",
                stat.total_students?.toString() || "0",
                stat.present?.toString() || "0",
                stat.absent?.toString() || "0",
                stat.late?.toString() || "0",
                `${stat.attendance_rate || 0}%`,
                stat.attendance_rate >= 90
                    ? "Excellent"
                    : stat.attendance_rate >= 80
                    ? "Good"
                    : stat.attendance_rate >= 70
                    ? "Fair"
                    : "Poor",
            ]);

            autoTable.default(doc, {
                startY: tableStartY + 5,
                head: [
                    [
                        "Class",
                        "Total Students",
                        "Present",
                        "Absent",
                        "Late",
                        "Rate",
                        "Status",
                    ],
                ],
                body: tableData,
                theme: "grid",
                headStyles: { fillColor: [59, 130, 246] },
                styles: { fontSize: 8, cellPadding: 2 },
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
                `attendance-report-${currentMonth
                    .toLowerCase()
                    .replace(" ", "-")}.pdf`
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

            // Add main worksheet
            const worksheet = workbook.addWorksheet("Attendance Report");

            // Set column widths and headers
            worksheet.columns = [
                { header: "Class Name", key: "className", width: 25 },
                { header: "Total Students", key: "totalStudents", width: 12 },
                { header: "Present", key: "present", width: 10 },
                { header: "Absent", key: "absent", width: 10 },
                { header: "Late", key: "late", width: 10 },
                { header: "Attendance Rate", key: "attendanceRate", width: 15 },
                { header: "Status", key: "status", width: 12 },
            ];

            // Add headers with styling
            const headerRow = worksheet.getRow(1);
            headerRow.values = [
                "Class Name",
                "Total Students",
                "Present",
                "Absent",
                "Late",
                "Attendance Rate",
                "Status",
            ];
            headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
            headerRow.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FF3B82F6" }, // Blue background
            };
            headerRow.alignment = { vertical: "middle", horizontal: "center" };

            // Add data rows
            safeMonthlyStats.forEach((stat, index) => {
                const row = worksheet.addRow({
                    className: stat.class_name || "Unknown Class",
                    totalStudents: stat.total_students || 0,
                    present: stat.present || 0,
                    absent: stat.absent || 0,
                    late: stat.late || 0,
                    attendanceRate: `${stat.attendance_rate || 0}%`,
                    status:
                        stat.attendance_rate >= 90
                            ? "Excellent"
                            : stat.attendance_rate >= 80
                            ? "Good"
                            : stat.attendance_rate >= 70
                            ? "Fair"
                            : "Poor",
                });

                // Style based on attendance rate
                const statusCell = row.getCell(7);
                if (stat.attendance_rate < 70) {
                    statusCell.fill = {
                        type: "pattern",
                        pattern: "solid",
                        fgColor: { argb: "FFFFE6E6" }, // Light red for poor attendance
                    };
                } else if (stat.attendance_rate >= 90) {
                    statusCell.fill = {
                        type: "pattern",
                        pattern: "solid",
                        fgColor: { argb: "FFE6F7E6" }, // Light green for excellent
                    };
                }
            });

            // Add summary row
            const totalStudents = safeMonthlyStats.reduce(
                (sum, stat) => sum + (stat.total_students || 0),
                0
            );
            const totalPresent = safeMonthlyStats.reduce(
                (sum, stat) => sum + (stat.present || 0),
                0
            );
            const totalAbsent = safeMonthlyStats.reduce(
                (sum, stat) => sum + (stat.absent || 0),
                0
            );
            const totalLate = safeMonthlyStats.reduce(
                (sum, stat) => sum + (stat.late || 0),
                0
            );

            const summaryRow = worksheet.addRow({
                className: "SUMMARY",
                totalStudents: totalStudents,
                present: totalPresent,
                absent: totalAbsent,
                late: totalLate,
                attendanceRate: `${calculateOverallAverage().toFixed(1)}%`,
                status: "Overall",
            });

            // Style summary row
            summaryRow.font = { bold: true };
            summaryRow.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FFF3F4F6" }, // Gray background
            };

            // Add summary sheet
            const summarySheet = workbook.addWorksheet("Summary");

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
                ["Report Period", currentMonth],
                ["Generated On", new Date().toLocaleDateString()],
                ["Overall Average", `${calculateOverallAverage().toFixed(1)}%`],
                ["Total Classes", safeMonthlyStats.length],
                [
                    "Best Performance",
                    safeMonthlyStats.length > 0
                        ? `${Math.max(
                              ...safeMonthlyStats.map(
                                  (s) => s.attendance_rate || 0
                              )
                          ).toFixed(1)}%`
                        : "0%",
                ],
                [
                    "Classes Needing Attention",
                    safeMonthlyStats.filter(
                        (s) => (s.attendance_rate || 0) < 80
                    ).length,
                ],
                ["Total Students", totalStudents],
                ["Total Present", totalPresent],
                ["Total Absent", totalAbsent],
                ["Total Late", totalLate],
            ];

            summaryData.forEach(([metric, value], index) => {
                const row = summarySheet.addRow([metric, value]);
                // Make key metrics bold
                if (index === 0 || index === 2 || index === 3) {
                    row.getCell(1).font = { bold: true };
                    row.getCell(2).font = { bold: true };
                }
            });

            // Generate filename
            const filename = `attendance-report-${currentMonth
                .toLowerCase()
                .replace(/\s+/g, "-")}-${new Date().getTime()}.xlsx`;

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

            // User-friendly error messages with confirmation dialog
            if (
                error.message.includes(
                    "Excel export functionality is not available"
                )
            ) {
                showErrorDialog(
                    "Excel Export Unavailable",
                    "Excel export is currently unavailable. Please ensure all dependencies are properly installed."
                );
            } else if (error.message.includes("dynamically imported module")) {
                showErrorDialog(
                    "Export Module Failed",
                    "Excel export module failed to load. Please refresh the page and try again."
                );
            } else {
                showErrorDialog(
                    "Excel Generation Failed",
                    "Error generating Excel report. Please try again or use PDF export instead."
                );
            }
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("teacher.attendance.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Attendance
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Attendance Reports
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Monthly attendance statistics and analytics
                            </p>
                        </div>
                    </div>
                    <div className="relative" ref={dropdownRef}>
                        <Button
                            variant="outline"
                            disabled={
                                isExporting || safeMonthlyStats.length === 0
                            }
                            className="flex items-center gap-2"
                            onClick={() =>
                                setShowExportDropdown(!showExportDropdown)
                            }
                        >
                            <Download className="w-4 h-4 mr-2" />
                            {isExporting ? "Exporting..." : "Export Report"}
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
                                        disabled={
                                            isExporting ||
                                            safeMonthlyStats.length === 0
                                        }
                                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <FileText className="w-4 h-4 mr-2 text-red-500" />
                                        Export as PDF
                                    </button>
                                    <button
                                        onClick={exportToExcel}
                                        disabled={
                                            isExporting ||
                                            safeMonthlyStats.length === 0
                                        }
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
            }
        >
            <Head title="Attendance Reports" />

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

            {/* Rest of your component remains exactly the same */}
            {/* Export Info Banner */}
            {safeMonthlyStats.length > 0 && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center">
                        <Download className="h-5 w-5 text-blue-600 mr-3" />
                        <div>
                            <h4 className="text-sm font-medium text-blue-800">
                                Export Reports
                            </h4>
                            <p className="text-sm text-blue-700 mt-1">
                                Download attendance reports in PDF or Excel
                                format for offline analysis and record keeping.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Overall Average
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {calculateOverallAverage().toFixed(1)}%
                                </p>
                            </div>
                            <BarChart3 className="h-8 w-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Classes Tracked
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {safeMonthlyStats.length}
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
                                    Best Performance
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {safeMonthlyStats.length > 0
                                        ? Math.max(
                                              ...safeMonthlyStats.map(
                                                  (s) => s.attendance_rate || 0
                                              )
                                          ).toFixed(1) + "%"
                                        : "0%"}
                                </p>
                            </div>
                            <TrendingUp className="h-8 w-8 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Needs Attention
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {
                                        safeMonthlyStats.filter(
                                            (s) => (s.attendance_rate || 0) < 80
                                        ).length
                                    }
                                </p>
                            </div>
                            <XCircle className="h-8 w-8 text-red-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Monthly Statistics Table */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <BarChart3 className="w-5 h-5" />
                            Monthly Attendance Summary - {currentMonth}
                        </div>
                        <Badge variant="outline">
                            {safeMonthlyStats.length} Classes
                        </Badge>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Class</TableHead>
                                <TableHead>Total Students</TableHead>
                                <TableHead>Present</TableHead>
                                <TableHead>Absent</TableHead>
                                <TableHead>Late</TableHead>
                                <TableHead>Attendance Rate</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {safeMonthlyStats.map((stat, index) => {
                                const viewHistoryRoute =
                                    getViewHistoryRoute(stat);

                                return (
                                    <TableRow
                                        key={index}
                                        className="hover:bg-muted/50"
                                    >
                                        <TableCell className="font-medium">
                                            {stat.class_name}
                                        </TableCell>
                                        <TableCell>
                                            {stat.total_students}
                                        </TableCell>
                                        <TableCell>
                                            <span className="font-medium text-green-600">
                                                {stat.present}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <span className="font-medium text-red-600">
                                                {stat.absent}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <span className="font-medium text-yellow-600">
                                                {stat.late}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                <div className="w-20 bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className={`h-2 rounded-full ${
                                                            stat.attendance_rate >=
                                                            90
                                                                ? "bg-green-500"
                                                                : stat.attendance_rate >=
                                                                  80
                                                                ? "bg-blue-500"
                                                                : stat.attendance_rate >=
                                                                  70
                                                                ? "bg-yellow-500"
                                                                : "bg-red-500"
                                                        }`}
                                                        style={{
                                                            width: `${stat.attendance_rate}%`,
                                                        }}
                                                    ></div>
                                                </div>
                                                <span className="font-medium">
                                                    {stat.attendance_rate}%
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={getAttendanceColor(
                                                    stat.attendance_rate
                                                )}
                                            >
                                                <div className="flex items-center space-x-1">
                                                    {getStatusIcon(
                                                        stat.attendance_rate
                                                    )}
                                                    <span>
                                                        {stat.attendance_rate >=
                                                        90
                                                            ? "Excellent"
                                                            : stat.attendance_rate >=
                                                              80
                                                            ? "Good"
                                                            : stat.attendance_rate >=
                                                              70
                                                            ? "Fair"
                                                            : "Poor"}
                                                    </span>
                                                </div>
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {viewHistoryRoute ? (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={viewHistoryRoute}
                                                    >
                                                        <Eye className="h-4 w-4 mr-2" />
                                                        View History
                                                    </Link>
                                                </Button>
                                            ) : (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    disabled
                                                >
                                                    <Eye className="h-4 w-4 mr-2" />
                                                    No Data
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>

                    {safeMonthlyStats.length === 0 && (
                        <div className="text-center py-12">
                            <BarChart3 className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-medium text-foreground mb-2">
                                No Attendance Data Available
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                Attendance reports will appear here once you
                                start marking attendance for your classes.
                            </p>
                            <Button asChild>
                                <Link href={route("teacher.attendance.index")}>
                                    Start Marking Attendance
                                </Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Performance Insights */}
            {safeMonthlyStats.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                    {/* Top Performing Classes */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="text-green-600 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5" />
                                Top Performing Classes
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {safeMonthlyStats
                                .filter((stat) => stat.attendance_rate >= 90)
                                .sort(
                                    (a, b) =>
                                        b.attendance_rate - a.attendance_rate
                                )
                                .slice(0, 5)
                                .map((stat, index) => (
                                    <div
                                        key={index}
                                        className="flex justify-between items-center py-3 border-b border-border last:border-b-0"
                                    >
                                        <div>
                                            <p className="font-medium text-foreground">
                                                {stat.class_name}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {stat.total_students} students
                                            </p>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className="bg-green-100 text-green-800"
                                        >
                                            {stat.attendance_rate}%
                                        </Badge>
                                    </div>
                                ))}
                            {safeMonthlyStats.filter(
                                (stat) => stat.attendance_rate >= 90
                            ).length === 0 && (
                                <p className="text-muted-foreground text-center py-4">
                                    No classes with excellent attendance yet
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Classes Needing Attention */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="text-red-600 flex items-center gap-2">
                                <TrendingDown className="w-5 h-5" />
                                Needs Attention
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {safeMonthlyStats
                                .filter((stat) => stat.attendance_rate < 80)
                                .sort(
                                    (a, b) =>
                                        a.attendance_rate - b.attendance_rate
                                )
                                .slice(0, 5)
                                .map((stat, index) => (
                                    <div
                                        key={index}
                                        className="flex justify-between items-center py-3 border-b border-border last:border-b-0"
                                    >
                                        <div>
                                            <p className="font-medium text-foreground">
                                                {stat.class_name}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {stat.total_students} students
                                            </p>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className="bg-red-100 text-red-800"
                                        >
                                            {stat.attendance_rate}%
                                        </Badge>
                                    </div>
                                ))}
                            {safeMonthlyStats.filter(
                                (stat) => stat.attendance_rate < 80
                            ).length === 0 && (
                                <p className="text-muted-foreground text-center py-4">
                                    All classes are performing well
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}
        </TeacherLayout>
    );
}
