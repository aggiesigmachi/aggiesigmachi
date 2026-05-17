import { createServiceClient } from '@/lib/supabase/server'
import { google } from 'googleapis'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getClientIp, rateLimit, rateLimitHeaders } from '@/lib/security/rate-limit'
import { hasScriptLikeInput, hasUrl, normalizeText, safeSheetCell } from '@/lib/security/sanitize'
import { isTrustedOrigin } from '@/lib/security/request'

const nameRegex = /^[A-Za-z][A-Za-z .'’-]{0,59}$/
const phoneRegex = /^[+()\-\s.\d]{7,24}$/
const instagramRegex = /^[A-Za-z0-9._]{1,30}$/
const hometownCityRegex = /^[A-Za-z][A-Za-z .,'-]{1,79}$/
const addressRegex = /^[A-Za-z0-9 .,'#\-\/]{0,120}$/

const cleanedString = (max: number) => z
  .string()
  .max(max)
  .transform(normalizeText)

function isMissingHometownColumnError(error: { code?: string; message?: string }) {
  const message = error.message ?? ''
  return error.code === '42703' || message.includes('hometown_city')
}

const schema = z.object({
  firstName: cleanedString(60).pipe(z.string().min(1).regex(nameRegex)),
  lastName: cleanedString(60).pipe(z.string().min(1).regex(nameRegex)),
  hometownCity: cleanedString(80).pipe(z.string().min(2).regex(hometownCityRegex)),
  phone: cleanedString(24).pipe(z.string().regex(phoneRegex)),
  email: cleanedString(254).pipe(z.string().email().max(254).transform(v => v.toLowerCase())),
  instagram: cleanedString(30).optional().or(z.literal('')),
  address: cleanedString(120).optional().or(z.literal('')),
  website: z.string().max(0).optional().or(z.literal('')),
}).superRefine((value, ctx) => {
  const values = [value.firstName, value.lastName, value.hometownCity, value.phone, value.email, value.instagram ?? '', value.address ?? '']
  if (values.some(hasScriptLikeInput)) {
    ctx.addIssue({ code: 'custom', message: 'Invalid submission.' })
  }
  if ([value.firstName, value.lastName, value.hometownCity, value.phone, value.instagram ?? ''].some(hasUrl)) {
    ctx.addIssue({ code: 'custom', message: 'Invalid submission.' })
  }
  if (value.instagram && !instagramRegex.test(value.instagram.replace(/^@/, ''))) {
    ctx.addIssue({ code: 'custom', message: 'Invalid submission.' })
  }
  if (value.address && !addressRegex.test(value.address)) {
    ctx.addIssue({ code: 'custom', message: 'Invalid submission.' })
  }
})

async function appendToSheet(row: string[]) {
  const credentials = {
    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!,
    private_key: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY!.replace(/\\n/g, '\n'),
  }

  const auth = new google.auth.JWT({
    email: credentials.client_email,
    key: credentials.private_key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  const sheets = google.sheets({ version: 'v4', auth })
  await sheets.spreadsheets.values.append({
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID!,
    range: 'Sheet1!A:H',
    valueInputOption: 'RAW',
    requestBody: { values: [row.map(safeSheetCell)] },
  })
}

export async function POST(request: Request) {
  try {
    const origin = request.headers.get('origin')
    if (!isTrustedOrigin(origin)) {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 403 })
    }

    const ip = getClientIp(request)
    const ipLimit = rateLimit(`submit-interest:${ip}`, {
      limit: 5,
      windowMs: 10 * 60_000,
      blockMs: 30 * 60_000,
    })

    if (!ipLimit.allowed) {
      console.warn('Rate limited interest form submission', { ip })
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429, headers: rateLimitHeaders(ipLimit) }
      )
    }

    const body = await request.json()
    if (typeof body?.website === 'string' && body.website.trim().length > 0) {
      console.warn('Honeypot interest form submission blocked', { ip })
      return NextResponse.json({ success: true })
    }

    const parsed = schema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please check your information and try again.' },
        { status: 400 }
      )
    }

    const { firstName, lastName, hometownCity, phone, email, address } = parsed.data
    const instagram = parsed.data.instagram?.replace(/^@/, '') || undefined

    const emailLimit = rateLimit(`submit-interest-email:${email}`, {
      limit: 2,
      windowMs: 60 * 60_000,
      blockMs: 6 * 60 * 60_000,
    })

    if (!emailLimit.allowed) {
      console.warn('Duplicate rapid interest form submission blocked', { ip, email })
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429, headers: rateLimitHeaders(emailLimit) }
      )
    }

    const supabase = createServiceClient()
    const submission = {
      first_name: firstName,
      last_name: lastName,
      hometown_city: hometownCity,
      phone,
      email,
      instagram: instagram ?? null,
      address: address ?? null,
    }

    let { error: dbError } = await supabase.from('pnm_submissions').insert(submission)

    if (dbError && isMissingHometownColumnError(dbError)) {
      console.warn('hometown_city column missing; saving hometown in notes fallback')
      const fallbackSubmission = {
        first_name: submission.first_name,
        last_name: submission.last_name,
        phone: submission.phone,
        email: submission.email,
        instagram: submission.instagram,
        address: submission.address,
      }
      const fallback = await supabase.from('pnm_submissions').insert({
        ...fallbackSubmission,
        notes: `Hometown: ${hometownCity}`,
      })
      dbError = fallback.error
    }

    if (dbError) {
      console.error('Supabase insert error:', dbError)
      return NextResponse.json({ error: 'Failed to save submission' }, { status: 500 })
    }

    try {
      const timestamp = new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' })
      await appendToSheet([timestamp, firstName, lastName, hometownCity, phone, email, instagram ?? '', address ?? ''])
    } catch (sheetError) {
      console.error('Google Sheets error (non-fatal):', sheetError)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Interest form route error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
