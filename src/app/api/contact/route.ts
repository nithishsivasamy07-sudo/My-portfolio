import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Simple in-memory rate limiter (5 requests per 10 minutes per IP)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const windowMs = 10 * 60 * 1000 // 10 minutes
  const limit = 5

  const record = rateLimitMap.get(ip)
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs })
    return false
  }

  if (record.count >= limit) {
    return true
  }

  record.count += 1
  return false
}

// HTML escaping helper to prevent XSS / email injection
function sanitizeInput(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export async function POST(req: Request) {
  try {
    // Client IP for rate limiting
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1'

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many contact requests from this IP. Please wait 10 minutes before trying again.' },
        { status: 429 }
      )
    }

    const body = await req.json()
    const { name, email, subject, message, honeypot } = body

    // Honeypot bot protection: if hidden field is filled, silently return success
    if (honeypot && String(honeypot).trim() !== '') {
      return NextResponse.json({
        success: true,
        message: 'Thank you! Your message has been sent successfully.',
      })
    }

    // Validation
    const cleanName = typeof name === 'string' ? name.trim() : ''
    const cleanEmail = typeof email === 'string' ? email.trim() : ''
    const cleanSubject = typeof subject === 'string' ? subject.trim() : ''
    const cleanMessage = typeof message === 'string' ? message.trim() : ''

    if (!cleanName || cleanName.length < 2) {
      return NextResponse.json(
        { error: 'Full Name is required (at least 2 characters).' },
        { status: 400 }
      )
    }

    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      )
    }

    if (!cleanSubject || cleanSubject.length < 3) {
      return NextResponse.json(
        { error: 'Subject is required (at least 3 characters).' },
        { status: 400 }
      )
    }

    if (!cleanMessage || cleanMessage.length < 10) {
      return NextResponse.json(
        { error: 'Message is required (at least 10 characters).' },
        { status: 400 }
      )
    }

    const recipientEmail = process.env.CONTACT_RECEIVER_EMAIL || 'nithishsivasamy07@gmail.com'
    const submissionDate = new Date().toLocaleString('en-US', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'full',
      timeStyle: 'medium',
    })

    // Formatting email body as strictly specified
    const plainTextBody = `New Portfolio Contact Form Submission\n\nName:\n${cleanName}\n\nEmail:\n${cleanEmail}\n\nSubject:\n${cleanSubject}\n\nMessage:\n${cleanMessage}\n\nSubmitted At:\n${submissionDate}`

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background-color: #0b0b0f; color: #f0f0f0; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1);">
        <h2 style="color: #38bdf8; margin-top: 0; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 12px; font-size: 20px;">New Portfolio Contact Form Submission</h2>
        
        <div style="margin-bottom: 16px;">
          <strong style="color: #94a3b8; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Name:</strong>
          <p style="margin: 4px 0 0 0; font-size: 15px; font-weight: 600; color: #ffffff;">${sanitizeInput(cleanName)}</p>
        </div>

        <div style="margin-bottom: 16px;">
          <strong style="color: #94a3b8; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Email:</strong>
          <p style="margin: 4px 0 0 0; font-size: 15px; font-weight: 600;"><a href="mailto:${sanitizeInput(cleanEmail)}" style="color: #38bdf8; text-decoration: none;">${sanitizeInput(cleanEmail)}</a></p>
        </div>

        <div style="margin-bottom: 16px;">
          <strong style="color: #94a3b8; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Subject:</strong>
          <p style="margin: 4px 0 0 0; font-size: 15px; font-weight: 600; color: #ffffff;">${sanitizeInput(cleanSubject)}</p>
        </div>

        <div style="margin-bottom: 16px; background-color: rgba(255,255,255,0.04); padding: 16px; border-radius: 8px; border-left: 3px solid #38bdf8;">
          <strong style="color: #94a3b8; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Message:</strong>
          <p style="margin: 8px 0 0 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap; color: #e2e8f0;">${sanitizeInput(cleanMessage)}</p>
        </div>

        <div style="margin-top: 24px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.1); font-size: 12px; color: #64748b; display: flex; justify-content: space-between;">
          <span>Submitted At: ${submissionDate}</span>
        </div>
      </div>
    `

    // Option A: Nodemailer (SMTP)
    const smtpHost = process.env.SMTP_HOST
    const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10)
    const smtpUser = process.env.SMTP_USER
    const smtpPass = process.env.SMTP_PASS

    if (smtpHost && smtpUser && smtpPass) {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      })

      await transporter.sendMail({
        from: `"${cleanName}" <${smtpUser}>`,
        replyTo: cleanEmail,
        to: recipientEmail,
        subject: `[Portfolio Contact] ${cleanSubject}`,
        text: plainTextBody,
        html: htmlBody,
      })

      return NextResponse.json({
        success: true,
        message: 'Thank you! Your message has been sent successfully.',
      })
    }

    // Option B: Resend API
    const resendApiKey = process.env.RESEND_API_KEY
    if (resendApiKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: 'Portfolio Contact <onboarding@resend.dev>',
          to: [recipientEmail],
          reply_to: cleanEmail,
          subject: `[Portfolio Contact] ${cleanSubject}`,
          text: plainTextBody,
          html: htmlBody,
        }),
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.message || 'Failed to send email via Resend API.')
      }

      return NextResponse.json({
        success: true,
        message: 'Thank you! Your message has been sent successfully.',
      })
    }

    // Option C: Formspree API (if FORMSPREE_KEY is provided)
    const formspreeKey = process.env.FORMSPREE_KEY
    if (formspreeKey) {
      const res = await fetch(`https://formspree.io/f/${formspreeKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
          _replyto: cleanEmail,
          _subject: `[Portfolio Contact] ${cleanSubject}`,
        }),
      })

      if (!res.ok) {
        throw new Error('Failed to send email via Formspree.')
      }

      return NextResponse.json({
        success: true,
        message: 'Thank you! Your message has been sent successfully.',
      })
    }

    // Dev / Local fallback logging
    console.log('[Contact API Submission]:', {
      to: recipientEmail,
      from: cleanEmail,
      name: cleanName,
      subject: cleanSubject,
      message: cleanMessage,
      submittedAt: submissionDate,
    })

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your message has been sent successfully.',
    })
  } catch (err: any) {
    console.error('[Contact API Error]:', err)
    return NextResponse.json(
      { error: err?.message || 'An error occurred while sending your message. Please try again.' },
      { status: 500 }
    )
  }
}
