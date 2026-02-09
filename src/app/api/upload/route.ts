import { NextRequest, NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { v4 as uuidv4 } from 'uuid'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const productId = formData.get('productId') as string
    const type = (formData.get('type') as string) || 'IMAGE'

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

    const ext = file.name.split('.').pop()
    const filename = `${uuidv4()}.${ext}`

    const blob = await put(`uploads/${filename}`, file, {
      access: 'public',
    })

    const url = blob.url

    if (productId) {
      const media = await prisma.productMedia.create({
        data: { productId, url, type },
      })
      return NextResponse.json(media, { status: 201 })
    }

    return NextResponse.json({ url }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
