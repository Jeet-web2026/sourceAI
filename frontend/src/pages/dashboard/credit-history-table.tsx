import { useMemo, useState } from "react";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { CalendarIcon, Search, X } from "lucide-react";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../../components/ui/table";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Calendar } from "../../components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "../../components/ui/popover";

export type LedgerEntry = {
    id: string;
    date: string;
    activity: string;
    type: "used" | "added";
    credits: number;
};

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const endOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999).getTime();

export function CreditHistoryTable({ entries }: { entries: LedgerEntry[] }) {
    const [search, setSearch] = useState("");
    const [range, setRange] = useState<DateRange | undefined>();

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const from = range?.from ? startOfDay(range.from) : null;
        // While only the first date is picked, filter from that day onward
        const to = range?.to ? endOfDay(range.to) : null;

        return entries.filter((row) => {
            const time = new Date(row.date).getTime();
            if (from !== null && time < from) return false;
            if (to !== null && time > to) return false;
            if (q && !row.activity.toLowerCase().includes(q)) return false;
            return true;
        });
    }, [entries, search, range]);

    const hasFilters = search !== "" || !!range?.from;

    const clearFilters = () => {
        setSearch("");
        setRange(undefined);
    };

    const rangeLabel = range?.from
        ? range.to
            ? `${format(range.from, "d MMM yyyy")} – ${format(range.to, "d MMM yyyy")}`
            : format(range.from, "d MMM yyyy")
        : "Pick a date range";

    return (
        <section className="rounded-lg border bg-white">
            <div className="border-b px-5 py-4">
                <h2 className="text-base font-semibold text-neutral-900">Credit history</h2>
                <p className="text-sm text-neutral-500">Document usage and credit purchases.</p>
            </div>

            <div className="flex flex-col gap-3 border-b px-5 py-3 md:flex-row md:items-center">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
                    <Input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by activity…"
                        aria-label="Search by activity"
                        className="pl-9 rounded-sm"
                    />
                </div>

                <Popover>
                    <PopoverTrigger>
                        <div className="w-full justify-start flex items-center border px-2 py-1 rounded-sm cursor-pointer font-normal md:w-[280px]">
                            <CalendarIcon className="mr-2 size-4 text-neutral-500" />
                            <span className={range?.from ? "text-neutral-900" : "text-neutral-500"}>
                                {rangeLabel}
                            </span>
                        </div>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                        <Calendar
                            mode="range"
                            selected={range}
                            onSelect={setRange}
                            numberOfMonths={2}
                            defaultMonth={range?.from}
                            disabled={{ after: new Date() }}
                        />
                    </PopoverContent>
                </Popover>

                {hasFilters && (
                    <Button type="button" variant="ghost" onClick={clearFilters}>
                        <X className="mr-1 size-4" />
                        Clear
                    </Button>
                )}
            </div>

            {entries.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-neutral-500">No activity yet.</p>
            ) : filtered.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-neutral-500">
                    No entries match your filters.
                </p>
            ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="pl-5 text-neutral-500">Date</TableHead>
                            <TableHead className="text-neutral-500">Activity</TableHead>
                            <TableHead className="text-neutral-500">Type</TableHead>
                            <TableHead className="pr-5 text-right text-neutral-500">Credits</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.map((row) => (
                            <TableRow key={row.id}>
                                <TableCell className="whitespace-nowrap pl-5 text-neutral-600">
                                    {formatDate(row.date)}
                                </TableCell>
                                <TableCell className="font-medium text-neutral-900">{row.activity}</TableCell>
                                <TableCell>
                                    <span
                                        className={
                                            row.type === "added"
                                                ? "rounded-full border border-green-200 bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700"
                                                : "rounded-full border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700"
                                        }
                                    >
                                        {row.type === "added" ? "Added" : "Used"}
                                    </span>
                                </TableCell>
                                <TableCell
                                    className={`pr-5 text-right font-medium tabular-nums ${row.type === "added" ? "text-green-700" : "text-red-500"
                                        }`}
                                >
                                    {row.type === "added" ? "+" : "−"}
                                    {row.credits}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            )}
        </section>
    );
}