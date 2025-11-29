// resources/js/Pages/School/Admin/AcademicYears/Edit.jsx

import { Head, Link, useForm, router } from "@inertiajs/react";
import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Button } from "@/Components/UI/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { Input } from "@/Components/UI/input";
import { Label } from "@/Components/UI/label";
import { Checkbox } from "@/Components/UI/Checkbox";
import { Calendar, ArrowLeft } from "lucide-react";

export default function Edit({ academicYear }) {
    const { data, setData, errors, put, processing } = useForm({
        year_name: academicYear.year_name,
        start_date: academicYear.start_date,
        end_date: academicYear.end_date,
        is_current: academicYear.is_current,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route("school-admin.academic-years.update", academicYear.id));
    };

    return (
        <SchoolAdminLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-[#1D437F]">
                            Edit Academic Year
                        </h2>
                        <p className="text-[#AAABAB]">
                            Update academic year details
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href={route("school-admin.academic-years.index")}>
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to List
                        </Link>
                    </Button>
                </div>
            }
        >
            <Head title="Edit Academic Year" />

            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center">
                        <Calendar className="w-6 h-6 mr-2 text-[#1D437F]" />
                        Edit Academic Year
                    </CardTitle>
                    <CardDescription>
                        Update the details for {academicYear.year_name}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="year_name">Year Name *</Label>
                                <Input
                                    id="year_name"
                                    value={data.year_name}
                                    onChange={(e) =>
                                        setData("year_name", e.target.value)
                                    }
                                    placeholder="e.g., 2024-2025 Academic Year"
                                    className="mt-1"
                                />
                                {errors.year_name && (
                                    <p className="text-red-500 text-sm mt-1">
                                        {errors.year_name}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="start_date">
                                        Start Date *
                                    </Label>
                                    <Input
                                        id="start_date"
                                        type="date"
                                        value={data.start_date}
                                        onChange={(e) =>
                                            setData(
                                                "start_date",
                                                e.target.value
                                            )
                                        }
                                        className="mt-1"
                                    />
                                    {errors.start_date && (
                                        <p className="text-red-500 text-sm mt-1">
                                            {errors.start_date}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="end_date">End Date *</Label>
                                    <Input
                                        id="end_date"
                                        type="date"
                                        value={data.end_date}
                                        onChange={(e) =>
                                            setData("end_date", e.target.value)
                                        }
                                        className="mt-1"
                                    />
                                    {errors.end_date && (
                                        <p className="text-red-500 text-sm mt-1">
                                            {errors.end_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="is_current"
                                    checked={data.is_current}
                                    onCheckedChange={(checked) =>
                                        setData("is_current", checked)
                                    }
                                />
                                <Label
                                    htmlFor="is_current"
                                    className="cursor-pointer"
                                >
                                    Set as current academic year
                                </Label>
                            </div>
                            <p className="text-sm text-gray-500">
                                If checked, this will become the active academic
                                year and all other years will be marked as
                                inactive.
                            </p>
                        </div>

                        <div className="flex justify-end space-x-3 pt-4">
                            <Button type="button" variant="outline" asChild>
                                <Link
                                    href={route(
                                        "school-admin.academic-years.index"
                                    )}
                                >
                                    Cancel
                                </Link>
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="bg-[#1D437F] hover:bg-[#469FC9]"
                            >
                                {processing
                                    ? "Updating..."
                                    : "Update Academic Year"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </SchoolAdminLayout>
    );
}
