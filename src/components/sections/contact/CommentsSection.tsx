'use client'

import { useState } from 'react'
import { motion, AnimatePresence, Variants } from 'framer-motion'
import { Upload, Heart, Pin } from 'lucide-react'
import useComments from '@/hooks/useComments'

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1]

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
    },
  },
}

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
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

export default function CommentsSection() {
  const { comments, loading, addComment, likeComment } =
    useComments()

  const [name, setName] = useState('')
  const [comment, setComment] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  const handleImage = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0]
    if (!file) return

    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async () => {
    if (!name.trim() || !comment.trim()) return

    await addComment({
      name,
      comment,
      image,
    })

    setName('')
    setComment('')
    setImage(null)
    setPreview(null)
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.8,
        ease: smoothEase,
      }}
      viewport={{ once: true, amount: 0.2 }}
      className="relative z-10 rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-4 sm:p-6 h-full flex flex-col justify-between shadow-xl"
    >
      {/* HEADER */}
      <div className="mb-4">
        <h3 className="text-lg sm:text-xl font-bold mb-1 text-white">
          Comments
        </h3>

        <p className="text-xs text-white/40">
          Leave your thoughts here
        </p>
      </div>

      {/* FORM */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="space-y-3 mb-4"
      >
        <motion.input
          suppressHydrationWarning
          id="comment-name"
          aria-label="Your Name"
          variants={itemVariants}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your Name"
          className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-white/30 outline-none cursor-text focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 focus:bg-black/60 transition"
        />

        <motion.textarea
          suppressHydrationWarning
          id="comment-text"
          aria-label="Your Comment"
          variants={itemVariants}
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Your Comment"
          className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-white/30 outline-none cursor-text resize-y min-h-[80px] max-h-[160px] focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 focus:bg-black/60 transition"
        />

        <motion.label
          variants={itemVariants}
          className="rounded-xl border border-dashed border-white/15 bg-black/30 p-2.5 flex items-center gap-2.5 cursor-pointer hover:border-white/30 transition"
        >
          <Upload size={14} className="text-white/60" />

          <span className="text-xs text-white/65">
            Upload Image (Optional)
          </span>

          <input
            hidden
            type="file"
            accept="image/*"
            aria-label="Upload image attachment for comment"
            onChange={handleImage}
          />
        </motion.label>

        <AnimatePresence>
          {preview && (
            <motion.img
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              src={preview}
              alt="Comment image attachment preview"
              className="rounded-xl h-28 w-full object-cover border border-white/10"
            />
          )}
        </AnimatePresence>

        <motion.button
          suppressHydrationWarning
          type="button"
          aria-label="Post Comment"
          variants={itemVariants}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          disabled={loading}
          className="w-full rounded-xl py-2.5 text-xs sm:text-sm font-medium bg-white/10 border border-white/10 hover:bg-white/15 transition-all text-white"
        >
          {loading ? 'Posting...' : 'Post Comment'}
        </motion.button>
      </motion.div>

      {/* COMMENTS LIST */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: false }}
        className="rounded-xl border border-white/10 bg-black/30 p-2.5 h-[260px] sm:h-[300px] overflow-y-auto custom-scroll"
      >
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {comments.map((item, i) => (
              <motion.div
                key={item.id || i}
                layout
                initial={{
                  opacity: 0,
                  y: 18,
                  scale: 0.96,
                  filter: 'blur(6px)',
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: 'blur(0px)',
                }}
                exit={{
                  opacity: 0,
                  y: -10,
                  scale: 0.96,
                }}
                transition={{
                  duration: 0.55,
                  ease: smoothEase,
                  layout: {
                    duration: 0.45,
                    ease: smoothEase,
                  },
                }}
                className={`rounded-[20px] md:rounded-[24px] border p-3 md:p-4 ${
                  item.is_pinned
                    ? 'border-purple-500/30 bg-purple-500/5'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <div className="flex gap-3">
                  <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-white/10 flex items-center justify-center text-xs font-semibold shrink-0">
                    {item.name?.charAt(0)}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="text-sm font-medium">
                        {item.name}
                      </p>

                      {item.is_pinned && (
                        <div className="flex items-center gap-1 px-2 py-[3px] rounded-full bg-purple-500/15 border border-purple-500/20 text-[10px] text-purple-300">
                          <Pin size={10} />
                          PINNED
                        </div>
                      )}
                    </div>

                    <p className="text-[12px] md:text-[13px] text-white/55">
                      {item.comment}
                    </p>

                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt="Comment"
                        className="mt-3 rounded-xl w-full max-h-48 md:max-h-56 object-cover border border-white/10"
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    aria-label={`Like comment by ${item.name}`}
                    onClick={() =>
                      likeComment(item.id, item.likes)
                    }
                    className="flex items-center gap-1 text-[11px] text-white/40 hover:text-white transition-colors"
                  >
                    <Heart size={13} />
                    {item.likes || 0}
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  )
}