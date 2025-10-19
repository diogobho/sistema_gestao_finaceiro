import { NextRequest, NextResponse } from 'next/server'
import { GoogleCalendarService } from '@/lib/services/google-calendar'

export async function POST(request: NextRequest) {
  try {
    const sessionData = await request.json()

    const requiredFields = ['id', 'title', 'clientName', 'clientEmail', 'dateTime', 'duration']
    for (const field of requiredFields) {
      if (!sessionData[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        )
      }
    }

    const calendarService = GoogleCalendarService.getInstance()
    const event = await calendarService.syncSession(sessionData)

    return NextResponse.json({
      success: true,
      event
    })

  } catch (error) {
    console.error('Error syncing session to calendar:', error)
    return NextResponse.json(
      { error: 'Failed to sync session to calendar' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const calendarService = GoogleCalendarService.getInstance()
    const events = await calendarService.listEvents(startDate || undefined, endDate || undefined)

    return NextResponse.json({
      success: true,
      events
    })

  } catch (error) {
    console.error('Error getting calendar events:', error)
    return NextResponse.json(
      { error: 'Failed to get calendar events' },
      { status: 500 }
    )
  }
}