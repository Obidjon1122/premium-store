const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || ''
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || ''
const TELEGRAM_GROUP_ID = process.env.TELEGRAM_GROUP_ID || ''

async function sendTelegramMessage(chatId: string, message: string): Promise<boolean> {
  if (!TELEGRAM_BOT_TOKEN || !chatId) return false

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'HTML',
        }),
      }
    )
    return response.ok
  } catch (error) {
    console.error('Telegram send error:', error)
    return false
  }
}

export async function notifyNewOrder(order: {
  orderNumber: string
  customerName: string
  customerPhone: string
  isNewCustomer: boolean
  deliveryType: string
  totalAmount: number
  items: { name: string; quantity: number; price: number }[]
}) {
  const customerBadge = order.isNewCustomer
    ? '🆕 <b>Yangi mijozdan buyurtma</b>'
    : '⭐️ <b>Doimiy mijoz</b>'

  const deliveryMap: Record<string, string> = {
    PICKUP: "🏪 O'zi olib ketadi",
    DELIVERY: '🚗 Dastavka',
    CORPORATE: '🏢 Korxonadan olib ketish',
  }

  const itemsList = order.items
    .map((item) => `  • ${item.name} x${item.quantity} — ${item.price.toLocaleString()} so'm`)
    .join('\n')

  const message = `
${customerBadge}

📋 <b>Buyurtma #${order.orderNumber}</b>

👤 Mijoz: ${order.customerName}
📞 Telefon: ${order.customerPhone}
📦 Yetkazish: ${deliveryMap[order.deliveryType] || order.deliveryType}

🛒 <b>Mahsulotlar:</b>
${itemsList}

💰 <b>Jami: ${order.totalAmount.toLocaleString()} so'm</b>
${order.isNewCustomer ? '\n⚠️ <i>Yangi mijoz — telefon orqali tasdiqlang!</i>' : ''}
`.trim()

  const promises: Promise<boolean>[] = []
  if (TELEGRAM_CHAT_ID) promises.push(sendTelegramMessage(TELEGRAM_CHAT_ID, message))
  if (TELEGRAM_GROUP_ID) promises.push(sendTelegramMessage(TELEGRAM_GROUP_ID, message))

  await Promise.allSettled(promises)
}

export async function notifyDeadlineWarning(order: {
  orderNumber: string
  customerName: string
  deadline: string
}) {
  const message = `
⏰ <b>Deadline yaqinlashmoqda!</b>

📋 Buyurtma #${order.orderNumber}
👤 Mijoz: ${order.customerName}
⏳ Deadline: ${order.deadline}

<i>Iltimos, buyurtmani vaqtida tayyorlang!</i>
`.trim()

  if (TELEGRAM_CHAT_ID) await sendTelegramMessage(TELEGRAM_CHAT_ID, message)
  if (TELEGRAM_GROUP_ID) await sendTelegramMessage(TELEGRAM_GROUP_ID, message)
}

export async function notifyStatusChange(order: {
  orderNumber: string
  customerName: string
  status: string
}) {
  const statusMap: Record<string, string> = {
    RECEIVED: '📥 Qabul qilindi',
    PROCESSING: '⚙️ Ishlab chiqilmoqda',
    READY: '✅ Tayyor',
    DELIVERING: '🚗 Yetkazilmoqda',
    DELIVERED: '📦 Topshirildi',
  }

  const message = `
📊 <b>Status o'zgarishi</b>

📋 Buyurtma #${order.orderNumber}
👤 Mijoz: ${order.customerName}
📌 Yangi status: ${statusMap[order.status] || order.status}
`.trim()

  if (TELEGRAM_CHAT_ID) await sendTelegramMessage(TELEGRAM_CHAT_ID, message)
}
