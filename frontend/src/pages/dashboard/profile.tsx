import { useEffect, useState } from "react";
import { BadgeCheck, AlertCircle, Copy, Check, Gift, Phone, Mail, User, CalendarIcon } from "lucide-react";
import DashboardLayout from "../../layouts/dashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Label } from "../../components/ui/label";
import { Badge } from "../../components/ui/badge";
import { Button, buttonVariants } from "../../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Input } from "../../components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover";
import { format } from "date-fns";
import { Calendar } from "../../components/ui/calendar";
import { cn } from "cn";
import { api } from "../../services/api";
import FullScreenLoader from "../common/fullscreenLoader";
import MobileVerification from "../auth/mobileNumberverification";


const COUNTRIES = [
    { code: "IN", dial: "+91", name: "India" },
    { code: "US", dial: "+1", name: "United States" },
    { code: "GB", dial: "+44", name: "United Kingdom" },
    { code: "SG", dial: "+65", name: "Singapore" },
    { code: "AE", dial: "+971", name: "UAE" },
    { code: "AU", dial: "+61", name: "Australia" },
    { code: "CA", dial: "+1", name: "Canada" },
];
const GENDERS = [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "other", label: "Other" },
    { value: "na", label: "Prefer not to say" },
];

type ProfileUser = {
    email: string;
    id: string;
    isEmailVerified: boolean;
    lastLoginAt: string;
    name: string;
    signedUpAt: string;
};

export default function Profile() {
    const [country, setCountry] = useState("IN");
    const [user, setUser] = useState<ProfileUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [mobile, setMobile] = useState("");
    const [copied, setCopied] = useState(false);
    const [dob, setDob] = useState<Date | undefined>();
    const [dobOpen, setDobOpen] = useState(false);
    const [details, setDetails] = useState({
        firstName: "",
        lastName: "",
        gender: "",
        company: "",
        location: "",
    });

    useEffect(() => {
        let ignore = false;

        const fetchUser = async () => {
            try {
                const res = await api.get("/v1/user/me");

                const u: ProfileUser = res.data.data ?? res.data;
                if (ignore) return;

                setUser(u);

                const [firstName = "", ...rest] = (u.name ?? "").trim().split(/\s+/);

                setDetails((prev) => ({ ...prev, firstName, lastName: rest.join(" ") }));
            } catch (e) {
                if (!ignore) setLoadError(e instanceof Error ? e.message : "Failed to load profile.");
            } finally {
                if (!ignore) setLoading(false);
            }
        };

        fetchUser();
        return () => {
            ignore = true;
        };
    }, []);

    const [randomCode] = useState(() =>
        Array.from({ length: 23 }, (_, i) =>
            i === 0 ? 1 + Math.floor(Math.random() * 9) : Math.floor(Math.random() * 10)
        ).join("")
    );

    const refCode = user?.signedUpAt ?? randomCode;
    const referralLink = `${window.location.origin}/referomeone?ref=${encodeURIComponent(refCode)}`;
    const dial = COUNTRIES.find((c) => c.code === country)?.dial;

    const handleDetailChange = (e: React.ChangeEvent<HTMLInputElement>) =>
        setDetails((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const handleCopy = async () => {
        await navigator.clipboard.writeText(referralLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleAddMobile = () => {
        console.log({ dial, mobile });
    };

    const handleSaveDetails = (e: React.FormEvent) => {
        e.preventDefault();
        console.log({ ...details, dob });
    };

    if (loading || !user) {
        return (
            <DashboardLayout>
                {loading ? <>
                    <FullScreenLoader />
                </> : loadError || "Profile not found."}
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="mx-auto w-full space-y-6">
                {/* Box 1: Contact */}
                <Card className="rounded-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Mail className="h-5 w-5" /> Contact
                        </CardTitle>
                        <CardDescription>Your email and mobile number</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        <div className="space-y-2">
                            <Label>Email address</Label>
                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 px-4 py-3">
                                <span className="text-sm font-medium">{user.email ?? ""}</span>
                                {user.isEmailVerified ? (
                                    <Badge className="gap-1 bg-green-100 text-green-700 hover:bg-green-100">
                                        <BadgeCheck className="h-3.5 w-3.5" /> Verified
                                    </Badge>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Badge variant="destructive" className="gap-1">
                                            <AlertCircle className="h-3.5 w-3.5" /> Not verified
                                        </Badge>
                                        <Button size="sm" variant="outline">
                                            Verify now
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="mobile" className="flex items-center gap-1.5">
                                <Phone className="h-4 w-4" /> Mobile number
                            </Label>
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-start md:items-center">
                                <Select
                                    items={COUNTRIES.map((c) => ({ value: c.code, label: `${c.name} (${c.dial})` }))}
                                    value={country}
                                    onValueChange={(v) => v && setCountry(v)}
                                >
                                    <SelectTrigger className="w-full rounded-lg sm:w-44">
                                        <SelectValue placeholder="Country" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {COUNTRIES.map((c) => (
                                            <SelectItem key={c.code} value={c.code}>
                                                {c.name} ({c.dial})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Input
                                    id="mobile"
                                    type="tel"
                                    inputMode="numeric"
                                    placeholder="Enter mobile number"
                                    className="rounded-lg sm:flex-1"
                                    value={mobile}
                                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                                />
                                <MobileVerification
                                    key={`${dial}${mobile}`}
                                    phoneNumber={`${dial}${mobile}`}
                                    disabled={mobile.length < 6}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Box 2: Personal details */}
                <Card className="rounded-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <User className="h-5 w-5" /> Personal details
                        </CardTitle>
                        <CardDescription>Keep your profile information up to date</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSaveDetails} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="firstName">First name</Label>
                                    <Input id="firstName" name="firstName" className="rounded-lg" value={details.firstName} onChange={handleDetailChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lastName">Last name</Label>
                                    <Input id="lastName" name="lastName" className="rounded-lg" value={details.lastName} onChange={handleDetailChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Date of birth</Label>
                                    <Popover open={dobOpen} onOpenChange={setDobOpen}>
                                        <PopoverTrigger
                                            type="button"
                                            className={cn(
                                                buttonVariants({ variant: "outline" }),
                                                "w-full justify-between rounded-lg font-normal",
                                                !dob && "text-muted-foreground"
                                            )}
                                        >
                                            {dob ? format(dob, "dd MMM yyyy") : "Select date of birth"}
                                            <CalendarIcon className="h-4 w-4 opacity-60" />
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={dob}
                                                onSelect={(d) => {
                                                    setDob(d);
                                                    setDobOpen(false);
                                                }}
                                                captionLayout="dropdown"
                                                startMonth={new Date(1930, 0)}
                                                endMonth={new Date()}
                                                defaultMonth={dob ?? new Date(2000, 0)}
                                                disabled={{ after: new Date() }}
                                                className="w-xs"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </div>
                                <div className="space-y-2">
                                    <Label>Gender</Label>
                                    <Select
                                        items={GENDERS}
                                        value={details.gender || null}
                                        onValueChange={(v) => setDetails((p) => ({ ...p, gender: v ?? "" }))}
                                    >
                                        <SelectTrigger className="rounded-lg w-full">
                                            <SelectValue placeholder="Select gender" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {GENDERS.map((g) => (
                                                <SelectItem key={g.value} value={g.value}>
                                                    {g.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="company">Company</Label>
                                    <Input id="company" name="company" className="rounded-lg" value={details.company} onChange={handleDetailChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="location">Location</Label>
                                    <Input id="location" name="location" className="rounded-lg" value={details.location} onChange={handleDetailChange} />
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <Button type="submit" className="rounded-lg">
                                    Save changes
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Box 3: Refer & earn */}
                <Card className="rounded-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Gift className="h-5 w-5" /> Refer &amp; earn credits
                        </CardTitle>
                        <CardDescription>
                            Share your unique link. When a friend signs up, you both get extra credits.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <Label htmlFor="referral">Your referral link</Label>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Input id="referral" readOnly value={referralLink} className="rounded-lg bg-muted/40" />
                            <Button onClick={handleCopy} variant="outline" className="gap-2 rounded-lg">
                                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                {copied ? "Copied" : "Copy link"}
                            </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Your code: <span className="font-semibold">1234</span>
                        </p>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}