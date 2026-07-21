import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, email, subject, message } = body

    // 1. Validation
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return NextResponse.json(
        { error: 'Please enter your full name (at least 2 characters).' },
        { status: 400 }
      )
    }

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      )
    }

    if (!subject || typeof subject !== 'string' || subject.trim().length < 2) {
      return NextResponse.json(
        { error: 'Please enter a subject line.' },
        { status: 400 }
      )
    }

    if (!message || typeof message !== 'string' || message.trim().length < 5) {
      return NextResponse.json(
        { error: 'Please enter a message (at least 5 characters).' },
        { status: 400 }
      )
    }

    const recipientEmail = process.env.CONTACT_RECEIVER_EMAIL || 'nithishsivasamy07@gmail.com'

    // Formatted email text as required
    const emailText = `New Portfolio Contact Message\n\nName: ${name.trim()}\nEmail: ${email.trim()}\nSubject: ${subject.trim()}\n\nMessage:\n${message.trim()}\n`

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #00a3ff; border-bottom: 2px solid #00a3ff; padding-bottom: 10px;">New Portfolio Contact Message</h2>
        <p><strong>Name:</strong> ${name.trim()}</p>
        <p><strong>Email:</strong> <a href="mailto:${email.trim()}">${email.trim()}</a></p>
        <p><strong>Subject:</strong> ${subject.trim()}</p>
        <div style="margin-top: 20px; padding: 15px; background-color: #f9f9f9; border-left: 4px solid #00a3ff; border-radius: 4px;">
          <h4 style="margin-top: 0; color: #333;">Message:</h4>
          <p style="white-space: pre-wrap; color: #555;">${message.trim()}</p>
        </div>
        <p style="font-size: 12px; color: #888; margin-top: 30px;">Sent via Portfolio Contact Form</p>
      </div>
    `

    // 2. Sending Email via SMTP / Resend / Fallback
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
        from: `"${name.trim()}" <${smtpUser}>`,
        replyTo: email.trim(),
        to: recipientEmail,
        subject: `[Portfolio Contact] ${subject.trim()}`,
        text: emailText,
        html: emailHtml,
      })

      return NextResponse.json({
        success: true,
        message: 'Thank you! Your message has been sent successfully.',
      })
    }

    // Check for Resend API Key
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
          reply_to: email.trim(),
          subject: `[Portfolio Contact] ${subject.trim()}`,
          text: emailText,
          html: emailHtml,
        }),
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.message || 'Failed to send via Resend API')
      }

      return NextResponse.json({
        success: true,
        message: 'Thank you! Your message has been sent successfully.',
      })
    }

    // 3. Fallback for Dev / Testing mode (when env variables are not yet populated)
    console.log('[Contact API] Received contact submission:', {
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      recipient: recipientEmail,
    })

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your message has been sent successfully.',
      devNote: 'Simulated email delivery in local dev mode. Configure SMTP_USER and SMTP_PASS in .env.local to send live emails.',
    })
  } catch (err: any) {
    console.error('[Contact API Error]:', err)
    return NextResponse.json(
      { error: err?.message || 'An error occurred while sending your message. Please try again later.' },
      { status: 500 }
    )
  }
}
