import { ArrowRight, FileSearch, Play, ShieldAlert, History as HistoryIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import GuestLayout from "../layouts/guestLayout";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Link } from "react-router";
import { Typewriter } from "../custom-animations/typeWriter";
import { RevealText } from "../custom-animations/reveal-text";
import { InteractiveDashboard } from "../custom-animations/interactiveDashboard";
import { ProblemSolution } from "../custom-animations/problemSolution";
import { UseCases } from "../custom-animations/useCases";
import { TechPipeline } from "../custom-animations/dataPipeline";
import { Pricing } from "../components/secondary/pricing";

export default function LandingPage() {
    const features = [
        {
            icon: FileSearch,
            title: "Answers with sources",
            text: "Ask in plain English and get a reply drawn from your own files, with the passages behind it so you can check every claim.",
            action: "Try a question",
        },
        {
            icon: HistoryIcon,
            title: "Remembers past files",
            text: "Each new upload can be read against earlier documents, so changes in terms, dates and wording are easier to spot.",
            action: "See comparison",
        },
        {
            icon: ShieldAlert,
            title: "Flags what needs review",
            text: "The analysis highlights clauses that look risky or conflict with your policies, ready for you to discuss and decide.",
            action: "View insights",
        },
    ];

    const reduceMotion = useReducedMotion();
    return (
        <GuestLayout>
            {/* Hero Section */}
            <section className="border-t bg-[#fafaf73d] px-6 min-h-[600px] w-full flex justify-center items-center  text-center">
                <div className="mx-auto flex max-w-5xl flex-col items-center md:pt-25 pt-18">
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
                    <h1 className="mt-4 md:text-7xl font-normal leading-[1.05] tracking-tight text-4xl text-foreground sm:text-7xl">
                        <RevealText text="Ask your documents." />
                        <span className="text-3xl md:text-7xl">
                            <RevealText
                                text="Get answers with proof."
                                delay={0.3}
                                className="text-muted-foreground"
                            />
                        </span>
                    </h1>

                    {/* Description */}
                    <p className="mx-auto mt-5 max-w-[60ch] text-pretty text-left md:text-center px-2 md:text-base text-[15px] md:leading-7 text-muted-foreground sm:mt-7 sm:text-lg sm:leading-8">
                        Upload contracts, reports, manuals or policies and ask questions in plain
                        English. Get answers from your own files, with sources you can verify.
                    </p>

                    {/* Actions */}
                    <div className="mt-[30px] flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
                        <Link to={"/dashboard/documents"} className="w-full">
                            <Button size="lg" className="group w-full h-[50px] px-5 text-[15px] rounded-sm">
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
                    <p className="mt-4 md:text-[13px] text-xs text-muted-foreground">
                        PDF, JPG and TXT · Source-cited answers · Chat with multiple files
                    </p>
                </div>
            </section>

            {/* Interactive Dashboard Section */}
            <InteractiveDashboard />

            {/* Short feature section */}
            <section className="w-full px-6 md:pt-20 pt-8 pb-10 scroll-mt-24" id="features">
                <div className="mx-auto max-w-6xl">
                    {/* Heading and intro */}
                    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                        <h2 className="max-w-xl font-serif text-4xl font-normal leading-[1.1] tracking-tight text-foreground sm:text-5xl">
                            Less time reading.
                            <em className="block text-muted-foreground">More time deciding.</em>
                        </h2>
                        <p className="max-w-sm leading-7 text-muted-foreground">
                            Important details hide in long documents and old folders. Our AI
                            reads, connects and explains them in one place.
                        </p>
                    </div>

                    {/* Feature cards */}
                    <div className="mt-14 grid gap-5 md:grid-cols-3">
                        {features.map(({ icon: Icon, title, text, action }, i) => (
                            <motion.article
                                key={title}
                                initial={reduceMotion ? false : { opacity: 0, y: 32 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                whileHover={reduceMotion ? undefined : { y: -6, transition: { duration: 0.2 } }}
                                viewport={{ once: true, amount: 0.3 }}
                                transition={{ duration: 0.6, delay: i * 0.12 }}
                                className="group flex flex-col rounded-sm border bg-card p-7 text-card-foreground transition-shadow hover:shadow-lg"
                            >
                                <span className="grid size-10 place-items-center rounded-sm bg-muted transition-colors group-hover:bg-yellow-400 group-hover:text-black">
                                    <Icon className="size-5" aria-hidden="true" />
                                </span>
                                <h3 className="mt-5 font-serif text-2xl">{title}</h3>
                                <p className="mt-3 text-[15px] leading-6 text-muted-foreground">{text}</p>
                                <a
                                    href="#how-it-works"
                                    className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-medium"
                                >
                                    {action}
                                    <ArrowRight
                                        className="size-4 transition-transform group-hover:translate-x-1"
                                        aria-hidden="true"
                                    />
                                </a>
                            </motion.article>
                        ))}
                    </div>
                </div>
            </section>

            {/* Which are those problem and what is get solved */}
            <ProblemSolution />

            {/* Use cases */}
            <UseCases />

            {/* Tech pipeline */}
            <TechPipeline />

            {/* Pricing */}
            <Pricing />

        </GuestLayout>
    );
}