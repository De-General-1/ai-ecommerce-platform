// API Types based on new schema and example requests

export interface Product {
  name: string
  description: string
  category?: string
}

// Basic Campaign Request (for /api/api/simple-capaigns)
export interface BasicCampaignRequest {
  product: Product
  goal: string
  target_audience: string
  budget: number
  region: string
}

// Comprehensive Campaign Request (for /api/global-campaign)
export interface ComprehensiveCampaignRequest {
  product: Product
  goal: string
  target_audience: string
  budget: number
  region: string
  s3_image_key?: string
  image_url?: string
}

// Campaign Response
export interface CampaignResponse {
  campaign_id: string
  status: 'completed' | 'awaiting_assets' | 'processing'
  message: string
  campaign_data: {
    content: string // Campaign strategy as text
  }
}

// Campaign Status Response
export interface CampaignStatusResponse {
  campaign_id: string
  status: 'completed' | 'awaiting_assets' | 'processing'
  progress: number
  created_at: string
  updated_at: string
  context_data: {
    product: Product
    campaign_goals: string[]
    s3_info: any
    target_audience: string
    platform_preferences: string[]
    budget_range: string
    timeline: string | null
    target_markets: string[]
    campaign_objectives: string[]
  }
  result_data: {
    content: string
  }
}

// Enhanced Campaign Data (from expected_response.json)
export interface EnhancedCampaignData {
  success: boolean
  correlation_id: string
  generation_method: string
  product_id: string
  campaign: {
    product: {
      description: string
      image: {
        public_url: string
        s3_key: string
        labels: string[]
      }
    }
    content_ideas: Array<{
      platform: string
      topic: string
      engagement_score: number
      caption: string
      hashtags: string[]
    }>
    campaigns: Array<{
      name: string
      duration: string
      posts_per_week: number
      platforms: string[]
      calendar: Record<string, string>
      adaptations: Record<string, string>
      estimated_reach: string
      engagement_score: string
    }>
    generated_assets: {
      image_prompts: string[]
      video_scripts: Array<{
        type: string
        content: string
      }>
      email_templates: Array<{
        subject: string
        body: string
      }>
      blog_outlines: Array<{
        title: string
        introduction: string
        points: string[]
      }>
    }
    related_youtube_videos: Array<{
      channel_title: string
      description: string
      title: string
      published_at: string
      thumbnail_url: string
      relevance_score: number
      video_id: string
    }>
    platform_recommendations: {
      primary_platforms: string[]
      rationale: string
    }
    market_insights: {
      trending_content_types: string[]
      cultural_considerations: string[]
      audience_preferences: string[]
    }
    analytics: {
      estimatedReach: string
      reachChange: string
      engagementChange: string
      conversionRate: number
      estimatedViews: string
      projectedShares: string
      newFollowers: string
    }
    recommendations: Array<{
      type: string
      title: string
      description: string
    }>
  }
}

// Asset Generation Types
export interface AssetGenerationRequest {
  prompt: string
  style: string
  aspect_ratio: string
  user_id: string
  request_id: string
}

export interface AssetStatusResponse {
  request_id: string
  status: "pending" | "completed" | "failed"
  user_id: string
  prompt: string
  style: string
  aspect_ratio: string
  created_at: string
  generated_at?: string
  s3_key?: string
  s3_url?: string
}

export interface ApiError {
  error: string
  message?: string
}