import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import { Button } from "@/Components/UI/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/UI/card";
import { Input } from "@/Components/UI/input";
import { Textarea } from "@/Components/UI/textarea";
import { Label } from "@/Components/UI/label";
import { Switch } from "@/Components/UI/switch";
import { ArrowLeft, Save, Tag } from "lucide-react";

export default function FeeCategoryCreate() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        description: '',
        is_active: true,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('school-admin.fee-categories.store'));
    };

    return (
        <SchoolAdminLayout
            header={
                <h2 className="font-semibold text-xl text-foreground leading-tight">
                    Create Fee Category
                </h2>
            }
        >
            <Head title="Create Fee Category" />

            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="sm" asChild className="border-border">
                    <Link href={route('school-admin.fee-categories.index')}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Categories
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Create Fee Category</h1>
                    <p className="text-muted-foreground">
                        Add a new fee category to organize school fees
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form */}
                <div className="lg:col-span-2">
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="text-foreground flex items-center gap-2">
                                <Tag className="w-5 h-5" />
                                Category Details
                            </CardTitle>
                            <CardDescription>
                                Enter the details for the new fee category
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-foreground">
                                        Category Name *
                                    </Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="e.g., Tuition Fees, Activity Fees, etc."
                                        className="border-border"
                                    />
                                    {errors.name && (
                                        <p className="text-sm text-[#9F2E41]">{errors.name}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description" className="text-foreground">
                                        Description
                                    </Label>
                                    <Textarea
                                        id="description"
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder="Describe what this fee category includes..."
                                        rows={4}
                                        className="border-border resize-none"
                                    />
                                    {errors.description && (
                                        <p className="text-sm text-[#9F2E41]">{errors.description}</p>
                                    )}
                                </div>

                                <div className="flex items-center justify-between p-4 border border-border rounded-lg bg-muted/20">
                                    <div className="space-y-0.5">
                                        <Label htmlFor="is_active" className="text-foreground">
                                            Active Status
                                        </Label>
                                        <p className="text-sm text-muted-foreground">
                                            Make this category available for use
                                        </p>
                                    </div>
                                    <Switch
                                        id="is_active"
                                        checked={data.is_active}
                                        onCheckedChange={(checked) => setData('is_active', checked)}
                                    />
                                </div>

                                <div className="flex items-center gap-4 pt-4">
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="bg-[#1D437F] hover:bg-[#163366]"
                                    >
                                        <Save className="w-4 h-4 mr-2" />
                                        {processing ? 'Creating...' : 'Create Category'}
                                    </Button>
                                    <Button variant="outline" asChild className="border-border">
                                        <Link href={route('school-admin.fee-categories.index')}>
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
                            <CardTitle className="text-foreground">Tips</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-start space-x-3">
                                <div className="w-2 h-2 bg-[#1D437F] rounded-full mt-2"></div>
                                <div>
                                    <p className="font-medium text-foreground">Clear Naming</p>
                                    <p className="text-sm text-muted-foreground">
                                        Use descriptive names that clearly indicate the fee purpose.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-3">
                                <div className="w-2 h-2 bg-[#469FC9] rounded-full mt-2"></div>
                                <div>
                                    <p className="font-medium text-foreground">Organization</p>
                                    <p className="text-sm text-muted-foreground">
                                        Group similar fees together for better management.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-3">
                                <div className="w-2 h-2 bg-[#635E28] rounded-full mt-2"></div>
                                <div>
                                    <p className="font-medium text-foreground">Active Status</p>
                                    <p className="text-sm text-muted-foreground">
                                        Inactive categories won't be available for new fee structures.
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