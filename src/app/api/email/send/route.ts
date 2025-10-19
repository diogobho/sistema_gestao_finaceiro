import { NextRequest, NextResponse } from 'next/server'
import { GmailService } from '@/lib/services/gmail'

export async function POST(request: NextRequest) {
  try {
    const { type, data } = await request.json()

    if (!type || !data) {
      return NextResponse.json(
        { error: 'type and data are required' },
        { status: 400 }
      )
    }

    const gmailService = GmailService.getInstance()
    let result

    switch (type) {
      case 'session_reminder':
        result = await gmailService.sendSessionReminder(data)
        break
      case 'welcome':
        result = await gmailService.sendWelcomeEmail(data)
        break
      case 'payment_confirmation':
        result = await gmailService.sendPaymentConfirmation(data)
        break
      default:
        return NextResponse.json(
          { error: 'Invalid email type' },
          { status: 400 }
        )
    }

    return NextResponse.json({
      success: true,
      result
    })

  } catch (error) {
    console.error('Error sending email:', error)
    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 }
    )
  }
}