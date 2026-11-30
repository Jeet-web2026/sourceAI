import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import AuthLayout, { GoogleIcon, OrDivider } from "../../layouts/authLayout";
import { Button } from "../../components/ui/button";
import { Label } from "../../components/ui/label";
import { Input } from "../../components/ui/input";

export default function SignUp() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [show, setShow] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);

    const validate = () => {
        const e: Record<string, string> = {};
        if (!name.trim()) e.name = "Enter your name.";
        if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email address.";
        if (password.length < 8) e.password = "Use at least 8 characters.";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const onSubmit = async (ev: FormEvent) => {
        ev.preventDefault();
        if (!validate()) return;
        setLoading(true);
        try {
            // TODO: call your sign-up API here
        } finally {
            setLoading(false);
        }
    };

    const onGoogle = () => {
        // TODO: redirect to your Google OAuth endpoint
    };

    return (
        <AuthLayout>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Create your account</h1>
            <p className="mt-2 text-sm text-zinc-600">Start searching your team's knowledge for free.</p>

            <Button type="button" variant="outline" onClick={onGoogle} className="mt-8 h-11 w-full gap-3 text-base">
                <GoogleIcon />
                Continue with Google
            </Button>

            <div className="my-6">
                <OrDivider />
            </div>

            <form onSubmit={onSubmit} noValidate className="space-y-5">
                <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                        id="name"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? "name-error" : undefined}
                        className="h-11"
                    />
                    {errors.name && <p id="name-error" className="text-sm text-red-600">{errors.name}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "email-error" : undefined}
                        className="h-11"
                    />
                    {errors.email && <p id="email-error" className="text-sm text-red-600">{errors.email}</p>}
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
                            aria-invalid={!!errors.password}
                            aria-describedby="password-hint"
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
                    <p id="password-hint" className={`text-sm ${errors.password ? "text-red-600" : "text-zinc-500"}`}>
                        {errors.password ?? "At least 8 characters."}
                    </p>
                </div>

                <Button
                    type="submit"
                    disabled={loading}
                    className="h-11 w-full bg-yellow-400 text-base text-zinc-900 hover:bg-yellow-500"
                >
                    {loading ? "Creating account…" : "Create account"}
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
        </AuthLayout>
    );
}