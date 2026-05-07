import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  try {
    // Parse multipart/form-data automatically via Deno Web APIs
    const formData = await req.formData()
    const file = formData.get('file') as File
    const venue_id = formData.get('venue_id') as string
    const review_id = formData.get('review_id') as string
    const category = formData.get('category') as string

    if (!file || !venue_id) {
      return new Response(JSON.stringify({ error: "Missing file or venue_id" }), { status: 400 })
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Generate unique storage path
    const fileExt = file.name.split('.').pop()
    const filePath = `${venue_id}/${crypto.randomUUID()}.${fileExt}`

    // 1. Upload file to Supabase Storage bucket
    const { data: uploadData, error: uploadError } = await supabaseClient.storage
      .from('venue-photos')
      .upload(filePath, file)

    if (uploadError) throw uploadError

    // 2. Resolve public CDN URL
    const { data: { publicUrl } } = supabaseClient.storage
      .from('venue-photos')
      .getPublicUrl(filePath)

    // 3. Attach standard reference into the PostgreSQL `photos` table
    const { error: dbError } = await supabaseClient
      .from('photos')
      .insert({
        venue_id,
        review_id: review_id || null, // Optional connection
        url: publicUrl,
        category: category || 'general'
      })

    if (dbError) throw dbError

    // Return the successful CDN url back to client
    return new Response(
      JSON.stringify({ success: true, url: publicUrl }),
      { headers: { "Content-Type": "application/json" } }
    )

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    })
  }
})
