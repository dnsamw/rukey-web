import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase/admin'
import { getAdminUser } from '@/lib/security/admin'

// Matches the media bucket's file_size_limit (2 MB) in Supabase.
const MAX_SIZE = 2 * 1024 * 1024 // 2 MB

// Raster images only. SVG is excluded because it can carry script.
// Each type is checked against the file's first bytes, not only the type the browser reports.
const IMAGE_TYPES: Record<string, { ext: string; matches: (b: Uint8Array) => boolean }> = {
  'image/jpeg': { ext: 'jpg', matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/png': { ext: 'png', matches: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  'image/gif': { ext: 'gif', matches: (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 },
  'image/webp': {
    ext: 'webp',
    matches: (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP',
  },
  'image/avif': { ext: 'avif', matches: (b) => ascii(b, 4, 8) === 'ftyp' && ascii(b, 8, 12).startsWith('avi') },
}

function ascii(bytes: Uint8Array, start: number, end: number) {
  return String.fromCharCode(...bytes.slice(start, end))
}

export async function POST(req: Request) {
  if (!(await getAdminUser())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await req.formData()
  const file = formData.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file received.' }, { status: 400 })
  }

  const type = IMAGE_TYPES[file.type]
  if (!type) {
    return NextResponse.json({ error: 'Upload a JPG, PNG, WebP, AVIF or GIF image.' }, { status: 400 })
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'Images must be under 2 MB.' }, { status: 400 })
  }

  const bytes = new Uint8Array(await file.arrayBuffer())
  if (!type.matches(bytes)) {
    return NextResponse.json({ error: 'That file is not a valid image.' }, { status: 400 })
  }

  // The extension comes from the checked type, never from the uploaded file name.
  const filename = `${Date.now()}-${crypto.randomUUID()}.${type.ext}`

  const { error } = await adminClient.storage
    .from('media')
    .upload(filename, bytes, { contentType: file.type })

  if (error) {
    console.error('upload error:', error.message)
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 })
  }

  const { data } = adminClient.storage.from('media').getPublicUrl(filename)
  return NextResponse.json({ url: data.publicUrl })
}
