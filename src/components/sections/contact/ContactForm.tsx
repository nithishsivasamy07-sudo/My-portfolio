'use client'

import React, { useState, useRef, useCallback } from 'react'
import { motion, Variants } from 'framer-motion'
import {
  Send,
  User,
  Mail,
  Tag,
  MessageSquare,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react'

import { FaLinkedinIn, FaGithub } from 'react-icons/fa'

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1]

const fieldVariants: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: smoothEase },
  },
}

const socialLinks = [
  {
    title: 'LinkedIn',
    user: '@nithish-sivasamy',
    icon: FaLinkedinIn,
    link: 'https://www.linkedin.com/in/nithish-sivasamy/',
  },
  {
    title: 'GitHub',
    user: '@nithishsivasamy07-sudo',
    icon: FaGithub,
    link: 'https://github.com/nithishsivasamy07-sudo',
  },
]

type FormFields = {
  name: string
  email: string
  subject: string
  message: string
  honeypot: string
}

type FormErrors = {
  name?: string
  email?: string
  subject?: string
  message?: string
}

type TouchedFields = {
  name?: boolean
  email?: boolean
  subject?: boolean
  message?: boolean
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ContactForm() {
  const [formData, setFormData] = useState<FormFields>({
    name: '',
    email: '',
    subject: '',
    message: '',
    honeypot: '',
  })

  const [touched, setTouched] = useState<TouchedFields>({})
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [statusMessage, setStatusMessage] = useState('')

  const successTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Single field validation helper
  const validateField = useCallback((fieldName: keyof FormErrors, value: string): string | undefined => {
    const trimmed = value.trim()
    if (fieldName === 'name') {
      if (!trimmed) return 'Full Name is required.'
      if (trimmed.length < 2) return 'Name must be at least 2 characters.'
    }
    if (fieldName === 'email') {
      if (!trimmed) return 'Email Address is required.'
      if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.'
    }
    if (fieldName === 'subject') {
      if (!trimmed) return 'Subject is required.'
    }
    if (fieldName === 'message') {
      if (!trimmed) return 'Message is required.'
    }
    return undefined
  }, [])

  // Full form validation
  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {
      name: validateField('name', formData.name),
      email: validateField('email', formData.email),
      subject: validateField('subject', formData.subject),
      message: validateField('message', formData.message),
    }

    Object.keys(newErrors).forEach((key) => {
      if (!newErrors[key as keyof FormErrors]) {
        delete newErrors[key as keyof FormErrors]
      }
    })

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData, validateField])

  // Instant typing change handler - zero lag
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (touched[name as keyof TouchedFields]) {
      const fieldError = validateField(name as keyof FormErrors, value)
      setErrors((prev) => ({ ...prev, [name]: fieldError }))
    }

    if (status === 'error') {
      setStatus('idle')
      setStatusMessage('')
    }
  }

  // Trigger validation only on blur
  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setTouched((prev) => ({ ...prev, [name]: true }))
    const fieldError = validateField(name as keyof FormErrors, value)
    setErrors((prev) => ({ ...prev, [name]: fieldError }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setTouched({ name: true, email: true, subject: true, message: true })

    if (!validateForm()) return

    setStatus('submitting')
    setStatusMessage('')

    if (successTimerRef.current) {
      clearTimeout(successTimerRef.current)
    }

    // Construct mailto link
    const recipient = 'nithishsivasamy07@gmail.com'
    const subjectEncoded = encodeURIComponent(formData.subject.trim())
    const bodyContent = `Name: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\n\nMessage:\n${formData.message.trim()}`
    const bodyEncoded = encodeURIComponent(bodyContent)
    const mailtoUrl = `mailto:${recipient}?subject=${subjectEncoded}&body=${bodyEncoded}`

    try {
      // 1. Trigger mailto client opening
      window.location.href = mailtoUrl

      // 2. Also send background API request for server logging/delivery
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      }).catch(() => {})

      setStatus('success')
      setStatusMessage('Your email application has been opened with your message ready to send!')

      // Clear form inputs
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        honeypot: '',
      })
      setTouched({})
      setErrors({})

      // Reset success state after 5s
      successTimerRef.current = setTimeout(() => {
        setStatus('idle')
        setStatusMessage('')
      }, 5000)
    } catch (err: any) {
      setStatus('error')
      setStatusMessage(
        'No email application was detected. Please contact me directly at nithishsivasamy07@gmail.com.'
      )
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, ease: smoothEase }}
      viewport={{ once: true, amount: 0.2 }}
      className="relative z-10 rounded-[24px] border border-white/10 bg-white/[0.04] backdrop-blur-xl p-4 sm:p-6 flex flex-col h-full shadow-xl"
    >
      {/* HEADER */}
      <motion.div
        variants={fieldVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        transition={{ delay: 0.05 }}
      >
        <h2 className="text-lg sm:text-xl font-bold mb-1 text-white">
          Get in Touch with Nithish
        </h2>

        <p className="text-xs text-white/60 mb-4">
          Fill out the form below to send a message directly to my email address.
        </p>
      </motion.div>

      {/* SERVER STATUS ALERT */}
      {statusMessage && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-4 p-3 rounded-xl border flex items-start gap-2.5 text-xs font-medium ${
            status === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}
        >
          {status === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div>
            <p>{statusMessage}</p>
          </div>
        </motion.div>
      )}

      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        {/* HONEYPOT HIDDEN FIELD */}
        <input
          type="text"
          name="honeypot"
          value={formData.honeypot}
          onChange={handleChange}
          style={{ display: 'none' }}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />

        {/* FULL NAME */}
        <motion.div
          variants={fieldVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <label htmlFor="name" className="block text-[11px] font-medium text-white/70 mb-1 ml-0.5 cursor-pointer">
            Full Name <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 w-3.5 h-3.5 pointer-events-none z-10" />

            <input
              suppressHydrationWarning
              id="name"
              name="name"
              type="text"
              required
              autoComplete="name"
              disabled={status === 'submitting'}
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g. Alex Johnson"
              className={`w-full rounded-xl border bg-black/40 pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white placeholder-white/30 outline-none cursor-text transition duration-200 ${
                touched.name && errors.name
                  ? 'border-rose-500/60 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/30 focus:bg-black/60'
                  : 'border-white/15 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 focus:bg-black/60'
              }`}
            />
          </div>
          {touched.name && errors.name && (
            <p className="text-[11px] text-rose-400 mt-1 ml-0.5 flex items-center gap-1">
              <AlertCircle size={11} /> {errors.name}
            </p>
          )}
        </motion.div>

        {/* EMAIL ADDRESS */}
        <motion.div
          variants={fieldVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          transition={{ delay: 0.14 }}
        >
          <label htmlFor="email" className="block text-[11px] font-medium text-white/70 mb-1 ml-0.5 cursor-pointer">
            Email Address <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 w-3.5 h-3.5 pointer-events-none z-10" />

            <input
              suppressHydrationWarning
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              disabled={status === 'submitting'}
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g. alex@example.com"
              className={`w-full rounded-xl border bg-black/40 pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white placeholder-white/30 outline-none cursor-text transition duration-200 ${
                touched.email && errors.email
                  ? 'border-rose-500/60 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/30 focus:bg-black/60'
                  : 'border-white/15 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 focus:bg-black/60'
              }`}
            />
          </div>
          {touched.email && errors.email && (
            <p className="text-[11px] text-rose-400 mt-1 ml-0.5 flex items-center gap-1">
              <AlertCircle size={11} /> {errors.email}
            </p>
          )}
        </motion.div>

        {/* SUBJECT */}
        <motion.div
          variants={fieldVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          transition={{ delay: 0.18 }}
        >
          <label htmlFor="subject" className="block text-[11px] font-medium text-white/70 mb-1 ml-0.5 cursor-pointer">
            Subject <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 w-3.5 h-3.5 pointer-events-none z-10" />

            <input
              suppressHydrationWarning
              id="subject"
              name="subject"
              type="text"
              required
              autoComplete="off"
              disabled={status === 'submitting'}
              value={formData.subject}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g. Project Opportunity"
              className={`w-full rounded-xl border bg-black/40 pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white placeholder-white/30 outline-none cursor-text transition duration-200 ${
                touched.subject && errors.subject
                  ? 'border-rose-500/60 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/30 focus:bg-black/60'
                  : 'border-white/15 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 focus:bg-black/60'
              }`}
            />
          </div>
          {touched.subject && errors.subject && (
            <p className="text-[11px] text-rose-400 mt-1 ml-0.5 flex items-center gap-1">
              <AlertCircle size={11} /> {errors.subject}
            </p>
          )}
        </motion.div>

        {/* MESSAGE */}
        <motion.div
          variants={fieldVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          transition={{ delay: 0.22 }}
        >
          <label htmlFor="message" className="block text-[11px] font-medium text-white/70 mb-1 ml-0.5 cursor-pointer">
            Message <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <MessageSquare className="absolute left-3.5 top-3 text-white/40 w-3.5 h-3.5 pointer-events-none z-10" />

            <textarea
              suppressHydrationWarning
              id="message"
              name="message"
              required
              disabled={status === 'submitting'}
              rows={4}
              value={formData.message}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Write your message here..."
              className={`w-full rounded-xl border bg-black/40 pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white placeholder-white/30 outline-none cursor-text resize-y min-h-[100px] max-h-[200px] transition duration-200 ${
                touched.message && errors.message
                  ? 'border-rose-500/60 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/30 focus:bg-black/60'
                  : 'border-white/15 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 focus:bg-black/60'
              }`}
            />
          </div>
          {touched.message && errors.message && (
            <p className="text-[11px] text-rose-400 mt-1 ml-0.5 flex items-center gap-1">
              <AlertCircle size={11} /> {errors.message}
            </p>
          )}
        </motion.div>

        {/* SUBMIT BUTTON */}
        <motion.button
          suppressHydrationWarning
          type="submit"
          disabled={status === 'submitting' || status === 'success'}
          variants={fieldVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          transition={{ delay: 0.26 }}
          whileHover={{
            scale: status === 'submitting' ? 1 : 1.02,
            transition: { duration: 0.15 },
          }}
          whileTap={{ scale: status === 'submitting' ? 1 : 0.98 }}
          className={`w-full rounded-xl py-2.5 border flex items-center justify-center gap-2 font-medium text-xs sm:text-sm transition-all duration-200 ${
            status === 'submitting'
              ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-300 cursor-not-allowed opacity-80'
              : status === 'success'
              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 cursor-default'
              : 'bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-purple-500/20 hover:from-cyan-500/30 hover:via-blue-500/30 hover:to-purple-500/30 border-white/20 hover:border-cyan-400/50 text-white shadow-md hover:shadow-cyan-500/20'
          }`}
        >
          {status === 'submitting' ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              <span>Opening Email Client...</span>
            </>
          ) : status === 'success' ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>✓ Message Sent Successfully</span>
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              <span>Send Message</span>
            </>
          )}
        </motion.button>
      </form>

      {/* SOCIAL LINKS */}
      <div className="border-t border-white/10 pt-4 mt-4">
        <motion.p
          variants={fieldVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="text-[10px] font-semibold uppercase tracking-wider text-white/50 mb-2 ml-0.5"
        >
          Connect Directly
        </motion.p>

        <div className="grid grid-cols-2 gap-2">
          {socialLinks.map((item, i) => {
            const Icon = item.icon

            return (
              <motion.a
                key={i}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit Nithish's ${item.title} profile`}
                variants={fieldVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{
                  delay: 0.32 + i * 0.05,
                }}
                whileHover={{
                  scale: 1.02,
                  transition: { duration: 0.12 },
                }}
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-black/20 p-2.5 flex items-center justify-between transition-colors hover:border-white/30"
              >
                <div className="absolute inset-0 bg-white/[0.04] translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500 ease-out" />

                <div className="relative z-10 flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-white shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </div>

                  <div className="truncate">
                    <p className="text-xs font-semibold text-white truncate">{item.title}</p>
                    <p className="text-[10px] text-white/40 truncate">
                      {item.user}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 opacity-60 group-hover:opacity-100 transition shrink-0 ml-1">
                  <div className="w-5 h-5 rounded-md bg-white/10 flex items-center justify-center text-white">
                    <ArrowUpRight size={10} />
                  </div>
                </div>
              </motion.a>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
