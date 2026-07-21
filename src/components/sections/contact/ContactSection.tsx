'use client'

import { motion } from 'framer-motion'
import ContactForm from './ContactForm'
import CommentsSection from './CommentsSection'

const smoothEase: [number, number, number, number] = [
  0.22,
  1,
  0.36,
  1,
]

export default function ContactSection() {
  return (
    <section
      id="contact"
      className="w-full max-w-[1140px] mx-auto 
      px-4 sm:px-6 md:px-8
      pt-12 sm:pt-16 lg:pt-20 
      pb-16 sm:pb-20 lg:pb-24 
      text-white"
    >
      {/* HEADER */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.8,
          ease: smoothEase,
        }}
        viewport={{ once: false, amount: 0.3 }}
        className="text-center mb-8 sm:mb-10 lg:mb-12"
      >
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          animate={{
            y: [0, -6, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          viewport={{ once: false }}
          className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 tracking-tight"
        >
          Contact Nithish
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          animate={{
            y: [0, -3, 0],
          }}
          transition={{
            duration: 4.4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          viewport={{ once: false }}
          className="text-white/60 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed"
        >
          Have something in mind? Send a message to Nithish Sivasamy and let's connect.
        </motion.p>
      </motion.div>

      {/* CONTENT */}
      <div
        className="
        grid 
        grid-cols-1 
        lg:grid-cols-[380px_1fr] 
        gap-6 lg:gap-8
      "
      >
        {/* FORM */}
        <div className="w-full">
          <ContactForm />
        </div>

        {/* COMMENTS */}
        <div className="w-full">
          <CommentsSection />
        </div>
      </div>

      {/* COPYRIGHT */}
      <div className="mt-14 text-center text-xs text-white/35">
        © 2026 Nithish S — All rights reserved.
      </div>
    </section>
  )
}
