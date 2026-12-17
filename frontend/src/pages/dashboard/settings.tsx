import { useEffect, useState } from "react";
import { Bell, Building2, Monitor, Moon, Palette, Sun, Trash2, UserPlus, Wrench, X } from "lucide-react";
import DashboardLayout from "../../layouts/dashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Label } from "../../components/ui/label";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Switch } from "../../components/ui/switch";
import { cn } from "cn";
import { api } from "../../services/api";
import { getTheme, setTheme, type Theme } from "../../lib/theme";

export default function Settings() {
    return (
        <DashboardLayout>
            <div className="mx-auto w-full space-y-6">
                <div className="flex flex-col md:flex-row w-full gap-4">
                    <AppearanceCard />
                    <NotificationsCard />
                </div>
                <OrganisationCard />
                <DeleteAccountCard />
            </div>
        </DashboardLayout>
    );
}


const THEMES = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
    { value: "custom", label: "Custom", icon: Wrench },
] as const;

function AppearanceCard() {
    const [theme, setSelected] = useState<Theme>(getTheme);

    const choose = (value: Theme) => {
        setSelected(value);
        setTheme(value);
    };

    return (
        <Card className="rounded-lg w-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Palette className="h-5 w-5" /> Appearance
                </CardTitle>
                <CardDescription>Choose how the app looks to you</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 gap-3">
                    {THEMES.map(({ value, label, icon: Icon }) => (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={theme === value}
                            onClick={() => choose(value)}
                            className={cn(
                                "flex w-full flex-col items-center gap-2 rounded-lg border p-4 text-sm font-medium transition-colors hover:bg-muted/40",
                                theme === value && "border-yellow-400 bg-yellow-400/10 ring-1 ring-yellow-400"
                            )}
                        >
                            <Icon className="h-5 w-5" />
                            {label}
                        </button>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

/* ---------- Notifications ---------- */

function NotificationsCard() {
    const [permission, setPermission] = useState<NotificationPermission | "unsupported">(() =>
        "Notification" in window ? Notification.permission : "unsupported"
    );
    // TODO: load and save these through your API
    const [emailAlerts, setEmailAlerts] = useState(true);
    const [productUpdates, setProductUpdates] = useState(false);

    const requestPermission = async () => setPermission(await Notification.requestPermission());

    return (
        <Card className="rounded-lg w-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Bell className="h-5 w-5" /> Notifications
                </CardTitle>
                <CardDescription>Decide what we can notify you about</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                <Row
                    title="Browser notifications"
                    description={
                        permission === "denied"
                            ? "Blocked. Allow notifications in your browser's site settings."
                            : permission === "unsupported"
                                ? "This browser doesn't support notifications."
                                : "Get alerts on this device."
                    }
                >
                    {permission === "default" ? (
                        <Button size="sm" variant="outline" onClick={requestPermission}>
                            Allow
                        </Button>
                    ) : (
                        <Badge variant={permission === "granted" ? "default" : "secondary"}>
                            {permission === "granted" ? "Allowed" : "Unavailable"}
                        </Badge>
                    )}
                </Row>
                <Row title="Email notifications" description="Important account activity.">
                    <Switch aria-label="Email notifications" checked={emailAlerts} onCheckedChange={setEmailAlerts} />
                </Row>
                <Row title="Product updates" description="New features and tips.">
                    <Switch aria-label="Product updates" checked={productUpdates} onCheckedChange={setProductUpdates} />
                </Row>
            </CardContent>
        </Card>
    );
}

function Row({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/40 px-4 py-3">
            <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="text-xs text-muted-foreground">{description}</p>
            </div>
            {children}
        </div>
    );
}

/* ---------- Organisation ---------- */

type Role = "admin" | "member";
type Member = { email: string; role: Role | "owner" };
type Organisation = { name: string; members: Member[] };

const ROLES = [
    { value: "admin", label: "Admin" },
    { value: "member", label: "Member" },
];

function RoleSelect({ value, onChange }: { value: Role; onChange: (role: Role) => void }) {
    return (
        <Select items={ROLES} value={value} onValueChange={(v) => v && onChange(v as Role)}>
            <SelectTrigger aria-label="Role" className="w-full rounded-lg sm:w-32">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                        {r.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

function OrganisationCard() {
    // TODO: replace this local state with your organisation API
    const [org, setOrg] = useState<Organisation | null>(null);
    const [ownerEmail, setOwnerEmail] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState<Role>("member");
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;
        api.get("/v1/user/me")
            .then((res) => {
                if (!ignore) setOwnerEmail((res.data.data ?? res.data).email);
            })
            .catch(() => {
                if (!ignore) setError("Couldn't load your account. Refresh and try again.");
            });
        return () => {
            ignore = true;
        };
    }, []);

    const createOrg = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !ownerEmail) return;
        setOrg({ name: name.trim(), members: [{ email: ownerEmail, role: "owner" }] });
    };

    const invite = (e: React.FormEvent) => {
        e.preventDefault();
        const value = email.trim().toLowerCase();
        if (!org || !value) return;
        if (org.members.some((m) => m.email.toLowerCase() === value)) {
            setError("That person is already a member.");
            return;
        }
        setOrg({ ...org, members: [...org.members, { email: value, role }] });
        setEmail("");
        setError("");
    };

    const changeRole = (target: string, next: Role) =>
        setOrg((o) => o && { ...o, members: o.members.map((m) => (m.email === target ? { ...m, role: next } : m)) });

    const removeMember = (target: string) =>
        setOrg((o) => o && { ...o, members: o.members.filter((m) => m.email !== target) });

    return (
        <Card className="rounded-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Building2 className="h-5 w-5" /> Organisation
                </CardTitle>
                <CardDescription>
                    {org ? `Manage ${org.name} and its members` : "Create an organisation to work with your team"}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
                {error && <p className="text-sm text-destructive">{error}</p>}

                {!org ? (
                    <form onSubmit={createOrg} className="space-y-2">
                        <Label htmlFor="orgName">Organisation name</Label>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Input id="orgName" className="rounded-lg" value={name} onChange={(e) => setName(e.target.value)} />
                            <Button type="submit" className="rounded-lg" disabled={!name.trim() || !ownerEmail}>
                                Create
                            </Button>
                        </div>
                    </form>
                ) : (
                    <>
                        <form onSubmit={invite} className="space-y-2">
                            <Label htmlFor="invite">Invite member</Label>
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <Input
                                    id="invite"
                                    type="email"
                                    required
                                    placeholder="name@company.com"
                                    className="rounded-lg"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                                <RoleSelect value={role} onChange={setRole} />
                                <Button type="submit" className="gap-2 rounded-lg">
                                    <UserPlus className="h-4 w-4" /> Invite
                                </Button>
                            </div>
                        </form>

                        <div className="space-y-2">
                            <Label>Members ({org.members.length})</Label>
                            <ul className="divide-y rounded-lg border">
                                {org.members.map((m) => (
                                    <li key={m.email} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                                        <span className="text-sm font-medium">{m.email}</span>
                                        {m.role === "owner" ? (
                                            <Badge variant="secondary">Owner</Badge>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <RoleSelect value={m.role} onChange={(r) => changeRole(m.email, r)} />
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label={`Remove ${m.email}`}
                                                    onClick={() => removeMember(m.email)}
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}

/* ---------- Delete account ---------- */

function DeleteAccountCard() {
    const [confirming, setConfirming] = useState(false);
    const [text, setText] = useState("");

    const handleDelete = (e: React.FormEvent) => {
        e.preventDefault();
        if (text !== "DELETE") return;
        // TODO: call your delete-account API, then sign out
        console.log("delete account");
    };

    return (
        <Card className="rounded-lg border-destructive/40">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-destructive">
                    <Trash2 className="h-5 w-5" /> Delete account
                </CardTitle>
                <CardDescription>Permanently remove your account and data. This can't be undone.</CardDescription>
            </CardHeader>
            <CardContent>
                {!confirming ? (
                    <Button variant="destructive" className="rounded-lg" onClick={() => setConfirming(true)}>
                        Delete my account
                    </Button>
                ) : (
                    <form onSubmit={handleDelete} className="space-y-2">
                        <Label htmlFor="confirmDelete">Type DELETE to confirm</Label>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Input id="confirmDelete" className="rounded-lg" value={text} onChange={(e) => setText(e.target.value)} />
                            <Button type="submit" variant="destructive" className="rounded-lg" disabled={text !== "DELETE"}>
                                Confirm delete
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-lg"
                                onClick={() => {
                                    setConfirming(false);
                                    setText("");
                                }}
                            >
                                Cancel
                            </Button>
                        </div>
                    </form>
                )}
            </CardContent>
        </Card>
    );
}