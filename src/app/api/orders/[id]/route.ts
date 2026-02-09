import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { notifyStatusChange } from '@/lib/telegram'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const order = await prisma.order.findFirst({
    where: { OR: [{ id }, { orderNumber: id }] },
    include: {
      items: { include: { product: { include: { media: true } } } },
      customer: true,
    },
  })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(order)
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const body = await request.json()
    const order = await prisma.order.update({
      where: { id },
      data: {
        status: body.status,
        deadline: body.deadline ? new Date(body.deadline) : undefined,
      },
      include: { items: { include: { product: true } } },
    })

    if (body.status) {
      notifyStatusChange({
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        status: body.status,
      }).catch(console.error)
    }

    return NextResponse.json(order)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}
