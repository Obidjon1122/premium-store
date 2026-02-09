import { PrismaClient } from '@prisma/client'
import { hashSync } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create Super Admin
  const admin = await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      passwordHash: hashSync('admin123', 12),
      role: 'SUPER_ADMIN',
    },
  })
  console.log('Created admin:', admin.username)

  // Create Categories (idempotent)
  const categoryData = [
    { nameUz: 'Tort va pirojniylar', nameRu: 'Торты и пирожные', nameEn: 'Cakes & Pastries', order: 1 },
    { nameUz: 'Shokoladlar', nameRu: 'Шоколад', nameEn: 'Chocolates', order: 2 },
    { nameUz: 'Pechenye va pishiriqlar', nameRu: 'Печенье и выпечка', nameEn: 'Cookies & Baked Goods', order: 3 },
    { nameUz: 'Ichimliklar', nameRu: 'Напитки', nameEn: 'Beverages', order: 4 },
  ]

  const categories = []
  for (const cat of categoryData) {
    const existing = await prisma.category.findFirst({ where: { nameEn: cat.nameEn } })
    if (existing) {
      categories.push(existing)
    } else {
      categories.push(await prisma.category.create({ data: cat }))
    }
  }
  console.log(`Categories ready: ${categories.length}`)

  // Create Products (idempotent)
  const productData = [
    {
      nameUz: 'Premium Shokoladli Tort', nameRu: 'Премиум Шоколадный Торт', nameEn: 'Premium Chocolate Cake',
      descriptionUz: 'Eng sifatli belgiya shokoladidan tayyorlangan hashamatli tort',
      descriptionRu: 'Роскошный торт из лучшего бельгийского шоколада',
      descriptionEn: 'Luxurious cake made from the finest Belgian chocolate',
      price: 350000, categoryId: categories[0].id, preparationTimePerUnit: 120,
    },
    {
      nameUz: 'Oltin Qoplangan Cupcake', nameRu: 'Капкейк с Золотым Покрытием', nameEn: 'Gold-Coated Cupcake',
      descriptionUz: 'Iste\'molga yaroqli oltin bilan bezatilgan premium cupcake',
      descriptionRu: 'Премиум капкейк украшенный съедобным золотом',
      descriptionEn: 'Premium cupcake decorated with edible gold leaf',
      price: 85000, categoryId: categories[0].id, preparationTimePerUnit: 45,
    },
    {
      nameUz: 'Swiss Trufel Kolleksiyasi', nameRu: 'Коллекция Швейцарских Трюфелей', nameEn: 'Swiss Truffle Collection',
      descriptionUz: 'Qo\'lda tayyorlangan 12 dona Swiss shokolad trufellari',
      descriptionRu: 'Набор из 12 швейцарских шоколадных трюфелей ручной работы',
      descriptionEn: 'Handcrafted set of 12 Swiss chocolate truffles',
      price: 220000, categoryId: categories[1].id, preparationTimePerUnit: 60,
    },
    {
      nameUz: 'Makaron To\'plami', nameRu: 'Набор Макарон', nameEn: 'Macaron Set',
      descriptionUz: 'Frantsuz uslubidagi 8 dona rang-barang makaron',
      descriptionRu: 'Набор из 8 разноцветных макарон во французском стиле',
      descriptionEn: 'French-style set of 8 colorful macarons',
      price: 120000, categoryId: categories[2].id, preparationTimePerUnit: 90,
    },
    {
      nameUz: 'Royal Qahva', nameRu: 'Королевский Кофе', nameEn: 'Royal Coffee',
      descriptionUz: 'Maxsus aralashmadagi premium qahva',
      descriptionRu: 'Премиальный кофе особой смеси',
      descriptionEn: 'Premium coffee with special blend',
      price: 45000, categoryId: categories[3].id, preparationTimePerUnit: 15,
    },
    {
      nameUz: 'Zarafshon Tort', nameRu: 'Торт Зарафшан', nameEn: 'Zarafshan Cake',
      descriptionUz: 'An\'anaviy o\'zbek uslubidagi zamonaviy tort',
      descriptionRu: 'Современный торт в традиционном узбекском стиле',
      descriptionEn: 'Modern cake in traditional Uzbek style',
      price: 280000, categoryId: categories[0].id, preparationTimePerUnit: 150,
    },
  ]

  let productCount = 0
  for (const prod of productData) {
    const existing = await prisma.product.findFirst({ where: { nameEn: prod.nameEn } })
    if (!existing) {
      await prisma.product.create({ data: prod })
      productCount++
    }
  }
  console.log(`Created ${productCount} new products`)

  // Create Settings (idempotent via upsert)
  const settingsData = [
    { key: 'store_name_uz', value: 'Premium Do\'kon' },
    { key: 'store_name_ru', value: 'Премиум Магазин' },
    { key: 'store_name_en', value: 'Premium Store' },
    { key: 'store_about_uz', value: 'Biz eng sifatli va hashamatli shirinliklar taklif etamiz. Har bir mahsulot qo\'lda, sevgi bilan tayyorlanadi.' },
    { key: 'store_about_ru', value: 'Мы предлагаем самые качественные и роскошные сладости. Каждый продукт изготавливается вручную с любовью.' },
    { key: 'store_about_en', value: 'We offer the finest and most luxurious confections. Every product is handcrafted with love.' },
    { key: 'phone_primary', value: '+998 90 123 45 67' },
    { key: 'phone_secondary', value: '+998 91 765 43 21' },
    { key: 'telegram_link', value: '@premium_store_uz' },
  ]

  for (const s of settingsData) {
    await prisma.settings.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    })
  }
  console.log('Settings ready')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
