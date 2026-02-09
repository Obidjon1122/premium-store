'use client'
import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'

interface AuditLog {
  id: string; action: string; entity: string; entityId: string | null
  details: string | null; createdAt: string
  admin: { username: string; role: string }
}

const actionVariants: Record<string, 'green' | 'gold' | 'red'> = { CREATE: 'green', UPDATE: 'gold', DELETE: 'red' }

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetch(`/api/audit?page=${page}&limit=30`)
      .then((r) => r.json())
      .then((data) => { setLogs(data.logs || []); setTotalPages(data.totalPages || 1); setLoading(false) })
  }, [page])

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gradient-gold">Audit Log</h1>

        {loading ? (
          <div className="text-center py-20 text-cream/40">Yuklanmoqda...</div>
        ) : logs.length === 0 ? (
          <div className="text-center py-20 text-cream/40">Loglar yo&apos;q</div>
        ) : (
          <Card hover={false}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-cream/50 border-b border-gold/10">
                    <th className="py-3 text-left">Vaqt</th>
                    <th className="py-3 text-left">Admin</th>
                    <th className="py-3 text-left">Amal</th>
                    <th className="py-3 text-left">Ob&apos;ekt</th>
                    <th className="py-3 text-left">Tafsilot</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id} className="border-b border-gold/5 hover:bg-gold/5">
                      <td className="py-3 text-cream/40 whitespace-nowrap">{formatDate(log.createdAt)}</td>
                      <td className="py-3 text-cream">{log.admin.username}</td>
                      <td className="py-3"><Badge variant={actionVariants[log.action] || 'gray'}>{log.action}</Badge></td>
                      <td className="py-3 text-cream/70">{log.entity} {log.entityId ? `#${log.entityId.slice(0, 8)}` : ''}</td>
                      <td className="py-3 text-cream/40 max-w-xs truncate">{log.details || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-4 pt-4 border-t border-gold/10">
                <Button size="sm" variant="secondary" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>←</Button>
                <span className="text-cream/50 text-sm">{page} / {totalPages}</span>
                <Button size="sm" variant="secondary" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>→</Button>
              </div>
            )}
          </Card>
        )}
      </div>
    </AdminLayout>
  )
}
