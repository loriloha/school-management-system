import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';

export default function ToastProvider() {
    const { flash } = usePage().props;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success, {
                duration: 5000,
                position: 'top-right',
            });
        }

        if (flash?.error) {
            toast.error(flash.error, {
                duration: 7000,
                position: 'top-right',
            });
        }
    }, [flash]);

    return null;
}
