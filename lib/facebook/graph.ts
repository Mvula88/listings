// Posting to the Propzuri Facebook Page through the Meta Graph API.
// Server only: reads the Page token from FB_PAGE_ACCESS_TOKEN, which must never reach the browser.

const GRAPH = 'https://graph.facebook.com/v27.0'

/** Facebook shows up to this many photos nicely in one post. */
const MAX_IMAGES = 10

type GraphResult = { id?: string; post_id?: string; error?: { message?: string } }

/** A post image: either a public URL Facebook can fetch, or the file itself. */
export type PostImage = { url: string } | { bytes: ArrayBuffer; type: string }

export function facebookConfigured(): boolean {
  return Boolean(process.env.FB_PAGE_ID && process.env.FB_PAGE_ACCESS_TOKEN)
}

function config() {
  const pageId = process.env.FB_PAGE_ID
  const token = process.env.FB_PAGE_ACCESS_TOKEN
  if (!pageId || !token) {
    throw new Error("Facebook isn't set up: add FB_PAGE_ID and FB_PAGE_ACCESS_TOKEN to the environment variables.")
  }
  return { pageId, token }
}

async function graphPost(path: string, body: URLSearchParams | FormData, token: string): Promise<GraphResult> {
  body.append('access_token', token)
  const res = await fetch(`${GRAPH}/${path}`, { method: 'POST', body, cache: 'no-store' })
  const data = (await res.json().catch(() => ({}))) as GraphResult
  if (!res.ok || data.error) {
    throw new Error(`Facebook said: ${data.error?.message || `HTTP ${res.status}`}`)
  }
  return data
}

/** Upload one image as an unpublished Page photo and return its id. */
async function uploadPhoto(pageId: string, token: string, image: PostImage): Promise<string> {
  const sendFile = async (bytes: ArrayBuffer, type: string) => {
    const form = new FormData()
    form.append('published', 'false')
    form.append('source', new Blob([bytes], { type }), type === 'image/png' ? 'photo.png' : 'photo.jpg')
    return graphPost(`${pageId}/photos`, form, token)
  }

  if ('bytes' in image) {
    const r = await sendFile(image.bytes, image.type)
    if (!r.id) throw new Error("Facebook didn't return a photo id.")
    return r.id
  }

  try {
    const r = await graphPost(`${pageId}/photos`, new URLSearchParams({ url: image.url, published: 'false' }), token)
    if (r.id) return r.id
    throw new Error("Facebook didn't return a photo id.")
  } catch {
    // Facebook couldn't fetch the picture itself: download it here and send the file instead.
    const res = await fetch(image.url, { cache: 'no-store' })
    if (!res.ok) throw new Error(`Couldn't download ${image.url} (HTTP ${res.status})`)
    const r = await sendFile(await res.arrayBuffer(), res.headers.get('content-type') || 'image/jpeg')
    if (!r.id) throw new Error("Facebook didn't return a photo id.")
    return r.id
  }
}

/**
 * Publish a post on the Page with the given images, in order.
 * Falls back to a link post if no image could be uploaded.
 * Returns the Facebook post id (e.g. "203807338329800_1234567890") and any image problems.
 */
export async function publishPagePost({
  message,
  images,
  link,
}: {
  message: string
  images: PostImage[]
  link: string
}): Promise<{ postId: string; imageErrors: string[] }> {
  const { pageId, token } = config()

  const uploads = await Promise.allSettled(images.slice(0, MAX_IMAGES).map((img) => uploadPhoto(pageId, token, img)))
  const mediaIds = uploads.flatMap((u) => (u.status === 'fulfilled' ? [u.value] : []))
  const imageErrors = uploads.flatMap((u) => (u.status === 'rejected' ? [String(u.reason?.message || u.reason)] : []))
  if (imageErrors.length) console.error('Facebook image uploads failed:', imageErrors)

  const params = new URLSearchParams({ message })
  if (mediaIds.length) {
    mediaIds.forEach((id, i) => params.append(`attached_media[${i}]`, JSON.stringify({ media_fbid: id })))
  } else {
    params.append('link', link)
  }

  const result = await graphPost(`${pageId}/feed`, params, token)
  if (!result.id) throw new Error("Facebook didn't return a post id.")
  return { postId: result.id, imageErrors }
}

/** Public link to a Page post id like "pageid_postid". */
export function facebookPostUrl(postId: string): string {
  return `https://www.facebook.com/${postId}`
}
