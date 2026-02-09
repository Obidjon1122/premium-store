import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '50')

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      include: { admin: { select: { username: true, role: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.auditLog.count(),
  ])

  return NextResponse.json({ logs, total, page, totalPages: Math.ceil(total / limit) })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const log = await prisma.auditLog.create({
      data: {
        adminId: body.adminId,
        action: body.action,
        entity: body.entity,
        entityId: body.entityId,
        details: body.details ? JSON.stringify(body.details) : null,
      },
    })
    return NextResponse.json(log, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create audit log' }, { status: 500 })
  }
}
