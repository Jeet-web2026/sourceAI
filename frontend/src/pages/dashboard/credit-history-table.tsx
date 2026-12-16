import {
    Table, TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../../components/ui/table";


export type LedgerEntry = {
    id: string;
    date: string;
    activity: string;
    type: "used" | "added";
    credits: number;
};

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export function CreditHistoryTable({ entries }: { entries: LedgerEntry[] }) {
    return (
        <section className="rounded-lg border bg-white">
            <div className="border-b px-5 py-4">
                <h2 className="text-base font-semibold text-neutral-900">Credit history</h2>
                <p className="text-sm text-neutral-500">Document usage and credit purchases.</p>
            </div>

            {entries.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-neutral-500">No activity yet.</p>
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
                        {entries.map((row) => (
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
                                    className={`pr-5 text-right font-medium tabular-nums ${row.type === "added" ? "text-green-700" : "text-neutral-900"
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