'use client'

import { useState } from 'react'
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

import {
  FaLinkedinIn,
  FaGithub,
} from 'react-icons/fa'

const smoothEase: [number, number, number, number] = [
  0.22,
  1,
  0.36,
  1,
]

const fieldVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 26,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: smoothEase,
    },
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
}

type FormErrors = {
  name?: string
  email?: string
  subject?: string
  message?: string
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ContactForm() {
  const [formData, setFormData] = useState<FormFields>({
    name: '',
    email: '',
    subject: '',
    message: '',
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverStatus, setServerStatus] = useState<{
    type: 'success' | 'error' | null
    message: string
  }>({ type: null, message: '' })

  const validate = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Full Name is required.'
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters.'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email Address is required.'
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.'
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required.'
    } else if (formData.subject.trim().length < 2) {
      newErrors.subject = 'Subject must be at least 2 characters.'
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required.'
    } else if (formData.message.trim().length < 5) {
      newErrors.message = 'Message must be at least 5 characters.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    // Clear error for field as user types
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }

    if (serverStatus.type) {
      setServerStatus({ type: null, message: '' })
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!validate()) return

    setIsSubmitting(true)
    setServerStatus({ type: null, message: '' })

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send message.')
      }

      setServerStatus({
        type: 'success',
        message: 'Thank you! Your message has been sent successfully.',
      })

      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
      })
      setErrors({})
    } catch (err: any) {
      setServerStatus({
        type: 'error',
        message:
          err?.message ||
          'Failed to send message. Please check your connection and try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, ease: smoothEase }}
      viewport={{ once: false, amount: 0.2 }}
      className="rounded-[24px] border border-white/10 bg-white/[0.04] backdrop-blur-xl p-4 sm:p-6 flex flex-col h-full shadow-xl"
    >
      {/* HEADER */}
      <motion.div
        variants={fieldVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: false }}
        transition={{ delay: 0.05 }}
      >
        <h2 className="text-lg sm:text-xl font-bold mb-1 text-white">
          Get in Touch with Nithish
        </h2>

        <p className="text-xs text-white/60 mb-4">
          Fill out the form below to send a message directly to my inbox.
        </p>
      </motion.div>

      {/* SERVER STATUS ALERT */}
      {serverStatus.type && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-4 p-3 rounded-xl border flex items-start gap-2.5 text-xs font-medium ${
            serverStatus.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}
        >
          {serverStatus.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div>
            <p>{serverStatus.message}</p>
          </div>
        </motion.div>
      )}

      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {/* FULL NAME */}
        <motion.div
          variants={fieldVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: false }}
          transition={{ delay: 0.1 }}
        >
          <label htmlFor="name" className="block text-[11px] font-medium text-white/70 mb-1 ml-0.5">
            Full Name <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 w-3.5 h-3.5 pointer-events-none" />

            <input
              suppressHydrationWarning
              id="name"
              name="name"
              type="text"
              required
              disabled={isSubmitting}
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Alex Johnson"
              className={`w-full rounded-xl border bg-black/30 pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white placeholder-white/30 outline-none transition duration-200 ${
                errors.name
                  ? 'border-rose-500/60 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30'
                  : 'border-white/15 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30'
              }`}
            />
          </div>
          {errors.name && (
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
          viewport={{ once: false }}
          transition={{ delay: 0.14 }}
        >
          <label htmlFor="email" className="block text-[11px] font-medium text-white/70 mb-1 ml-0.5">
            Email Address <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 w-3.5 h-3.5 pointer-events-none" />

            <input
              suppressHydrationWarning
              id="email"
              name="email"
              type="email"
              required
              disabled={isSubmitting}
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g. alex@example.com"
              className={`w-full rounded-xl border bg-black/30 pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white placeholder-white/30 outline-none transition duration-200 ${
                errors.email
                  ? 'border-rose-500/60 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30'
                  : 'border-white/15 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30'
              }`}
            />
          </div>
          {errors.email && (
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
          viewport={{ once: false }}
          transition={{ delay: 0.18 }}
        >
          <label htmlFor="subject" className="block text-[11px] font-medium text-white/70 mb-1 ml-0.5">
            Subject <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 w-3.5 h-3.5 pointer-events-none" />

            <input
              suppressHydrationWarning
              id="subject"
              name="subject"
              type="text"
              required
              disabled={isSubmitting}
              value={formData.subject}
              onChange={handleChange}
              placeholder="e.g. Project Opportunity"
              className={`w-full rounded-xl border bg-black/30 pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white placeholder-white/30 outline-none transition duration-200 ${
                errors.subject
                  ? 'border-rose-500/60 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30'
                  : 'border-white/15 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30'
              }`}
            />
          </div>
          {errors.subject && (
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
          viewport={{ once: false }}
          transition={{ delay: 0.22 }}
        >
          <label htmlFor="message" className="block text-[11px] font-medium text-white/70 mb-1 ml-0.5">
            Message <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <MessageSquare className="absolute left-3.5 top-3 text-white/40 w-3.5 h-3.5 pointer-events-none" />

            <textarea
              suppressHydrationWarning
              id="message"
              name="message"
              required
              disabled={isSubmitting}
              rows={3}
              value={formData.message}
              onChange={handleChange}
              placeholder="Write your message here..."
              className={`w-full rounded-xl border bg-black/30 pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white placeholder-white/30 outline-none resize-none transition duration-200 ${
                errors.message
                  ? 'border-rose-500/60 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30'
                  : 'border-white/15 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30'
              }`}
            />
          </div>
          {errors.message && (
            <p className="text-[11px] text-rose-400 mt-1 ml-0.5 flex items-center gap-1">
              <AlertCircle size={11} /> {errors.message}
            </p>
          )}
        </motion.div>

        {/* SUBMIT BUTTON */}
        <motion.button
          suppressHydrationWarning
          type="submit"
          disabled={isSubmitting}
          variants={fieldVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: false }}
          transition={{ delay: 0.26 }}
          whileHover={{
            scale: isSubmitting ? 1 : 1.02,
            transition: { duration: 0.15 },
          }}
          whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
          className={`w-full rounded-xl py-2.5 border flex items-center justify-center gap-2 font-medium text-xs sm:text-sm transition-all duration-200 ${
            isSubmitting
              ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-300 cursor-not-allowed opacity-80'
              : 'bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-purple-500/20 hover:from-cyan-500/30 hover:via-blue-500/30 hover:to-purple-500/30 border-white/20 hover:border-cyan-400/50 text-white shadow-md hover:shadow-cyan-500/20'
          }`}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              <span>Sending Message...</span>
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
          viewport={{ once: false }}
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
                variants={fieldVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: false }}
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
