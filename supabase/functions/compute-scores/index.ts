import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  try {
    const { record } = await req.json()
    const venue_id = record.venue_id

    if (!venue_id) {
      return new Response("Missing venue_id", { status: 400 })
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Fetch all reviews for this venue
    const { data: reviews, error } = await supabaseClient
      .from('reviews')
      .select('scores')
      .eq('venue_id', venue_id)

    if (error) throw error

    if (!reviews || reviews.length === 0) {
      return new Response("No reviews found", { status: 200 })
    }

    const reviewCount = reviews.length
    const dimensions = ['entrance', 'restroom', 'parking', 'seating', 'signage', 'staff']
    const weights = { entrance: 0.25, restroom: 0.20, parking: 0.15, seating: 0.15, signage: 0.15, staff: 0.10 }
    const rawScores = {}

    for (const dim of dimensions) {
      let sum = 0
      let count = 0
      for (const review of reviews) {
        if (review.scores && review.scores[dim] !== undefined) {
          sum += review.scores[dim]
          count++
        }
      }
      // If there are no ratings for a dimension in the history, fallback to 3.0 neutral
      rawScores[dim] = count > 0 ? parseFloat((sum / count).toFixed(1)) : 3.0
    }

    // Mathematical formula requested:
    // score = (entrance×0.25) + (restroom×0.20) + (parking×0.15) + (seating×0.15) + (signage×0.15) + (staff×0.10)
    const rawCompositeScore = 
      (rawScores.entrance * weights.entrance) +
      (rawScores.restroom * weights.restroom) +
      (rawScores.parking * weights.parking) +
      (rawScores.seating * weights.seating) +
      (rawScores.signage * weights.signage) +
      (rawScores.staff * weights.staff)

    // display_score = bayesian_avg(score, prior=3.0, weight=10)
    const M = 10;
    const C = 3.0;
    const v = reviewCount;
    const bayesianRating = (v / (v + M)) * rawCompositeScore + (M / (v + M)) * C
    const display_score = parseFloat(bayesianRating.toFixed(1))

    // confidence = "low" if reviews < 5 | "medium" if reviews < 20 | "high" if reviews ≥ 20
    let confidence = 'low'
    if (v >= 20) confidence = 'high'
    else if (v >= 5) confidence = 'medium'

    // Update the venue with the new metrics
    // We add display_score and confidence into average_scores payload, or assume they are new columns
    // If they aren't explicit columns, storing them in average_scores JSONb works:
    const updatedMetrics = { 
      ...rawScores, 
      display_score, 
      confidence,
      rawCompositeScore: parseFloat(rawCompositeScore.toFixed(1)) 
    }

    const { error: updateError } = await supabaseClient
      .from('venues')
      .update({ 
        average_scores: updatedMetrics,
        review_count: reviewCount
      })
      .eq('id', venue_id)

    if (updateError) throw updateError

    return new Response(JSON.stringify({ 
      success: true, 
      venue_id, 
      metrics: updatedMetrics
    }), {
      headers: { "Content-Type": "application/json" },
    })

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    })
  }
})
