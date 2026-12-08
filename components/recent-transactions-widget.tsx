'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { ArrowRight, Wallet } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TransactionIndicators } from '@/components/transaction-indicators'
import { TransactionDetailModal } from '@/components/transaction-detail-modal'
import { useRecentTransactions, useTransactionsWithOutbox } from '@/hooks/use-transactions'
import type { Transaction } from '@/lib/types'
import { cn } from '@/lib/utils'

// A short list of the latest transactions, the ones saved on this device but not yet synced included,
// so a duplicate is easy to spot before adding and the one just saved shows up right away
export function RecentTransactionsWidget({ limit = 5, className }: { limit?: number; className?: string }) {
  const { data, dataUpdatedAt } = useRecentTransactions()
  const transactions = useTransactionsWithOutbox(data, dataUpdatedAt)
  const [selected, setSelected] = useState<Transaction | null>(null)

  const recent = useMemo(
    () => [...(transactions ?? [])].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, limit),
    [transactions, limit]
  )

  if (recent.length === 0) return null

  return (
    <Card className={cn('py-4 gap-2', className)}>
      <div className="flex items-center justify-between px-4">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Wallet className="h-4 w-4 text-primary" />
          Recent transactions
        </h2>
        <Link
          href="/transactions"
          className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors outline-none focus-visible:ring-1 focus-visible:ring-primary rounded-sm px-1"
        >
          View all
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <CardContent className="px-2">
        <ul className="divide-y">
          {recent.map((transaction) => (
            <li key={transaction.transactionId}>
              <button
                type="button"
                onClick={() => setSelected(transaction)}
                className="w-full flex justify-between items-center gap-3 px-2 py-2 text-left rounded-md hover:bg-muted/60 transition-colors outline-none focus-visible:ring-1 focus-visible:ring-primary group"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-medium leading-tight truncate group-hover:text-primary transition-colors">
                      {transaction.what}
                    </p>
                    <TransactionIndicators transaction={transaction} />
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 font-normal border-none">
                      {transaction.category}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                      {formatDistanceToNow(transaction.timestamp, { addSuffix: true })}
                    </span>
                  </div>
                </div>
                <p className="text-sm font-bold shrink-0 whitespace-nowrap">
                  {transaction.amountOriginal.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  <span className="text-[10px] text-muted-foreground font-medium uppercase ml-1">{transaction.currency}</span>
                </p>
              </button>
            </li>
          ))}
        </ul>
      </CardContent>
      <TransactionDetailModal transaction={selected} open={selected !== null} onClose={() => setSelected(null)} />
    </Card>
  )
}
