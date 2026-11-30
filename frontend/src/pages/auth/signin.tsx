import { useState } from "react";
import { Link } from "react-router";
import AuthLayout, { GoogleIcon, OrDivider } from "../../layouts/authLayout";
import { Button } from "../../components/ui/button";
import { Label } from "../../components/ui/label";
import { Input } from "../../components/ui/input";

export default function SignIn() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const onSubmit = async (ev: any) => {
        ev.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
            setError("Enter a valid email address.");
            return;
        }
        setError("");
        setLoading(true);
        try {
            // TODO: call your API to send the sign-in link / code
            setSent(true);
        } finally {
            setLoading(false);
        }
    };

    const onGoogle = () => {
        // TODO: redirect to your Google OAuth endpoint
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
                <div role="status" className="rounded-lg border border-yellow-400 bg-yellow-50 p-4 text-sm text-zinc-800">
                    We sent a sign-in link to <span className="font-medium">{email}</span>. Open it on this device to
                    continue.
                    <button
                        type="button"
                        onClick={() => setSent(false)}
                        className="mt-3 block font-medium underline underline-offset-4 hover:text-yellow-700"
                    >
                        Use a different email
                    </button>
                </div>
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
                        {loading ? "Sending link…" : "Email me a sign-in link"}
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