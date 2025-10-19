import { google } from 'googleapis'
import { JWT } from 'google-auth-library'

export class GoogleCalendarService {
  private static instance: GoogleCalendarService
  private calendar: any
  private auth: JWT

  private constructor() {
    this.initializeAuth()
  }

  static getInstance(): GoogleCalendarService {
    if (!GoogleCalendarService.instance) {
      GoogleCalendarService.instance = new GoogleCalendarService()
    }
    return GoogleCalendarService.instance
  }

  private initializeAuth() {
    try {
      const serviceAccountKey = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY || '{}')
      
      this.auth = new JWT({
        email: serviceAccountKey.client_email,
        key: serviceAccountKey.private_key,
        scopes: [
          'https://www.googleapis.com/auth/calendar',
          'https://www.googleapis.com/auth/calendar.events'
        ]
      })

      this.calendar = google.calendar({ version: 'v3', auth: this.auth })
      console.log('Google Calendar service initialized successfully')
    } catch (error) {
      console.error('Failed to initialize Google Calendar:', error)
      throw error
    }
  }

  async createEvent(eventData: {
    summary: string
    description?: string
    start: { dateTime: string; timeZone?: string }
    end: { dateTime: string; timeZone?: string }
    attendees?: Array<{ email: string }>
    location?: string
  }) {
    try {
      const event = {
        summary: eventData.summary,
        description: eventData.description || '',
        start: {
          dateTime: eventData.start.dateTime,
          timeZone: eventData.start.timeZone || 'America/Sao_Paulo'
        },
        end: {
          dateTime: eventData.end.dateTime,
          timeZone: eventData.end.timeZone || 'America/Sao_Paulo'
        },
        attendees: eventData.attendees || [],
        location: eventData.location || 'Online',
        conferenceData: {
          createRequest: {
            requestId: `duofuturo-${Date.now()}`,
            conferenceSolutionKey: { type: 'hangoutsMeet' }
          }
        },
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'email', minutes: 24 * 60 }, // 1 day before
            { method: 'popup', minutes: 30 } // 30 minutes before
          ]
        }
      }

      const response = await this.calendar.events.insert({
        calendarId: 'primary',
        resource: event,
        sendUpdates: 'all'
      })

      return response.data
    } catch (error) {
      console.error('Error creating calendar event:', error)
      throw error
    }
  }

  async updateEvent(eventId: string, eventData: any) {
    try {
      const response = await this.calendar.events.update({
        calendarId: 'primary',
        eventId: eventId,
        resource: eventData,
        sendUpdates: 'all'
      })

      return response.data
    } catch (error) {
      console.error('Error updating calendar event:', error)
      throw error
    }
  }

  async deleteEvent(eventId: string) {
    try {
      await this.calendar.events.delete({
        calendarId: 'primary',
        eventId: eventId,
        sendUpdates: 'all'
      })

      return { success: true }
    } catch (error) {
      console.error('Error deleting calendar event:', error)
      throw error
    }
  }

  async listEvents(timeMin?: string, timeMax?: string) {
    try {
      const response = await this.calendar.events.list({
        calendarId: 'primary',
        timeMin: timeMin || new Date().toISOString(),
        timeMax: timeMax || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
        singleEvents: true,
        orderBy: 'startTime'
      })

      return response.data.items || []
    } catch (error) {
      console.error('Error listing calendar events:', error)
      throw error
    }
  }

  async syncSession(sessionData: {
    id: string
    title: string
    clientName: string
    clientEmail: string
    dateTime: string
    duration: number
    notes?: string
    platform?: string
  }) {
    try {
      const startTime = new Date(sessionData.dateTime)
      const endTime = new Date(startTime.getTime() + sessionData.duration * 60 * 1000)

      const eventData = {
        summary: `Sessão de ${sessionData.title} - ${sessionData.clientName}`,
        description: `Sessão de mentoria/coaching\n\nCliente: ${sessionData.clientName}\nPlataforma: ${sessionData.platform || 'A definir'}\n\n${sessionData.notes || ''}`,
        start: {
          dateTime: startTime.toISOString(),
          timeZone: 'America/Sao_Paulo'
        },
        end: {
          dateTime: endTime.toISOString(),
          timeZone: 'America/Sao_Paulo'
        },
        attendees: [
          { email: sessionData.clientEmail },
          { email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL }
        ],
        location: sessionData.platform || 'Online',
        extendedProperties: {
          private: {
            sessionId: sessionData.id,
            source: 'duofuturo'
          }
        }
      }

      // Check if event already exists
      const existingEvents = await this.listEvents(
        startTime.toISOString(),
        endTime.toISOString()
      )

      const existingEvent = existingEvents.find((event: any) => 
        event.extendedProperties?.private?.sessionId === sessionData.id
      )

      if (existingEvent) {
        return await this.updateEvent(existingEvent.id, eventData)
      } else {
        return await this.createEvent(eventData)
      }
    } catch (error) {
      console.error('Error syncing session to calendar:', error)
      throw error
    }
  }

  async getEventsByDateRange(startDate: Date, endDate: Date) {
    try {
      const response = await this.calendar.events.list({
        calendarId: 'primary',
        timeMin: startDate.toISOString(),
        timeMax: endDate.toISOString(),
        singleEvents: true,
        orderBy: 'startTime'
      })

      return response.data.items || []
    } catch (error) {
      console.error('Error getting events by date range:', error)
      throw error
    }
  }
}