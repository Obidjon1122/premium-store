import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateOrderNumber, calculatePreparationTime, getDeadline } from '@/lib/utils'
import { notifyNewOrder } from '@/lib/telegram'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const where: Record<string, unknown> = {}
  if (status) where.status = status

  const orders = await prisma.order.findMany({
    where,
    include: {
      items: { include: { product: true } },
      customer: true,
    },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(orders)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customerName, customerPhone, deliveryType, items } = body

    // Find or create customer
    let customer = await prisma.customer.findUnique({ where: { phone: customerPhone } })
    const isNewCustomer = !customer

    if (customer) {
      customer = await prisma.customer.update({
        where: { phone: customerPhone },
        data: {
          name: customerName,
          orderCount: { increment: 1 },
          lastOrderAt: new Date(),
        },
      })
    } else {
      customer = await prisma.customer.create({
        data: {
          phone: customerPhone,
          name: customerName,
          orderCount: 1,
        },
      })
    }

    // Get products for calculation
    const productIds = items.map((i: { productId: string }) => i.productId)
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } })

    const orderItems = items.map((item: { productId: string; quantity: number }) => {
      const product = products.find((p) => p.id === item.productId)!
      return {
        productId: item.productId,
        quantity: item.quantity,
        price: product.price * item.quantity,
      }
    })

    const totalAmount = orderItems.reduce((sum: number, i: { price: number }) => sum + i.price, 0)

    // Calculate preparation time
    const prepItems = items.map((item: { productId: string; quantity: number }) => {
      const product = products.find((p) => p.id === item.productId)!
      return { preparationTimePerUnit: product.preparationTimePerUnit, quantity: item.quantity }
    })
    const prepTime = calculatePreparationTime(prepItems)
    const deadline = getDeadline(prepTime)

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerId: customer.id,
        customerName,
        customerPhone,
        deliveryType,
        isNewCustomer,
        totalAmount,
        deadline,
        items: { create: orderItems },
      },
      include: { items: { include: { product: true } } },
    })

    // Send Telegram notification
    notifyNewOrder({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      isNewCustomer: order.isNewCustomer,
      deliveryType: order.deliveryType,
      totalAmount: order.totalAmount,
      items: order.items.map((item) => ({
        name: item.product.nameUz,
        quantity: item.quantity,
        price: item.price,
      })),
    }).catch(console.error)

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
