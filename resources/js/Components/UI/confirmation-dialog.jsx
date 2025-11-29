import { Button } from "@/Components/UI/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/Components/UI/dialog";
import { AlertTriangle, Trash2, CheckSquare, Square, Info } from "lucide-react";

export default function ConfirmationDialog({
    open,
    onOpenChange,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    variant = "default",
    onConfirm,
    onCancel,
    isLoading = false,
}) {
    const getVariantStyles = () => {
        switch (variant) {
            case "destructive":
                return {
                    icon: (
                        <AlertTriangle className="w-6 h-6 text-destructive" />
                    ),
                    confirmButtonVariant: "destructive",
                    iconBg: "bg-destructive/10",
                };
            case "warning":
                return {
                    icon: <AlertTriangle className="w-6 h-6 text-yellow-600" />,
                    confirmButtonVariant: "default",
                    iconBg: "bg-yellow-100",
                };
            case "success":
                return {
                    icon: <CheckSquare className="w-6 h-6 text-green-600" />,
                    confirmButtonVariant: "default",
                    iconBg: "bg-green-100",
                };
            default:
                return {
                    icon: <Info className="w-6 h-6 text-blue-600" />,
                    confirmButtonVariant: "default",
                    iconBg: "bg-blue-100",
                };
        }
    };

    const styles = getVariantStyles();

    const handleConfirm = () => {
        onConfirm();
        onOpenChange(false);
    };

    const handleCancel = () => {
        if (onCancel) onCancel();
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-full ${styles.iconBg}`}>
                            {styles.icon}
                        </div>
                        <div>
                            <DialogTitle className="text-left">
                                {title}
                            </DialogTitle>
                            <DialogDescription className="text-left mt-2">
                                {message}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>
                <DialogFooter className="flex space-x-2 justify-end">
                    <Button
                        variant="outline"
                        onClick={handleCancel}
                        disabled={isLoading}
                    >
                        {cancelText}
                    </Button>
                    <Button
                        variant={styles.confirmButtonVariant}
                        onClick={handleConfirm}
                        disabled={isLoading}
                    >
                        {isLoading ? "Processing..." : confirmText}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
