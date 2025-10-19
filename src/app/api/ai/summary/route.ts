import { NextRequest, NextResponse } from 'next/server'
import { ZhipuAIService } from '@/lib/services/zhipu-ai'

export async function POST(request: NextRequest) {
  try {
    const { sessionNotes, clientName } = await request.json()

    if (!sessionNotes || !clientName) {
      return NextResponse.json(
        { error: 'sessionNotes and clientName are required' },
        { status: 400 }
      )
    }

    const aiService = ZhipuAIService.getInstance()
    const summary = await aiService.generateSessionSummary(sessionNotes, clientName)

    return NextResponse.json({
      success: true,
      summary
    })

  } catch (error) {
    console.error('Error generating session summary:', error)
    return NextResponse.json(
      { error: 'Failed to generate summary' },
      { status: 500 }
    )
  }
}