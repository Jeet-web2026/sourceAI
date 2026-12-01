import { ArrowLeft, Link, Loader2, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { StatusPage } from "./status-page";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

type NotifyState = "idle" | "submitting" | "done" | "error";

interface ComingSoonPageProps {
  feature?: string;
  onNotify?: (email: string) => Promise<void>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ComingSoonPage({
  feature = "This feature",
  onNotify,
}: ComingSoonPageProps) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<NotifyState>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!EMAIL_PATTERN.test(email)) {
      setState("error");
      setMessage("Enter a valid email address.");
      return;
    }

    setState("submitting");
    try {
      await onNotify?.(email);
      setState("done");
    } catch {
      setState("error");
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <StatusPage
      icon={<Sparkles className="size-6" />}
      eyebrow="Coming soon"
      display="Soon"
      title={`${feature} is on its way`}
      description="We're still building this part of SourceSense.ai. Leave your email and we'll let you know the moment it's live."
    >
      <div className="mx-auto flex max-w-md flex-col gap-4">
        {state === "done" ? (
          <p role="status" className="rounded-lg border bg-muted/50 px-4 py-3 text-sm">
            You're on the list. We'll email you when it launches.
          </p>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2 sm:flex-row">
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
              aria-label="Email address"
              aria-invalid={state === "error"}
              disabled={state === "submitting"}
              className="sm:flex-1 py-5 rounded-sm"
            />
            <Button type="submit" className={"py-5 px-5 text-base rounded-sm"} disabled={state === "submitting"}>
              {state === "submitting" ? <Loader2 className="animate-spin" /> : null}
              Notify me
            </Button>
          </form>
        )}

        {state === "error" ? (
          <p role="alert" className="text-sm text-destructive">
            {message}
          </p>
        ) : null}

        <Button variant="ghost" className="self-center">
          <Link to="/">
            <ArrowLeft />
            Back to dashboard
          </Link>
        </Button>
      </div>
    </StatusPage>
  );
}