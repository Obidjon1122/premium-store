import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { comparePassword, signToken } from '@/lib/auth'

const loginAttempts = new Map<string, { count: number; lastAttempt: number }>()

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'

  // Rate limiting
  const attempts = loginAttempts.get(ip)
  if (attempts && attempts.count >= 5) {
    const timeSince = Date.now() - attempts.lastAttempt
    if (timeSince < 15 * 60 * 1000) {
      return NextResponse.json(
        { error: 'Too many attempts. Try again in 15 minutes.' },
        { status: 429 }
      )
    }
    loginAttempts.delete(ip)
  }

  try {
    const { username, password } = await request.json()

    // Check super admin recovery
    if (username === 'admin' && password === process.env.SUPER_ADMIN_RECOVERY_PASSWORD) {
      const admin = await prisma.admin.findUnique({ where: { username: 'admin' } })
      if (admin) {
        const token = signToken({ adminId: admin.id, username: admin.username, role: admin.role })
        const response = NextResponse.json({ success: true, admin: { id: admin.id, username: admin.username, role: admin.role } })
        response.cookies.set('admin_token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24,
          path: '/',
        })
        loginAttempts.delete(ip)
        return response
      }
    }

    const admin = await prisma.admin.findUnique({ where: { username } })
    if (!admin || !comparePassword(password, admin.passwordHash)) {
      const current = loginAttempts.get(ip) || { count: 0, lastAttempt: 0 }
      loginAttempts.set(ip, { count: current.count + 1, lastAttempt: Date.now() })
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    const token = signToken({ adminId: admin.id, username: admin.username, role: admin.role })
    const response = NextResponse.json({
      success: true,
      admin: { id: admin.id, username: admin.username, role: admin.role },
    })

    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
      path: '/',
    })

    loginAttempts.delete(ip)
    return response
  } catch (error) {
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}
