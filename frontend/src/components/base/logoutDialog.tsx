import { useState } from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "../ui/alert-dialog";
import { Loader2 } from "lucide-react";

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => Promise<void> | void;
};

export function LogoutDialog({ open, onOpenChange, onConfirm }: Props) {
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleConfirm = async (e: React.MouseEvent) => {
        e.preventDefault();
        setIsLoggingOut(true);

        try {
            await onConfirm();
            onOpenChange(false);
        } catch {
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <AlertDialog
            open={open}
            onOpenChange={(value) => !isLoggingOut && onOpenChange(value)}
        >
            <AlertDialogContent className="gap-6 rounded-2xl p-6 sm:!max-w-[400px]">
                <AlertDialogHeader className="flex flex-col items-center gap-2 text-center sm:items-center sm:text-center">
                    <AlertDialogTitle className="text-lg font-semibold text-neutral-900">
                        Log out of your account?
                    </AlertDialogTitle>

                    <AlertDialogDescription className="text-sm leading-relaxed text-neutral-500">
                        You'll need to sign in again to access your workspace.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter className="grid grid-cols-2 gap-3 sm:grid sm:grid-cols-2">
                    <AlertDialogCancel
                        disabled={isLoggingOut}
                        className="mt-0 h-10 cursor-pointer rounded-lg border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                    >
                        <i className="ri-close-large-line"></i>
                        Cancel
                    </AlertDialogCancel>

                    <AlertDialogAction
                        onClick={handleConfirm}
                        disabled={isLoggingOut}
                        className="h-10 cursor-pointer rounded-lg bg-slate-950 text-white shadow-sm hover:bg-slate-700 focus-visible:ring-slate-600"
                    >
                        {isLoggingOut ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                                Logging out...
                            </>
                        ) : (
                            <>
                                <i className="ri-shut-down-line"></i>
                                Log out
                            </>
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}