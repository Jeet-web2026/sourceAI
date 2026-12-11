import { useState } from "react";
import { Link, useNavigate } from "react-router";
import AuthLayout, { GoogleIcon, OrDivider } from "../../layouts/authLayout";
import { Button } from "../../components/ui/button";
import { Label } from "../../components/ui/label";
import { Input } from "../../components/ui/input";
import { authService } from "../../services/auth/auth";
import { setUser } from "../../store/auth/authSlice";
import { useAppDispatch, useAppSelector } from "../../store";

export default function SignIn() {
    const dispatch = useAppDispatch();
    const user = useAppSelector((s) => s.auth.user);
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const onSubmit = async (ev: React.FormEvent) => {
        ev.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
            setError("Enter a valid email address.");
            return;
        }
        setError("");
        setLoading(true);
        try {
            const res = await authService.signIn({ email });
            dispatch(setUser(res.data));
            setSent(true);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
        } finally {
            setLoading(false);
        }
    };

    const onVerify = async (ev: React.FormEvent) => {
        ev.preventDefault();
        if (!code.trim()) {
            setError("Enter the code from your email.");
            return;
        }
        if (!user) {
            setError("Session expired. Enter your email again.");
            setSent(false);
            return;
        }
        setError("");
        setLoading(true);
        try {
            await authService.verify({ userId: user.id, code: code.trim() });
            navigate("/", { replace: true });
        } catch (e) {
            setError(e instanceof Error ? e.message : "Invalid or expired code.");
        } finally {
            setLoading(false);
        }
    };

    const onGoogle = () => {
        window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/google`;
    };

    const reset = () => {
        setSent(false);
        setCode("");
        setError("");
    };

    return (
        <AuthLayout>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Sign in</h1>
            <p className="mt-2 text-sm text-zinc-600">Pick up where you left off.</p>

            <Button type="button" variant="outline" onClick={onGoogle} className="mt-8 h-11 w-full gap-3 text-base">
                <GoogleIcon />
                Continue with Google
            </Button>

            <div className="my-6">
                <OrDivider />
            </div>

            {sent ? (
                <form onSubmit={onVerify} noValidate className="space-y-5">
                    <div role="status" className="rounded-lg border border-yellow-400 bg-yellow-50 p-4 text-sm text-zinc-800">
                        We sent a sign-in code to <span className="font-medium">{email}</span>.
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
                        {loading ? "Verifying…" : "Sign in"}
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
                        {loading ? "Sending code…" : "Email me a sign-in code"}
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