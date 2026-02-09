'use client'
import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatPrice, formatDate } from '@/lib/utils'

interface Order {
  id: string; orderNumber: string; customerName: string; customerPhone: string
  deliveryType: string; status: string; isNewCustomer: boolean
  deadline: string | null; totalAmount: number; createdAt: string
  items: { id: string; quantity: number; price: number; product: { nameUz: string } }[]
  customer: { orderCount: number }
}

const statuses = ['RECEIVED', 'PROCESSING', 'READY', 'DELIVERING', 'DELIVERED']
const statusLabels: Record<string, string> = { RECEIVED: 'Qabul qilindi', PROCESSING: 'Ishlanmoqda', READY: 'Tayyor', DELIVERING: 'Yetkazilmoqda', DELIVERED: 'Topshirildi' }
const statusVariants: Record<string, 'gold' | 'green' | 'blue' | 'red' | 'gray'> = { RECEIVED: 'blue', PROCESSING: 'gold', READY: 'green', DELIVERING: 'gold', DELIVERED: 'gray' }
const deliveryLabels: Record<string, string> = { PICKUP: "O'zi olib ketadi", DELIVERY: 'Dastavka', CORPORATE: 'Korxonadan' }

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const loadOrders = () => {
    const params = filterStatus ? `?status=${filterStatus}` : ''
    fetch(`/api/orders${params}`).then((r) => r.json()).then((data) => { setOrders(data); setLoading(false) })
  }
  useEffect(() => { loadOrders() }, [filterStatus])

  const updateStatus = async (orderId: string, status: string) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    loadOrders()
    if (selectedOrder?.id === orderId) setSelectedOrder({ ...selectedOrder, status })
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gradient-gold">Buyurtmalar</h1>
          <div className="text-cream/40 text-sm">{orders.length} ta buyurtma</div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          <button onClick={() => setFilterStatus('')} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${!filterStatus ? 'bg-gold text-brown' : 'bg-brown-light/50 text-cream/70 border border-gold/20'}`}>
            Barchasi
          </button>
          {statuses.map((s) => (
            <button key={s} onClick={() => setFilterStatus(s)} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${filterStatus === s ? 'bg-gold text-brown' : 'bg-brown-light/50 text-cream/70 border border-gold/20'}`}>
              {statusLabels[s]}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20 text-cream/40">Yuklanmoqda...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 text-cream/40">Buyurtmalar topilmadi</div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <Card key={order.id} hover={false} className="cursor-pointer" onClick={() => setSelectedOrder(order)}>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-gold font-bold">#{order.orderNumber}</span>
                      {order.isNewCustomer ? <Badge variant="blue">🆕 Yangi</Badge> : <Badge variant="green">⭐️ Doimiy</Badge>}
                    </div>
                    <p className="text-cream text-sm">{order.customerName} • {order.customerPhone}</p>
                    <p className="text-cream/40 text-xs">{deliveryLabels[order.deliveryType]} • {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-gold font-bold">{formatPrice(order.totalAmount)}</p>
                      {order.deadline && <p className="text-cream/40 text-xs">⏰ {formatDate(order.deadline)}</p>}
                    </div>
                    <Badge variant={statusVariants[order.status]}>{statusLabels[order.status]}</Badge>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Modal isOpen={!!selectedOrder} onClose={() => setSelectedOrder(null)} title={`Buyurtma #${selectedOrder?.orderNumber || ''}`}>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-cream/50">Mijoz:</span><p className="text-cream font-medium">{selectedOrder.customerName}</p></div>
                <div><span className="text-cream/50">Telefon:</span><p className="text-cream font-medium">{selectedOrder.customerPhone}</p></div>
                <div><span className="text-cream/50">Turi:</span><p className="text-cream font-medium">{deliveryLabels[selectedOrder.deliveryType]}</p></div>
                <div><span className="text-cream/50">Buyurtmalar soni:</span><p className="text-cream font-medium">{selectedOrder.customer?.orderCount || 1}</p></div>
              </div>
              <div className="border-t border-gold/10 pt-4">
                <h4 className="text-sm text-cream/50 mb-2">Mahsulotlar:</h4>
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="flex justify-between py-1 text-sm">
                    <span className="text-cream">{item.product.nameUz} x{item.quantity}</span>
                    <span className="text-gold">{formatPrice(item.price)}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 border-t border-gold/10 font-bold">
                  <span className="text-cream">Jami:</span>
                  <span className="text-gold">{formatPrice(selectedOrder.totalAmount)}</span>
                </div>
              </div>
              <div className="border-t border-gold/10 pt-4">
                <h4 className="text-sm text-cream/50 mb-3">Statusni o&apos;zgartirish:</h4>
                <div className="flex flex-wrap gap-2">
                  {statuses.map((s) => (
                    <Button key={s} size="sm" variant={selectedOrder.status === s ? 'primary' : 'secondary'} onClick={() => updateStatus(selectedOrder.id, s)}>
                      {statusLabels[s]}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </AdminLayout>
  )
}
