import { supabase } from '@/lib/supabase'

const INITIAL_FALLBACK_COMMENTS = [
  {
    id: 1,
    name: 'Sarah Chen',
    comment: 'Great portfolio Nithish! Loved the LeafSense project and your AI/ML work.',
    image_url: null,
    likes: 5,
    is_pinned: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    name: 'David Miller',
    comment: 'Impressive full-stack integration and clean UI animations!',
    image_url: null,
    likes: 3,
    is_pinned: false,
    created_at: new Date().toISOString(),
  },
]

function getLocalComments() {
  if (typeof window === 'undefined') return INITIAL_FALLBACK_COMMENTS
  try {
    const saved = localStorage.getItem('portfolio_comments_local')
    if (saved) return JSON.parse(saved)
  } catch (e) {}
  return INITIAL_FALLBACK_COMMENTS
}

function saveLocalComments(comments: any[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem('portfolio_comments_local', JSON.stringify(comments))
  } catch (e) {}
}

export const fetchCommentsService = async () => {
  try {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })

    if (error || !data) {
      return getLocalComments()
    }

    return data
  } catch (err) {
    return getLocalComments()
  }
}

export const likeCommentService = async (
  id: number,
  currentLikes: number
) => {
  const newLikes = (currentLikes || 0) + 1

  try {
    const { error } = await supabase
      .from('comments')
      .update({ likes: newLikes })
      .eq('id', id)

    if (error) throw error
  } catch (err) {
    const local = getLocalComments()
    const updated = local.map((c: any) =>
      c.id === id ? { ...c, likes: newLikes } : c
    )
    saveLocalComments(updated)
  }

  return newLikes
}

export const uploadCommentImageService = async (
  image: File
): Promise<string | null> => {
  try {
    const fileName = `${Date.now()}-${image.name}`

    const { error } = await supabase.storage
      .from('comments')
      .upload(fileName, image)

    if (error) throw error

    const { data } = supabase.storage
      .from('comments')
      .getPublicUrl(fileName)

    return data.publicUrl
  } catch (err) {
    // Return data URL as fallback for local preview/storage
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result as string)
      reader.readAsDataURL(image)
    })
  }
}

export const createCommentService = async ({
  name,
  comment,
  imageUrl,
}: {
  name: string
  comment: string
  imageUrl: string | null
}) => {
  const newObj = {
    id: Date.now(),
    name,
    comment,
    image_url: imageUrl,
    likes: 0,
    replies: [],
    is_pinned: false,
    created_at: new Date().toISOString(),
  }

  try {
    const { data, error } = await supabase
      .from('comments')
      .insert([
        {
          name,
          comment,
          image_url: imageUrl,
          likes: 0,
          replies: [],
          is_pinned: false,
        },
      ])
      .select()
      .single()

    if (error || !data) {
      const local = getLocalComments()
      const updated = [newObj, ...local]
      saveLocalComments(updated)
      return newObj
    }

    return data
  } catch (err) {
    const local = getLocalComments()
    const updated = [newObj, ...local]
    saveLocalComments(updated)
    return newObj
  }
}