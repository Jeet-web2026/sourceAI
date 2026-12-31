import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import AuthLayout, { GoogleIcon, OrDivider } from "../../layouts/authLayout";
import { Button } from "../../components/ui/button";
import { Label } from "../../components/ui/label";
import { Input } from "../../components/ui/input";
import { authService } from "../../services/auth/auth";
import { Loader2 } from "lucide-react";
import { LoadingText } from "../../components/secondary/loadingText";
import { useQueryClient } from "@tanstack/react-query";
import { ME_KEY } from "../../hooks/useCurrentUser";
import { setUser } from "../../store/auth/authSlice";
import { useAppDispatch } from "../../store";
import { resetQueryCache } from "../../lib/queryClient";

const PENDING_KEY = "signin:pending";
type Pending = { userId: string; email: string; message: string };

const loadPending = (): Pending | null => {
    try {
        const raw = sessionStorage.getItem(PENDING_KEY);
        return raw ? (JSON.parse(raw) as Pending) : null;
    } catch {
        return null;
    }
};

const savePending = (p: Pending | null) => {
    try {
        if (p) sessionStorage.setItem(PENDING_KEY, JSON.stringify(p));
        else sessionStorage.removeItem(PENDING_KEY);
    } catch {
    }
};

const SENDING_STEPS = ["Finding your account", "Sending your code", "Almost there"];
const VERIFYING_STEPS = ["Checking your code", "Verifying your email", "Welcome back"];

export default function SignIn() {
    const dispatch = useAppDispatch();
    const qc = useQueryClient();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [pending, setPending] = useState<Pending | null>(loadPending);
    const sent = !!pending;

    const onSubmit = async (ev: FormEvent) => {
        ev.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
            setError("Enter a valid email address.");
            return;
        }
        setError("");
        setLoading(true);
        try {
            const res = await authService.signIn({ email });
            const next: Pending = { userId: res.data.id, email, message: res.message };
            savePending(next);
            setPending(next);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
        } finally {
            setLoading(false);
        }
    };

    const onVerify = async (ev: FormEvent) => {
        ev.preventDefault();
        if (!code.trim()) {
            setError("Enter the code from your email.");
            return;
        }
        if (!pending) {
            setError("Session expired. Enter your email again.");
            return;
        }
        setError("");
        setLoading(true);
        try {
            const res = await authService.verify({ userId: pending.userId, code: code.trim() });
            await resetQueryCache();
            dispatch(setUser(res));

            savePending(null);
            navigate("/dashboard", { replace: true });
        } catch (e) {
            setError(e instanceof Error ? e.message : "Invalid or expired code.");
        } finally {
            setLoading(false);
        }
    };

    const onGoogle = () => {
        window.location.href = `${import.meta.env.VITE_API_BASE_URL}/v1/auth/google`;
    };

    const reset = () => {
        savePending(null);
        setPending(null);
        setCode("");
        setError("");
    };

    return (
        <AuthLayout>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Sign in</h1>
            <p className="mt-2 text-sm text-zinc-600">Pick up where you left off.</p>

            <Button
                type="button"
                variant="outline"
                onClick={onGoogle}
                className="relative mt-8 h-11 w-full gap-3 text-base"
            >
                <GoogleIcon />
                Continue with Google
                <span className="absolute hidden -right-5 -top-3 rounded-sm border border-yellow-400 bg-yellow-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-800">
                    Beta
                </span>
            </Button>

            <div className="my-6">
                <OrDivider />
            </div>

            {sent ? (
                <form onSubmit={onVerify} noValidate className="space-y-5">
                    <div role="status" className="rounded-lg border border-yellow-400 bg-yellow-50 p-4 text-sm text-zinc-800">
                        {pending?.message ?? (
                            <>
                                We sent a verification code to <span className="font-medium">{pending?.email}</span>.
                            </>
                        )}
                        <button
                            type="button"
                            onClick={reset}
                            className="mt-3 block font-medium underline underline-offset-4 hover:text-yellow-700"
                        >
                            Use a different email
                        </button>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="code">Sign-in code</Label>
                        <Input
                            id="code"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            aria-invalid={!!error}
                            aria-describedby={error ? "code-error" : undefined}
                            className="h-11"
                        />
                        {error && <p id="code-error" className="text-sm text-red-600">{error}</p>}
                    </div>

                    <Button
                        type="submit"
                        disabled={loading}
                        className="h-11 w-full bg-yellow-400 text-base text-zinc-900 hover:bg-yellow-500"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="animate-spin" />
                                <LoadingText steps={VERIFYING_STEPS} />
                            </>
                        ) : (
                            "Sign in"
                        )}
                    </Button>
                </form>
            ) : (
                <form onSubmit={onSubmit} noValidate className="space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            aria-invalid={!!error}
                            aria-describedby={error ? "email-error" : undefined}
                            className="h-11"
                        />
                        {error && <p id="email-error" className="text-sm text-red-600">{error}</p>}
                    </div>

                    <Button
                        type="submit"
                        disabled={loading}
                        className="h-11 w-full bg-yellow-400 text-base text-zinc-900 hover:bg-yellow-500"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="animate-spin" />
                                <LoadingText steps={SENDING_STEPS} />
                            </>
                        ) : (
                            "Email me a sign-in code"
                        )}
                    </Button>
                </form>
            )}

            <p className="mt-6 text-sm text-zinc-600">
                New here?{" "}
                <Link to="/signup" className="font-medium text-zinc-900 underline underline-offset-4 hover:text-yellow-700">
                    Create an account
                </Link>
            </p>
        </AuthLayout>
    );
}