import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
    return (
        <AdminLayout
            header={
                <div className="flex items-center space-x-4">
                    <div>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Profile Settings
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            Manage your account profile and security settings
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Profile Settings" />

            <div className="max-w-4xl mx-auto space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-[#AAABAB]/20 p-6">
                    <UpdateProfileInformationForm
                        mustVerifyEmail={mustVerifyEmail}
                        status={status}
                    />
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-[#AAABAB]/20 p-6">
                    <UpdatePasswordForm />
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-[#AAABAB]/20 p-6">
                    <DeleteUserForm />
                </div>
            </div>
        </AdminLayout>
    );
}
