import { CreditCard, Info, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const COLUMNS = ["Batch / crop", "Amount", "Transaction ID", "Payment method", "Payment status", "Date"] as const;

/**
 * Payment History (Task 17).
 *
 * The Payment backend (Task 14) is intentionally not implemented yet, so this
 * page MUST NOT fabricate records or call a non-existent endpoint. We show the
 * real, final table structure plus a clear integration-pending state so the
 * future API can be wired in without redesigning the page.
 */
export function UserPayments() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Payment History</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your payment records for KrishiHaat pre-orders.
        </p>
      </div>

      <Card className="border-primary/15 bg-primary/[0.03] shadow-sm">
        <CardContent className="flex flex-col gap-4 py-5 sm:flex-row sm:items-start">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Info className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-medium text-foreground">Payment records will appear here after payment integration</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Secure online payment (SSLCommerz) is not connected yet. Once the payment module is enabled,
              this page will show your real transaction records — including the batch/crop, amount,
              transaction ID, payment method, payment status, and date. No payment has been recorded for your
              account through this system yet.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Badge variant="outline" className="border-primary/20 bg-background text-foreground/80">
                <ShieldCheck className="size-3" aria-hidden="true" />
                No fake records
              </Badge>
              <Badge variant="outline" className="border-border bg-background text-foreground/80">
                Integration pending (Task 14)
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Transactions</CardTitle>
          <CardDescription>
            The table below shows the information that will be recorded for each payment.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border md:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  {COLUMNS.map((col) => (
                    <TableHead key={col}>{col}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={COLUMNS.length} className="py-14">
                    <div className="flex flex-col items-center justify-center text-center">
                      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <CreditCard className="size-6" aria-hidden="true" />
                      </span>
                      <p className="mt-4 font-medium text-foreground">Payment history not available yet</p>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                        Payment history isn&apos;t available until the payment system is connected. When it is,
                        your verified payment records will be listed here automatically.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards (structure preview / empty state) */}
          <div className="grid gap-3 md:hidden">
            <div className="rounded-xl border border-dashed border-border bg-muted/10 p-5">
              <div className="flex flex-col items-center text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <CreditCard className="size-6" aria-hidden="true" />
                </span>
                <p className="mt-4 font-medium text-foreground">Payment history not available yet</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Payment history isn&apos;t available until the payment system is connected. Your verified
                  records will appear here automatically.
                </p>
              </div>
              <div className="mt-5 space-y-2 rounded-lg border border-border/70 bg-card/60 p-3 text-xs text-muted-foreground">
                <p className="font-medium text-foreground/80">What will be shown per payment</p>
                <ul className="list-inside list-disc space-y-1">
                  <li>Batch / crop</li>
                  <li>Amount (BDT)</li>
                  <li>Transaction ID</li>
                  <li>Payment method</li>
                  <li>Payment status (VALID, FAILED, CANCELLED)</li>
                  <li>Date</li>
                </ul>
              </div>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Status values will follow the payment gateway result: <span className="font-medium text-foreground/80">VALID</span>,{" "}
            <span className="font-medium text-foreground/80">FAILED</span>, or{" "}
            <span className="font-medium text-foreground/80">CANCELLED</span>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

