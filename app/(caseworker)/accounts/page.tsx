import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AccountActiveButton } from "../../../components/staff/AccountActiveButton";
import { CreateAccountForm } from "../../../components/staff/CreateAccountForm";
import { listAccounts } from "../../../lib/accounts";
import { getCurrentUser } from "../../../lib/auth";
import { formatDateTime } from "../../../lib/format";
import { ROLE_LABEL } from "../../../lib/staff-labels";

function Card({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="rounded-xl bg-surface-container-lowest p-4 shadow-sm md:p-5">
            <h2 className="text-base font-bold">{title}</h2>
            <div className="mt-3">{children}</div>
        </section>
    );
}

export default async function AccountsPage() {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
    // Case workers have no business here. The proxy also blocks this page.
    if (user.role !== "CAMP_ADMIN") redirect("/dashboard");

    const accounts = await listAccounts(user.campId);

    return (
        <>
            <h1 className="text-2xl font-bold">Accounts</h1>
            <p className="mt-1 text-sm text-on-surface-variant">
                The people who can log in to this camp&apos;s SafeVoice.
            </p>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <Card title={`Staff (${accounts.length})`}>
                        <ul className="flex flex-col">
                            {accounts.map((account) => (
                                <li
                                    key={account.id}
                                    className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant py-3 last:border-b-0"
                                >
                                    <div className="min-w-0">
                                        <p className="flex flex-wrap items-center gap-2 font-semibold">
                                            <span className="truncate">{account.displayName}</span>
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${account.isActive
                                                    ? "bg-primary-container text-on-primary-container"
                                                    : "border border-outline text-on-surface-variant"
                                                    }`}
                                            >
                                                {account.isActive ? "Active" : "Deactivated"}
                                            </span>
                                        </p>
                                        <p className="truncate text-sm text-on-surface-variant">
                                            {account.email}
                                        </p>
                                        <p className="text-xs text-on-surface-variant">
                                            {ROLE_LABEL[account.role] ?? account.role} · Last login{" "}
                                            {account.lastLoginAt
                                                ? formatDateTime(account.lastLoginAt)
                                                : "never"}
                                        </p>
                                    </div>
                                    {account.id !== user.id && (
                                        <AccountActiveButton
                                            id={account.id}
                                            name={account.displayName}
                                            isActive={account.isActive}
                                        />
                                    )}
                                </li>
                            ))}
                        </ul>
                    </Card>
                </div>

                <Card title="Add a staff account">
                    <CreateAccountForm />
                </Card>
            </div>
        </>
    );
}