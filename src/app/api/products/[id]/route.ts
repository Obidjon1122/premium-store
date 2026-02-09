import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await prisma.product.findUnique({
    where: { id },
    include: { media: { orderBy: { order: 'asc' } }, category: true },
  })
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(product)
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const body = await request.json()
    const product = await prisma.product.update({
      where: { id },
      data: {
        nameUz: body.nameUz,
        nameRu: body.nameRu,
        nameEn: body.nameEn,
        descriptionUz: body.descriptionUz,
        descriptionRu: body.descriptionRu,
        descriptionEn: body.descriptionEn,
        price: body.price,
        categoryId: body.categoryId,
        preparationTimePerUnit: body.preparationTimePerUnit,
        isActive: body.isActive,
      },
      include: { media: true, category: true },
    })
    return NextResponse.json(product)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    await prisma.product.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 })
  }
}
