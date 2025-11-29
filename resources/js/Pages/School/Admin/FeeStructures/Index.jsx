import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Head, Link, usePage, router } from "@inertiajs/react";
import { Button } from "@/Components/UI/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Input } from "@/Components/UI/input";
import { 
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/UI/select";
import { Search, Plus, Edit, Trash2, DollarSign, Filter } from "lucide-react";
import { useState } from "react";

export default function FeeStructuresIndex({ feeStructures, filters, classes = [], feeCategories = [] }) {
    const { flash } = usePage().props;
    const [search, setSearch] = useState(filters.search || '');
    const [classFilter, setClassFilter] = useState(filters.class_id || '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category_id || '');

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    const getFrequencyColor = (frequency) => {
        const colors = {
            monthly: 'bg-blue-100 text-blue-800',
            quarterly: 'bg-green-100 text-green-800',
            yearly: 'bg-purple-100 text-purple-800',
        };
        return colors[frequency] || 'bg-gray-100 text-gray-800';
    };

    const getStatusColor = (dueDate, isActive) => {
        if (!isActive) return 'bg-gray-100 text-gray-800';
        
        const today = new Date();
        const due = new Date(dueDate);
        return due < today ? 'bg-[#9F2E41] text-white' : 'bg-green-100 text-green-800';
    };

    const handleFilter = () => {
        router.get(route('school-admin.fee-structures.index'), {
            search,
            class_id: classFilter,
            category_id: categoryFilter,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const clearFilters = () => {
        setSearch('');
        setClassFilter('');
        setCategoryFilter('');
        router.get(route('school-admin.fee-structures.index'), {}, {
            preserveState: true,
            replace: true,
        });
    };

    return (
        <SchoolAdminLayout
            header={
                <h2 className="font-semibold text-xl text-foreground leading-tight">
                    Fee Structures
                </h2>
            }
        >
            <Head title="Fee Structures" />

            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Fee Structures</h1>
                    <p className="text-muted-foreground">
                        Manage fee structures for different classes and categories
                    </p>
                </div>
                <Button asChild className="bg-[#1D437F] hover:bg-[#163366]">
                    <Link href={route('school-admin.fee-structures.create')}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Fee Structure
                    </Link>
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Total Structures
                        </CardTitle>
                        <DollarSign className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {feeStructures.total || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            All fee structures
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Active Structures
                        </CardTitle>
                        <DollarSign className="h-5 w-5 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {feeStructures.active || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Currently active
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Monthly Fees
                        </CardTitle>
                        <DollarSign className="h-5 w-5 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {feeStructures.monthly || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Monthly structures
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Overdue
                        </CardTitle>
                        <DollarSign className="h-5 w-5 text-[#9F2E41]" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {feeStructures.overdue || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Past due date
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Search and Filters */}
            <Card className="bg-card border-border mb-6">
                <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search fee structures..."
                                className="pl-10"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleFilter()}
                            />
                        </div>
                        
                        <Select value={classFilter} onValueChange={setClassFilter}>
                            <SelectTrigger className="border-border">
                                <SelectValue placeholder="Filter by class" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Classes</SelectItem>
                                {classes && classes.map((classItem) => (
                                    <SelectItem 
                                        key={classItem.id} 
                                        value={classItem.id.toString()}
                                    >
                                        {classItem.name} {classItem.section ? `- ${classItem.section}` : ''}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            <SelectTrigger className="border-border">
                                <SelectValue placeholder="Filter by category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Categories</SelectItem>
                                {feeCategories && feeCategories.map((category) => (
                                    <SelectItem 
                                        key={category.id} 
                                        value={category.id.toString()}
                                    >
                                        {category.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <div className="flex gap-2">
                            <Button onClick={handleFilter} className="flex-1">
                                <Filter className="w-4 h-4 mr-2" />
                                Filter
                            </Button>
                            <Button variant="outline" onClick={clearFilters} className="border-border">
                                Clear
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Fee Structures List */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-foreground">Fee Structures</CardTitle>
                    <CardDescription>
                        Manage all fee structures across classes and categories
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {feeStructures.data && feeStructures.data.length > 0 ? (
                        <div className="space-y-4">
                            {feeStructures.data.map((structure) => (
                                <div
                                    key={structure.id}
                                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                                >
                                    <div className="flex items-center space-x-4">
                                        <div className="w-10 h-10 bg-[#1D437F] rounded-lg flex items-center justify-center">
                                            <DollarSign className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-foreground">
                                                {structure.fee_category?.name}
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                Class: {structure.class?.name} • Amount: {formatCurrency(structure.amount)}
                                                {structure.late_fee_percentage > 0 && 
                                                    ` • Late Fee: ${structure.late_fee_percentage}%`
                                                }
                                                {structure.auto_generate_payments && 
                                                    ` • Auto-generated`
                                                }
                                            </p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Badge className={`text-xs ${getFrequencyColor(structure.frequency)}`}>
                                                    {structure.frequency}
                                                </Badge>
                                                <Badge className={`text-xs ${getStatusColor(structure.due_date, structure.is_active)}`}>
                                                    Due: {new Date(structure.due_date).toLocaleDateString()}
                                                </Badge>
                                                <Badge 
                                                    variant={structure.is_active ? "default" : "secondary"}
                                                    className="text-xs"
                                                >
                                                    {structure.is_active ? "Active" : "Inactive"}
                                                </Badge>
                                                {structure.late_fee_percentage > 0 && (
                                                    <Badge variant="outline" className="text-xs">
                                                        Grace: {structure.grace_period_days} days
                                                    </Badge>
                                                )}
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
                                            <Link href={route('school-admin.fee-structures.edit', structure.id)}>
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
                            <DollarSign className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-medium text-foreground mb-2">
                                No fee structures found
                            </h3>
                            <p className="text-muted-foreground mb-6">
                                Get started by creating your first fee structure.
                            </p>
                            <Button asChild className="bg-[#1D437F] hover:bg-[#163366]">
                                <Link href={route('school-admin.fee-structures.create')}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Create Structure
                                </Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </SchoolAdminLayout>
    );
}