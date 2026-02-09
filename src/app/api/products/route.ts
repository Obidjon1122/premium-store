import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')
  const search = searchParams.get('search')
  const sort = searchParams.get('sort') || 'newest'

  const where: Record<string, unknown> = { isActive: true }
  if (category) where.categoryId = category
  if (search) {
    where.OR = [
      { nameUz: { contains: search } },
      { nameRu: { contains: search } },
      { nameEn: { contains: search } },
    ]
  }

  const orderBy: Record<string, string> = {}
  if (sort === 'priceAsc') orderBy.price = 'asc'
  else if (sort === 'priceDesc') orderBy.price = 'desc'
  else orderBy.createdAt = 'desc'

  const products = await prisma.product.findMany({
    where,
    include: { media: { orderBy: { order: 'asc' } }, category: true },
    orderBy,
  })

  return NextResponse.json(products)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const product = await prisma.product.create({
      data: {
        nameUz: body.nameUz,
        nameRu: body.nameRu,
        nameEn: body.nameEn,
        descriptionUz: body.descriptionUz || '',
        descriptionRu: body.descriptionRu || '',
        descriptionEn: body.descriptionEn || '',
        price: body.price,
        categoryId: body.categoryId,
        preparationTimePerUnit: body.preparationTimePerUnit || 30,
      },
      include: { media: true, category: true },
    })
    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  }
}
