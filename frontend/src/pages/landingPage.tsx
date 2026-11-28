import { ArrowRight, Play } from "lucide-react";

import GuestLayout from "../layouts/guestLayout";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Link } from "react-router";
import { Typewriter } from "../custom-animations/typeWriter";
import { RevealText } from "../custom-animations/reveal-text";
import { InteractiveDashboard } from "../custom-animations/interactiveDashboard";

export default function LandingPage() {
    return (
        <GuestLayout>
            {/* Hero Section */}
            <section className="border-t bg-[#fafaf73d] px-6 min-h-[600px] w-full flex justify-center items-center  text-center">
                <div className="mx-auto flex max-w-5xl flex-col items-center pt-25">
                    {/* Badge */}
                    <Badge
                        variant="outline"
                        className="h-9 gap-2 rounded-full px-3.5 text-[13px] text-muted-foreground"
                    >
                        <span className="size-[7px] shrink-0 rounded-full bg-green-600" aria-hidden="true" />
                        <span className="inline-flex items-center gap-1 font-medium">
                            AI-powered document
                            <Typewriter words={["search", "analysis", "summaries"]} />
                        </span>
                    </Badge>

                    {/* Heading */}
                    <h1 className="mt-4 text-7xl font-normal leading-[1.05] tracking-tight text-foreground sm:text-7xl">
                        <RevealText text="Ask your documents." />
                        <RevealText
                            text="Get answers with proof."
                            delay={0.3}
                            className="text-muted-foreground"
                        />
                    </h1>

                    {/* Description */}
                    <p className="mt-7 max-w-[800px] text-base leading-[29px] text-muted-foreground sm:text-lg">
                        Upload contracts, reports, manuals or policies and ask questions in
                        plain English. Our AI finds the relevant passages and answers from
                        your own files, citing the source so you can verify it.
                    </p>

                    {/* Actions */}
                    <div className="mt-[30px] flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
                        <Link to={"/"}>
                            <Button size="lg" className="group h-[50px] px-5 text-[15px]">
                                Upload your first document
                                <ArrowRight
                                    className="size-4 transition-transform group-hover:translate-x-0.5"
                                    aria-hidden="true"
                                />
                            </Button>
                        </Link>

                        <Button variant="outline" size="lg" className="h-[50px] px-5 text-[15px]">
                            <a href="#how-it-works" className="flex items-center gap-2">
                                <Play className="size-4" aria-hidden="true" />
                                See how it works
                            </a>
                        </Button>
                    </div>

                    {/* Footnote */}
                    <p className="mt-4 text-[13px] text-muted-foreground">
                        PDF, JPG and TXT · Source-cited answers · Chat with multiple files
                    </p>
                </div>
            </section>

            {/* Interactive Dashboard Section */}
            <InteractiveDashboard />
        </GuestLayout>
    );
}