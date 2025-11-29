import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Head, Link, usePage } from "@inertiajs/react";
import { Button } from "@/Components/UI/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Input } from "@/Components/UI/input";
import { Search, Plus, Edit, Trash2, Tag, Filter } from "lucide-react";

export default function FeeCategoriesIndex({ feeCategories, filters }) {
    const { flash } = usePage().props;

    return (
        <SchoolAdminLayout
            header={
                <h2 className="font-semibold text-xl text-foreground leading-tight">
                    Fee Categories
                </h2>
            }
        >
            <Head title="Fee Categories" />

            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Fee Categories</h1>
                    <p className="text-muted-foreground">
                        Manage and organize different types of fees
                    </p>
                </div>
                <Button asChild className="bg-[#1D437F] hover:bg-[#163366]">
                    <Link href={route('school-admin.fee-categories.create')}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Category
                    </Link>
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Total Categories
                        </CardTitle>
                        <Tag className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {feeCategories.total || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            All fee categories
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Active Categories
                        </CardTitle>
                        <Tag className="h-5 w-5 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {feeCategories.active || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Currently in use
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Associated Fees
                        </CardTitle>
                        <Tag className="h-5 w-5 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {feeCategories.fee_structures_count || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Total fee structures
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Search and Filters */}
            <Card className="bg-card border-border mb-6">
                <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search categories..."
                                className="pl-10"
                                defaultValue={filters.search}
                            />
                        </div>
                        <Button variant="outline" className="border-border">
                            <Filter className="w-4 h-4 mr-2" />
                            Filter
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Categories List */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-foreground">Fee Categories</CardTitle>
                    <CardDescription>
                        Manage all fee categories in your school
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {feeCategories.data && feeCategories.data.length > 0 ? (
                        <div className="space-y-4">
                            {feeCategories.data.map((category) => (
                                <div
                                    key={category.id}
                                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                                >
                                    <div className="flex items-center space-x-4">
                                        <div className="w-10 h-10 bg-[#1D437F] rounded-lg flex items-center justify-center">
                                            <Tag className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-foreground">
                                                {category.name}
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                {category.description || "No description"}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Badge variant="secondary" className="text-xs">
                                                    {category.fee_structures_count || 0} fee structures
                                                </Badge>
                                                <Badge 
                                                    variant={category.is_active ? "default" : "secondary"}
                                                    className="text-xs"
                                                >
                                                    {category.is_active ? "Active" : "Inactive"}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            asChild
                                            className="text-[#1D437F] hover:text-[#163366] hover:bg-[#1D437F]/10"
                                        >
                                            <Link href={route('school-admin.fee-categories.edit', category.id)}>
                                                <Edit className="w-4 h-4 mr-1" />
                                                Edit
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-[#9F2E41] hover:text-[#7a2433] hover:bg-[#9F2E41]/10"
                                        >
                                            <Trash2 className="w-4 h-4 mr-1" />
                                            Delete
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <Tag className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-medium text-foreground mb-2">
                                No fee categories found
                            </h3>
                            <p className="text-muted-foreground mb-6">
                                Get started by creating your first fee category.
                            </p>
                            <Button asChild className="bg-[#1D437F] hover:bg-[#163366]">
                                <Link href={route('school-admin.fee-categories.create')}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Create Category
                                </Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </SchoolAdminLayout>
    );
}