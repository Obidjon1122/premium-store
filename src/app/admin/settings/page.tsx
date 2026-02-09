'use client'
import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [passwordError, setPasswordError] = useState('')

  useEffect(() => {
    fetch('/api/settings').then((r) => r.json()).then((d) => { setSettings(d); setLoading(false) })
  }, [])

  const handleSave = async () => {
    setSaving(true)
    await fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) })
    setSaving(false)
    alert('Saqlandi!')
  }

  const handleChangePassword = async () => {
    setPasswordError('')
    if (passwords.newPassword !== passwords.confirmPassword) { setPasswordError('Parollar mos kelmaydi'); return }
    if (passwords.newPassword.length < 6) { setPasswordError('Parol kamida 6 ta belgidan iborat bo\'lishi kerak'); return }
    const res = await fetch('/api/auth/change-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword }) })
    if (!res.ok) { const data = await res.json(); setPasswordError(data.error || 'Xatolik'); return }
    setShowPasswordModal(false)
    setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
    alert('Parol o\'zgartirildi!')
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/admin/login'
  }

  const updateSetting = (key: string, value: string) => setSettings((prev) => ({ ...prev, [key]: value }))

  if (loading) return <AdminLayout><div className="text-center py-20 text-cream/40">Yuklanmoqda...</div></AdminLayout>

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-3xl">
        <h1 className="text-2xl font-bold text-gradient-gold">Sozlamalar</h1>

        <Card hover={false}>
          <h3 className="text-lg font-semibold text-cream mb-4">Do&apos;kon ma&apos;lumotlari</h3>
          <div className="space-y-4">
            <Input label="Do'kon nomi (UZ)" value={settings.store_name_uz || ''} onChange={(e) => updateSetting('store_name_uz', e.target.value)} />
            <Input label="Do'kon nomi (RU)" value={settings.store_name_ru || ''} onChange={(e) => updateSetting('store_name_ru', e.target.value)} />
            <Input label="Do'kon nomi (EN)" value={settings.store_name_en || ''} onChange={(e) => updateSetting('store_name_en', e.target.value)} />
            <Input label="Haqida (UZ)" value={settings.store_about_uz || ''} onChange={(e) => updateSetting('store_about_uz', e.target.value)} />
            <Input label="Haqida (RU)" value={settings.store_about_ru || ''} onChange={(e) => updateSetting('store_about_ru', e.target.value)} />
            <Input label="Haqida (EN)" value={settings.store_about_en || ''} onChange={(e) => updateSetting('store_about_en', e.target.value)} />
          </div>
        </Card>

        <Card hover={false}>
          <h3 className="text-lg font-semibold text-cream mb-4">Kontaktlar</h3>
          <div className="space-y-4">
            <Input label="Asosiy telefon" value={settings.phone_primary || ''} onChange={(e) => updateSetting('phone_primary', e.target.value)} />
            <Input label="Qo'shimcha telefon" value={settings.phone_secondary || ''} onChange={(e) => updateSetting('phone_secondary', e.target.value)} />
            <Input label="Telegram" value={settings.telegram_link || ''} onChange={(e) => updateSetting('telegram_link', e.target.value)} />
          </div>
        </Card>

        <Button size="lg" onClick={handleSave} loading={saving} className="w-full">Saqlash 💾</Button>

        <Card hover={false}>
          <h3 className="text-lg font-semibold text-cream mb-4">Hisob</h3>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setShowPasswordModal(true)}>🔑 Parolni o&apos;zgartirish</Button>
            <Button variant="ghost" onClick={handleLogout}>🚪 Chiqish</Button>
          </div>
        </Card>

        <Modal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Parolni o'zgartirish">
          <div className="space-y-4">
            {passwordError && <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">{passwordError}</div>}
            <Input label="Joriy parol" type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({...passwords, currentPassword: e.target.value})} />
            <Input label="Yangi parol" type="password" value={passwords.newPassword} onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})} />
            <Input label="Yangi parolni tasdiqlang" type="password" value={passwords.confirmPassword} onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})} />
            <Button onClick={handleChangePassword} className="w-full">O&apos;zgartirish</Button>
          </div>
        </Modal>
      </div>
    </AdminLayout>
  )
}
