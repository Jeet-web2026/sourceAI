import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import AuthLayout, { GoogleIcon, OrDivider } from "../../layouts/authLayout";
import { Button } from "../../components/ui/button";
import { Label } from "../../components/ui/label";
import { Input } from "../../components/ui/input";
import { authService } from "../../services/auth/auth";
import { ValidationError } from "../../services/auth/errors";
import { setUser } from "../../store/auth/authSlice";
import { useAppDispatch } from "../../store";
import { Alert, AlertTitle } from "../../components/ui/alert";
import { AlertCircleIcon, Loader2 } from "lucide-react";
import { LoadingText } from "../../components/secondary/loadingText";
import { useQueryClient } from "@tanstack/react-query";
import { ME_KEY } from "../../hooks/useCurrentUser";
import { resetQueryCache } from "../../lib/queryClient";

const PENDING_KEY = "signup:pending";
type Pending = { userId: string; email: string; message?: string };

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

const SIGNUP_STEPS = ["Creating your account", "Setting things up", "Almost there"];
const VERIFYING_STEPS = ["Checking your code", "Verifying your email", "Welcome aboard"];

type FieldErrorMap = Record<string, string[]>;

function FieldErrors({ id, messages }: { id: string; messages?: string[] }) {
    if (!messages?.length) return null;
    return (
        <ul id={id} className="space-y-0.5 text-sm text-red-600">
            {messages.map((m) => (
                <li key={m}>{m}</li>
            ))}
        </ul>
    );
}

export default function SignUp() {
    const qc = useQueryClient();
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [show, setShow] = useState(false);
    const [errors, setErrors] = useState<FieldErrorMap>({});
    const [loading, setLoading] = useState(false);
    const [code, setCode] = useState("");
    const [pending, setPending] = useState<Pending | null>(loadPending);
    const sent = !!pending;

    const toErrors = (e: unknown): FieldErrorMap => {
        if (e instanceof ValidationError) return e.fields;
        return { form: [e instanceof Error && e.message ? e.message : "Something went wrong!"] };
    };

    const validate = () => {
        const e: FieldErrorMap = {};
        if (!name.trim()) e.name = ["Enter your name."];
        if (!/^\S+@\S+\.\S+$/.test(email)) e.email = ["Enter a valid email address."];
        if (password.length < 8) e.password = ["Use at least 8 characters."];
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const onSubmit = async (ev: FormEvent) => {
        ev.preventDefault();
        if (!validate()) return;
        setErrors({});
        setLoading(true);
        try {
            const res = await authService.signUp({ name, email, password });
            const next: Pending = { userId: res.data.id, email, message: res.message };
            savePending(next);
            setPending(next);
        } catch (e) {
            setErrors(toErrors(e));
        } finally {
            setLoading(false);
        }
    };

    const onGoogle = () => {
        window.location.href = `${import.meta.env.VITE_API_BASE_URL}/v1/auth/google`;
    };

    const onVerify = async (ev: FormEvent) => {
        ev.preventDefault();
        if (!code.trim()) {
            setErrors({ code: ["Enter the code from your email."] });
            return;
        }
        if (!pending) {
            setErrors({ form: ["Session expired. Please sign up again."] });
            return;
        }
        setErrors({});
        setLoading(true);
        try {
            const res = await authService.verify({ userId: pending.userId, code: code.trim() });
            await resetQueryCache();
            dispatch(setUser(res));

            savePending(null);
            navigate("/dashboard", { replace: true });
        } catch (e) {
            setErrors(toErrors(e));
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        savePending(null);
        setPending(null);
        setCode("");
        setErrors({});
    };

    return (
        <AuthLayout>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Create your account</h1>
            <p className="mt-2 text-sm text-zinc-600">Start searching your team's knowledge for free.</p>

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

            {errors.form?.[0] && (
                <div className="grid w-full max-w-md items-start gap-4 mb-4">
                    <Alert className="border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-50">
                        <AlertCircleIcon />
                        <AlertTitle>{errors.form[0]}</AlertTitle>
                    </Alert>
                </div>
            )}

            {sent ? (
                <form onSubmit={onVerify} noValidate className="space-y-5">
                    {!errors.form?.length && (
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
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="code">Sign-in code</Label>
                        <Input
                            id="code"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            aria-invalid={!!errors.code?.length}
                            aria-describedby={errors.code?.length ? "code-error" : undefined}
                            className="h-11"
                        />
                        <FieldErrors id="code-error" messages={errors.code} />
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
                            "Verify the code"
                        )}
                    </Button>
                </form>
            ) : (
                <>
                    <form onSubmit={onSubmit} noValidate className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                autoComplete="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                aria-invalid={!!errors.name?.length}
                                aria-describedby={errors.name?.length ? "name-error" : undefined}
                                className="h-11"
                            />
                            <FieldErrors id="name-error" messages={errors.name} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                autoComplete="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                aria-invalid={!!errors.email?.length}
                                aria-describedby={errors.email?.length ? "email-error" : undefined}
                                className="h-11"
                            />
                            <FieldErrors id="email-error" messages={errors.email} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={show ? "text" : "password"}
                                    autoComplete="new-password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    aria-invalid={!!errors.password?.length}
                                    aria-describedby={errors.password?.length ? "password-error" : "password-hint"}
                                    className="h-11 pr-11"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShow((v) => !v)}
                                    aria-label={show ? "Hide password" : "Show password"}
                                    className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-zinc-500 hover:text-zinc-900"
                                >
                                    <i className={`${show ? "ri-eye-off-line" : "ri-eye-line"} text-lg`} aria-hidden="true" />
                                </button>
                            </div>
                            {errors.password?.length ? (
                                <FieldErrors id="password-error" messages={errors.password} />
                            ) : (
                                <p id="password-hint" className="text-sm text-zinc-500">
                                    At least 8 characters.
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="h-11 w-full bg-yellow-400 text-base text-zinc-900 hover:bg-yellow-500"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="animate-spin" />
                                    <LoadingText steps={SIGNUP_STEPS} />
                                </>
                            ) : (
                                "Create account"
                            )}
                        </Button>
                    </form>

                    <p className="mt-6 text-sm text-zinc-600">
                        Already have an account?{" "}
                        <Link to="/signin" className="font-medium text-zinc-900 underline underline-offset-4 hover:text-yellow-700">
                            Sign in
                        </Link>
                    </p>
                    <p className="mt-6 text-xs leading-relaxed text-zinc-500">
                        By creating an account you agree to the{" "}
                        <Link to="/terms" className="underline underline-offset-2">Terms</Link> and{" "}
                        <Link to="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
                    </p>
                </>
            )}
        </AuthLayout>
    );
}