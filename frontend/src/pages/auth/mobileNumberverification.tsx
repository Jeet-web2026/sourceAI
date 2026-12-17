import { useEffect, useRef, useState } from "react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { api } from "../../services/api";
import { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult } from "firebase/auth";
import { auth } from "../../lib/firebase";
import { Badge } from "../../components/ui/badge";
import { BadgeCheck } from "lucide-react";

type Props = {
    phoneNumber: string;
    disabled?: boolean;
};

function notifyVerified(phoneNumber: string) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    try {
        new Notification("Mobile number verified", { body: `${phoneNumber} is now linked to your account.` });
    } catch {
    }
}

export default function MobileVerification({ phoneNumber, disabled }: Props) {
    const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
    const [otp, setOtp] = useState("");
    const [busy, setBusy] = useState(false);
    const [verified, setVerified] = useState(false);
    const [error, setError] = useState("");
    const recaptchaBox = useRef<HTMLDivElement>(null);
    const verifier = useRef<RecaptchaVerifier | null>(null);

    const resetRecaptcha = () => {
        verifier.current?.clear();
        verifier.current = null;
        recaptchaBox.current?.replaceChildren();
    };

    useEffect(() => resetRecaptcha, []);

    const sendCode = async () => {
        setBusy(true);
        setError("");
        try {
            resetRecaptcha();
            // a fresh element each time: reCAPTCHA can't render twice into the same one
            const el = document.createElement("div");
            recaptchaBox.current!.appendChild(el);
            verifier.current = new RecaptchaVerifier(auth, el, { size: "invisible" });
            setConfirmation(await signInWithPhoneNumber(auth, phoneNumber, verifier.current));
        } catch (e) {
            console.error(e);
            setError("Couldn't send the code. Check the number and try again.");
        } finally {
            setBusy(false);
        }
    };

    const verifyCode = async () => {
        if (!confirmation) return;
        setBusy(true);
        setError("");
        try {
            const result = await confirmation.confirm(otp);
            const idToken = await result.user.getIdToken();
            await api.post("/v1/notification/verify", { token: idToken });
            setVerified(true);
            notifyVerified(phoneNumber);
        } catch (e) {
            console.error(e);
            setError("Verification failed. Check the code or request a new one.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div>
            {verified ? (
                <Badge className="gap-1 bg-green-100 py-3.5 rounded-lg text-green-700 hover:bg-green-100">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified
                </Badge>
            ) : confirmation ? (
                <div className="flex gap-2">
                    <Input
                        aria-label="Verification code"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        placeholder="6-digit code"
                        className="w-32 rounded-lg"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    />
                    <Button className="rounded-lg" onClick={verifyCode} disabled={busy || otp.length !== 6}>
                        Verify
                    </Button>
                    <Button variant="outline" className="rounded-lg" onClick={sendCode} disabled={busy}>
                        Resend
                    </Button>
                </div>
            ) : (
                <Button className="rounded-lg" onClick={sendCode} disabled={busy || disabled}>
                    {busy ? "Sending..." : "Send code"}
                </Button>
            )}
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div ref={recaptchaBox} />
        </div>
    );
}