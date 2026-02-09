'use client'
import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { formatPrice } from '@/lib/utils'

interface Product {
  id: string; nameUz: string; nameRu: string; nameEn: string
  descriptionUz: string; descriptionRu: string; descriptionEn: string
  price: number; categoryId: string; preparationTimePerUnit: number; isActive: boolean
  media: { id: string; url: string; type: string }[]
  category: { nameUz: string }
}
interface Category { id: string; nameUz: string; nameRu: string; nameEn: string }

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [form, setForm] = useState({ nameUz: '', nameRu: '', nameEn: '', descriptionUz: '', descriptionRu: '', descriptionEn: '', price: 0, categoryId: '', preparationTimePerUnit: 30 })
  const [saving, setSaving] = useState(false)

  const loadData = () => {
    Promise.all([
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/categories').then((r) => r.json()),
    ]).then(([prods, cats]) => { setProducts(prods); setCategories(cats); setLoading(false) })
  }
  useEffect(() => { loadData() }, [])

  const openAdd = () => {
    setEditProduct(null)
    setForm({ nameUz: '', nameRu: '', nameEn: '', descriptionUz: '', descriptionRu: '', descriptionEn: '', price: 0, categoryId: categories[0]?.id || '', preparationTimePerUnit: 30 })
    setShowModal(true)
  }
  const openEdit = (p: Product) => {
    setEditProduct(p)
    setForm({ nameUz: p.nameUz, nameRu: p.nameRu, nameEn: p.nameEn, descriptionUz: p.descriptionUz, descriptionRu: p.descriptionRu, descriptionEn: p.descriptionEn, price: p.price, categoryId: p.categoryId, preparationTimePerUnit: p.preparationTimePerUnit })
    setShowModal(true)
  }
  const handleSave = async () => {
    setSaving(true)
    const url = editProduct ? `/api/products/${editProduct.id}` : '/api/products'
    const method = editProduct ? 'PUT' : 'POST'
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    setShowModal(false); setSaving(false); loadData()
  }
  const handleDelete = async (id: string) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return
    await fetch(`/api/products/${id}`, { method: 'DELETE' })
    loadData()
  }
  const handleFileUpload = async (productId: string, file: File) => {
    const fd = new FormData()
    fd.append('file', file); fd.append('productId', productId)
    fd.append('type', file.type.startsWith('video') ? 'VIDEO' : file.name.endsWith('.gif') ? 'GIF' : 'IMAGE')
    await fetch('/api/upload', { method: 'POST', body: fd })
    loadData()
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gradient-gold">Mahsulotlar</h1>
          <Button onClick={openAdd}>+ Yangi Mahsulot</Button>
        </div>

        {loading ? (
          <div className="text-center py-20 text-cream/40">Yuklanmoqda...</div>
        ) : (
          <div className="grid gap-4">
            {products.map((product) => (
              <Card key={product.id} hover={false} className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg bg-brown-medium overflow-hidden flex-shrink-0">
                  {product.media[0] ? (
                    <img src={product.media[0].url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-cream/20">📦</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-cream truncate">{product.nameUz}</h3>
                  <p className="text-cream/40 text-sm">{product.category.nameUz}</p>
                </div>
                <div className="text-gold font-bold">{formatPrice(product.price)}</div>
                <Badge variant={product.isActive ? 'green' : 'red'}>{product.isActive ? 'Aktiv' : 'Noaktiv'}</Badge>
                <div className="flex gap-2">
                  <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-brown border border-gold/20 text-cream/70 text-sm hover:border-gold/40 transition-all">
                    📎
                    <input type="file" className="hidden" accept="image/*,video/*,.gif" onChange={(e) => e.target.files?.[0] && handleFileUpload(product.id, e.target.files[0])} />
                  </label>
                  <Button size="sm" variant="secondary" onClick={() => openEdit(product)}>✏️</Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(product.id)}>🗑️</Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editProduct ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            <Input label="Nomi (UZ)" value={form.nameUz} onChange={(e) => setForm({...form, nameUz: e.target.value})} />
            <Input label="Nomi (RU)" value={form.nameRu} onChange={(e) => setForm({...form, nameRu: e.target.value})} />
            <Input label="Nomi (EN)" value={form.nameEn} onChange={(e) => setForm({...form, nameEn: e.target.value})} />
            <Input label="Tavsif (UZ)" value={form.descriptionUz} onChange={(e) => setForm({...form, descriptionUz: e.target.value})} />
            <Input label="Tavsif (RU)" value={form.descriptionRu} onChange={(e) => setForm({...form, descriptionRu: e.target.value})} />
            <Input label="Tavsif (EN)" value={form.descriptionEn} onChange={(e) => setForm({...form, descriptionEn: e.target.value})} />
            <Input label="Narxi" type="number" value={form.price} onChange={(e) => setForm({...form, price: Number(e.target.value)})} />
            <Select label="Kategoriya" value={form.categoryId} onChange={(e) => setForm({...form, categoryId: e.target.value})} options={categories.map((c) => ({ value: c.id, label: c.nameUz }))} />
            <Input label="Tayyorlanish vaqti (min)" type="number" value={form.preparationTimePerUnit} onChange={(e) => setForm({...form, preparationTimePerUnit: Number(e.target.value)})} />
          </div>
          <div className="flex gap-3 mt-6">
            <Button variant="secondary" onClick={() => setShowModal(false)} className="flex-1">Bekor qilish</Button>
            <Button onClick={handleSave} loading={saving} className="flex-1">Saqlash</Button>
          </div>
        </Modal>
      </div>
    </AdminLayout>
  )
}
