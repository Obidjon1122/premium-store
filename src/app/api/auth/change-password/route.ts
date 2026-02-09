import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdminFromCookies, comparePassword, hashPassword } from '@/lib/auth'

export async function POST(request: NextRequest) {
  const admin = await getAdminFromCookies()
  if (!admin) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const { currentPassword, newPassword } = await request.json()

    const dbAdmin = await prisma.admin.findUnique({ where: { id: admin.adminId } })
    if (!dbAdmin || !comparePassword(currentPassword, dbAdmin.passwordHash)) {
      return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 })
    }

    await prisma.admin.update({
      where: { id: admin.adminId },
      data: { passwordHash: hashPassword(newPassword) },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to change password' }, { status: 500 })
  }
}
