import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import { Button } from "@/Components/UI/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/UI/card";
import { Input } from "@/Components/UI/input";
import { Label } from "@/Components/UI/label";
import { Switch } from "@/Components/UI/switch";
import { 
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/UI/select";
import { ArrowLeft, Save, DollarSign } from "lucide-react";

export default function FeeStructureCreate({ feeCategories, classes }) {
    const { data, setData, post, processing, errors } = useForm({
    fee_category_id: '',
    class_id: '',
    amount: '',
    late_fee_percentage: 0, // Default value
    grace_period_days: 0,   // Default value
    auto_generate_payments: false, // Default value
    frequency: 'monthly',
    due_date: '',
    is_active: true,
});

    const submit = (e) => {
        e.preventDefault();
        post(route('school-admin.fee-structures.store'));
    };

    return (
        <SchoolAdminLayout
            header={
                <h2 className="font-semibold text-xl text-foreground leading-tight">
                    Create Fee Structure
                </h2>
            }
        >
            <Head title="Create Fee Structure" />

            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="sm" asChild className="border-border">
                    <Link href={route('school-admin.fee-structures.index')}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Structures
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Create Fee Structure</h1>
                    <p className="text-muted-foreground">
                        Define a new fee structure for a specific class and category
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form */}
                <div className="lg:col-span-2">
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="text-foreground flex items-center gap-2">
                                <DollarSign className="w-5 h-5" />
                                Fee Structure Details
                            </CardTitle>
                            <CardDescription>
                                Configure the fee structure for a specific class
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="fee_category_id" className="text-foreground">
                                            Fee Category *
                                        </Label>
                                        <Select
                                            value={data.fee_category_id}
                                            onValueChange={(value) => setData('fee_category_id', value)}
                                        >
                                            <SelectTrigger className="border-border">
                                                <SelectValue placeholder="Select category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {feeCategories.map((category) => (
                                                    <SelectItem key={category.id} value={category.id.toString()}>
                                                        {category.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.fee_category_id && (
                                            <p className="text-sm text-[#9F2E41]">{errors.fee_category_id}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="class_id" className="text-foreground">
                                            Class *
                                        </Label>
                                        <Select
                                            value={data.class_id}
                                            onValueChange={(value) => setData('class_id', value)}
                                        >
                                            <SelectTrigger className="border-border">
                                                <SelectValue placeholder="Select class" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {classes.map((classItem) => (
                                                    <SelectItem key={classItem.id} value={classItem.id.toString()}>
                                                        {classItem.name} {classItem.section ? `- ${classItem.section}` : ''}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.class_id && (
                                            <p className="text-sm text-[#9F2E41]">{errors.class_id}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="amount" className="text-foreground">
                                            Amount *
                                        </Label>
                                        <div className="relative">
                                            <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                id="amount"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={data.amount}
                                                onChange={(e) => setData('amount', e.target.value)}
                                                placeholder="0.00"
                                                className="pl-10 border-border"
                                            />
                                        </div>
                                        {errors.amount && (
                                            <p className="text-sm text-[#9F2E41]">{errors.amount}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="frequency" className="text-foreground">
                                            Frequency *
                                        </Label>
                                        <Select
                                            value={data.frequency}
                                            onValueChange={(value) => setData('frequency', value)}
                                        >
                                            <SelectTrigger className="border-border">
                                                <SelectValue placeholder="Select frequency" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="monthly">Monthly</SelectItem>
                                                <SelectItem value="quarterly">Quarterly</SelectItem>
                                                <SelectItem value="yearly">Yearly</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.frequency && (
                                            <p className="text-sm text-[#9F2E41]">{errors.frequency}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="due_date" className="text-foreground">
                                        Due Date *
                                    </Label>
                                    <Input
                                        id="due_date"
                                        type="date"
                                        value={data.due_date}
                                        onChange={(e) => setData('due_date', e.target.value)}
                                        className="border-border"
                                    />
                                    {errors.due_date && (
                                        <p className="text-sm text-[#9F2E41]">{errors.due_date}</p>
                                    )}
                                </div>

                                <div className="flex items-center justify-between p-4 border border-border rounded-lg bg-muted/20">
                                    <div className="space-y-0.5">
                                        <Label htmlFor="is_active" className="text-foreground">
                                            Active Status
                                        </Label>
                                        <p className="text-sm text-muted-foreground">
                                            Make this fee structure available for use
                                        </p>
                                    </div>
                                    <Switch
                                        id="is_active"
                                        checked={data.is_active}
                                        onCheckedChange={(checked) => setData('is_active', checked)}
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div className="space-y-2">
        <Label htmlFor="late_fee_percentage" className="text-foreground">
            Late Fee Percentage
        </Label>
        <div className="relative">
            <Input
                id="late_fee_percentage"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={data.late_fee_percentage}
                onChange={(e) => setData('late_fee_percentage', e.target.value)}
                placeholder="0.00"
                className="pr-10 border-border"
            />
            <span className="absolute right-3 top-3 text-muted-foreground">%</span>
        </div>
        {errors.late_fee_percentage && (
            <p className="text-sm text-[#9F2E41]">{errors.late_fee_percentage}</p>
        )}
    </div>

    <div className="space-y-2">
        <Label htmlFor="grace_period_days" className="text-foreground">
            Grace Period (Days)
        </Label>
        <Input
            id="grace_period_days"
            type="number"
            min="0"
            value={data.grace_period_days}
            onChange={(e) => setData('grace_period_days', e.target.value)}
            placeholder="0"
            className="border-border"
        />
        {errors.grace_period_days && (
            <p className="text-sm text-[#9F2E41]">{errors.grace_period_days}</p>
        )}
    </div>
</div>

<div className="flex items-center justify-between p-4 border border-border rounded-lg bg-muted/20">
    <div className="space-y-0.5">
        <Label htmlFor="auto_generate_payments" className="text-foreground">
            Auto-generate Payments
        </Label>
        <p className="text-sm text-muted-foreground">
            Automatically create payment records based on frequency
        </p>
    </div>
    <Switch
        id="auto_generate_payments"
        checked={data.auto_generate_payments}
        onCheckedChange={(checked) => setData('auto_generate_payments', checked)}
    />
</div>

                                <div className="flex items-center gap-4 pt-4">
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="bg-[#1D437F] hover:bg-[#163366]"
                                    >
                                        <Save className="w-4 h-4 mr-2" />
                                        {processing ? 'Creating...' : 'Create Structure'}
                                    </Button>
                                    <Button variant="outline" asChild className="border-border">
                                        <Link href={route('school-admin.fee-structures.index')}>
                                            Cancel
                                        </Link>
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                {/* Help Card */}
                <div className="lg:col-span-1">
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="text-foreground">Guidelines</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-start space-x-3">
                                <div className="w-2 h-2 bg-[#1D437F] rounded-full mt-2"></div>
                                <div>
                                    <p className="font-medium text-foreground">Class Selection</p>
                                    <p className="text-sm text-muted-foreground">
                                        Each fee structure is specific to one class.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-3">
                                <div className="w-2 h-2 bg-[#469FC9] rounded-full mt-2"></div>
                                <div>
                                    <p className="font-medium text-foreground">Frequency</p>
                                    <p className="text-sm text-muted-foreground">
                                        Choose how often this fee should be paid.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-3">
                                <div className="w-2 h-2 bg-[#635E28] rounded-full mt-2"></div>
                                <div>
                                    <p className="font-medium text-foreground">Due Dates</p>
                                    <p className="text-sm text-muted-foreground">
                                        Set realistic due dates for payment collection.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </SchoolAdminLayout>
    );
}