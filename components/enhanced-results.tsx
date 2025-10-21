"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { 
  TrendingUp, 
  Copy, 
  Heart, 
  MessageCircle, 
  Share, 
  Download,
  Sparkles,
  Eye,
  Target,
  Calendar,
  Image as ImageIcon,
  Video,
  Mail,
  Loader2,
  XCircle
} from "lucide-react"
import { motion } from "framer-motion"
import { config } from "@/lib/config"
// import { EnhancedCampaignData, AssetStatusResponse } from "@/lib/types"

interface AssetStatusResponse {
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

interface EnhancedResultsProps {
  campaignData: any
}

// Generate unique user ID
const generateUserId = () => {
  const stored = localStorage.getItem('ai_platform_user_id')
  if (stored) return stored
  
  const newId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  localStorage.setItem('ai_platform_user_id', newId)
  return newId
}

export function EnhancedResults({ campaignData }: EnhancedResultsProps) {
  const [assetStatuses, setAssetStatuses] = useState<Map<string, AssetStatusResponse>>(new Map())
  const [loadingAssets, setLoadingAssets] = useState<Set<string>>(new Set())
  const [userId] = useState(() => generateUserId())
  const [activeRequests] = useState(() => new Set<string>())
  const [loadingPrompts, setLoadingPrompts] = useState<Set<string>>(new Set())
  const [imageError, setImageError] = useState(false)

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const generateAsset = useCallback(async (prompt: string) => {
    // Prevent duplicate requests for the same prompt
    if (loadingPrompts.has(prompt)) return
    
    const requestId = crypto?.randomUUID?.() || `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    setLoadingPrompts(prev => new Set(prev).add(prompt))
    setLoadingAssets(prev => new Set(prev).add(requestId))
    
    const requestBody = {
      prompt,
      style: "vivid",
      aspect_ratio: "16:9",
      user_id: userId,
      request_id: requestId
    }

    try {
      const response = await fetch(`/api/assets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        throw new Error(`Failed to generate asset: ${response.status}`)
      }

      // Start polling for status
      pollAssetStatus(requestId, prompt)
      
    } catch (error) {
      console.error("Asset generation error:", error)
      setLoadingPrompts(prev => {
        const newSet = new Set(prev)
        newSet.delete(prompt)
        return newSet
      })
      setLoadingAssets(prev => {
        const newSet = new Set(prev)
        newSet.delete(requestId)
        return newSet
      })
    }
  }, [userId, loadingPrompts])

  const pollAssetStatus = useCallback(async (requestId: string, prompt: string) => {
    let attempts = 0
    const maxAttempts = 30
    const interval = 5000

    const poll = async () => {
      if (attempts >= maxAttempts) {
        setLoadingAssets(prev => {
          const newSet = new Set(prev)
          newSet.delete(requestId)
          return newSet
        })
        setLoadingPrompts(prev => {
          const newSet = new Set(prev)
          newSet.delete(prompt)
          return newSet
        })
        return
      }

      try {
        const response = await fetch(`/api/assets/${requestId}`)
        
        if (!response.ok) {
          throw new Error(`Failed to fetch status: ${response.status}`)
        }

        const status: AssetStatusResponse = await response.json()
        setAssetStatuses(prev => new Map(prev).set(requestId, status))

        if (status.status === "completed" || status.status === "failed") {
          setLoadingAssets(prev => {
            const newSet = new Set(prev)
            newSet.delete(requestId)
            return newSet
          })
          setLoadingPrompts(prev => {
            const newSet = new Set(prev)
            newSet.delete(prompt)
            return newSet
          })
        } else {
          attempts++
          setTimeout(poll, interval)
        }
      } catch (error) {
        attempts++
        if (attempts >= maxAttempts) {
          setLoadingAssets(prev => {
            const newSet = new Set(prev)
            newSet.delete(requestId)
            return newSet
          })
          setLoadingPrompts(prev => {
            const newSet = new Set(prev)
            newSet.delete(prompt)
            return newSet
          })
        } else {
          setTimeout(poll, interval)
        }
      }
    }

    poll()
  }, [])

  const { campaign } = campaignData

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex-shrink-0">
                {imageError ? (
                  <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl shadow-md flex items-center justify-center">
                    <ImageIcon className="w-12 h-12 text-gray-400" />
                  </div>
                ) : (
                  <img
                    src={campaign.product.image.public_url}
                    alt="Product"
                    className="w-32 h-32 object-cover rounded-xl shadow-md"
                    onError={() => setImageError(true)}
                  />
                )}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {campaign.campaigns[0]?.name || "Campaign Results"}
                </h1>
                <p className="text-gray-600 mb-4">{campaign.product.description}</p>
                <div className="flex flex-wrap gap-2">
                  {campaign.product.image.labels.map((label: string) => (
                    <Badge key={label} variant="secondary">{label}</Badge>
                  ))}
                </div>
              </div>
              <div className="flex-shrink-0">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <Eye className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                    <p className="text-2xl font-bold text-blue-600">{campaign.analytics.estimatedReach}</p>
                    <p className="text-sm text-gray-600">Est. Reach</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <TrendingUp className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                    <p className="text-2xl font-bold text-purple-600">{campaign.analytics.engagementChange}</p>
                    <p className="text-sm text-gray-600">Engagement</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="mb-8 flex justify-center gap-4">
          <Button 
            onClick={() => window.location.href = '/campaign'}
            size="lg"
            className="bg-blue-600 hover:bg-blue-600 cursor-pointer" 
          >
            Start New Campaign
          </Button>
          <Button 
            onClick={() => window.location.href = '/'}
            variant="outline"
            size="lg"
            className="hover:bg-white/10 cursor-pointer"
          >
            Back to Home
          </Button>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-white rounded-xl shadow-sm border">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="content">Content Ideas</TabsTrigger>
            <TabsTrigger value="assets">Generated Assets</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="space-y-6">
              {campaign.campaigns?.map((campaignItem: any, index: number) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5" />
                      {campaignItem.name}
                    </CardTitle>
                    <div className="flex gap-4 text-sm text-gray-600">
                      <span>Duration: {campaignItem.duration}</span>
                      <span>Posts/Week: {campaignItem.posts_per_week}</span>
                      <span>Est. Reach: {campaignItem.estimated_reach}</span>
                      <span>Engagement: {campaignItem.engagement_score}%</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-2">
                      <div>
                        <h4 className="font-medium mb-3">Platforms</h4>
                        <div className="flex flex-wrap gap-2">
                          {campaignItem.platforms?.map((platform: string) => (
                            <Badge key={platform} variant="outline">{platform}</Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium mb-3">Platform Adaptations</h4>
                        <div className="space-y-2">
                          {Object.entries(campaignItem.adaptations || {}).map(([platform, adaptation]) => (
                            <div key={platform} className="text-sm">
                              <span className="font-medium text-blue-600">{platform}:</span>
                              <span className="ml-2 text-gray-600">{String(adaptation)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-3">Campaign Timeline</h4>
                      <div className="grid gap-3 md:grid-cols-2">
                        {Object.entries(campaignItem.calendar || {}).map(([week, activity]) => (
                          <div key={week} className="border-l-4 border-blue-500 pl-4 py-2">
                            <h5 className="font-medium">{week}</h5>
                            <p className="text-sm text-gray-600">{String(activity)}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-3">Suggested Content Ideas for This Campaign</h4>
                      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {campaign.content_ideas
                          ?.filter((idea: any) => campaignItem.platforms?.includes(idea.platform))
                          ?.map((idea: any, ideaIndex: number) => (
                          <div key={ideaIndex} className="border rounded-lg p-3 bg-gray-50">
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant="secondary" className="text-xs">{idea.platform}</Badge>
                              <Badge variant={idea.engagement_score > 85 ? "default" : "outline"} className="text-xs">
                                {idea.engagement_score}%
                              </Badge>
                            </div>
                            <h5 className="font-medium text-sm mb-1">{idea.topic}</h5>
                            <p className="text-xs text-gray-600 overflow-hidden" style={{display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'}}>{idea.caption}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="content">
            <div className="grid gap-4 md:grid-cols-2">
              {campaign.content_ideas.map((idea: any, index:any) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg">{idea.topic}</CardTitle>
                        <Badge variant={idea.engagement_score > 85 ? "default" : "secondary"} className="flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          {idea.engagement_score}%
                        </Badge>
                      </div>
                      <Badge variant="outline" className="w-fit">
                        {idea.platform}
                      </Badge>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Caption</h4>
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <p className="text-sm">{idea.caption}</p>
                          <Button variant="ghost" size="sm" className="mt-2 h-8" onClick={() => copyToClipboard(idea.caption)}>
                            <Copy className="w-4 h-4 mr-2" />
                            Copy Caption
                          </Button>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Hashtags</h4>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {idea.hashtags.map((hashtag: string) => (
                            <Badge key={hashtag} variant="secondary" className="text-xs">
                              {hashtag}
                            </Badge>
                          ))}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8"
                          onClick={() => copyToClipboard(idea.hashtags.join(" "))}
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          Copy Hashtags
                        </Button>
                      </div>

                      <div className="bg-blue-50 p-3 rounded-lg">
                        <h4 className="font-medium mb-2 text-blue-700">Engagement Prediction</h4>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div className="text-center">
                            <Heart className="w-4 h-4 mx-auto mb-1 text-red-500" />
                            <p className="font-medium">{Math.floor(idea.engagement_score * 12)}K</p>
                            <p className="text-gray-600 text-xs">Likes</p>
                          </div>
                          <div className="text-center">
                            <MessageCircle className="w-4 h-4 mx-auto mb-1 text-blue-500" />
                            <p className="font-medium">{Math.floor(idea.engagement_score * 2.5)}K</p>
                            <p className="text-gray-600 text-xs">Comments</p>
                          </div>
                          <div className="text-center">
                            <Share className="w-4 h-4 mx-auto mb-1 text-green-500" />
                            <p className="font-medium">{Math.floor(idea.engagement_score * 1.2)}K</p>
                            <p className="text-gray-600 text-xs">Shares</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="assets">
            <div className="space-y-6">
              {/* Image Prompts */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="w-5 h-5" />
                    Image Assets
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    {campaign.generated_assets.image_prompts.map((prompt:any, index:any) => (
                      <div key={index} className="border rounded-lg p-4 space-y-3">
                        <p className="text-sm font-medium">{prompt}</p>
                        <Button
                          onClick={() => generateAsset(prompt)}
                          disabled={loadingPrompts.has(prompt)}
                          className="w-full"
                        >
                          {loadingPrompts.has(prompt) ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4 mr-2" />
                              Generate Asset
                            </>
                          )}
                        </Button>
                        
                        {/* Loading animation */}
                        {loadingPrompts.has(prompt) && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="mt-3 p-6 border-2 border-dashed border-blue-300 rounded-lg bg-blue-50"
                          >
                            <div className="flex flex-col items-center space-y-3">
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                              >
                                <Sparkles className="w-8 h-8 text-blue-500" />
                              </motion.div>
                              <div className="text-center">
                                <p className="text-sm font-medium text-blue-700">Creating your image...</p>
                                <p className="text-xs text-blue-600 mt-1">This may take up to 2 minutes</p>
                              </div>
                              <motion.div 
                                className="w-full bg-blue-200 rounded-full h-2"
                                initial={{ opacity: 0.5 }}
                              >
                                <motion.div 
                                  className="bg-blue-500 h-2 rounded-full"
                                  animate={{ width: ["0%", "100%", "0%"] }}
                                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                />
                              </motion.div>
                            </div>
                          </motion.div>
                        )}
                        
                        {/* Show generated assets */}
                        {Array.from(assetStatuses.values())
                          .filter(status => status.prompt === prompt)
                          .map(status => (
                            <div key={status.request_id} className="mt-3">
                              {status.status === "completed" && status.s3_url && (
                                <motion.div 
                                  initial={{ opacity: 0, y: 20 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className="space-y-2"
                                >
                                  <img
                                    src={status.s3_url}
                                    alt={status.prompt}
                                    className="w-full rounded-lg shadow-md"
                                  />
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline" asChild>
                                      <a href={status.s3_url} target="_blank" rel="noopener noreferrer">
                                        <Download className="w-4 h-4 mr-2" />
                                        Download
                                      </a>
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={() => copyToClipboard(status.s3_url!)}>
                                      <Copy className="w-4 h-4 mr-2" />
                                      Copy URL
                                    </Button>
                                  </div>
                                </motion.div>
                              )}
                              {status.status === "failed" && (
                                <motion.div 
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="flex items-center gap-2 text-red-600"
                                >
                                  <XCircle className="w-4 h-4" />
                                  <span className="text-sm">Generation failed</span>
                                </motion.div>
                              )}
                            </div>
                          ))}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Other Assets */}
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Video className="w-5 h-5" />
                      Video Scripts
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {campaign.generated_assets.video_scripts.map((script:any, index:any) => (
                      <div key={index} className="border rounded-lg p-4">
                        <h4 className="font-medium mb-2">{script.type}</h4>
                        <p className="text-sm text-gray-600 mb-3">{script.content}</p>
                        <Button size="sm" variant="outline" onClick={() => copyToClipboard(script.content)}>
                          <Copy className="w-4 h-4 mr-2" />
                          Copy Script
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="w-5 h-5" />
                      Email Templates
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {campaign.generated_assets.email_templates.map((template:any, index:any) => (
                      <div key={index} className="border rounded-lg p-4">
                        <h4 className="font-medium mb-2">{template.subject}</h4>
                        <p className="text-sm text-gray-600 mb-3 whitespace-pre-line">{template.body}</p>
                        <Button size="sm" variant="outline" onClick={() => copyToClipboard(`Subject: ${template.subject}\n\n${template.body}`)}>
                          <Copy className="w-4 h-4 mr-2" />
                          Copy Template
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="space-y-8">
              {/* Key Metrics Overview */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <Eye className="w-8 h-8 text-blue-600" />
                        <Badge variant="secondary" className="bg-blue-200 text-blue-800">{campaign.analytics.reachChange}</Badge>
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-blue-700 mb-1">{campaign.analytics.estimatedReach}</p>
                        <p className="text-sm text-blue-600 font-medium">Estimated Reach</p>
                        <Progress value={75} className="mt-3 h-2" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <TrendingUp className="w-8 h-8 text-purple-600" />
                        <Badge variant="secondary" className="bg-purple-200 text-purple-800">+{campaign.analytics.engagementChange}</Badge>
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-purple-700 mb-1">{campaign.analytics.engagementChange}</p>
                        <p className="text-sm text-purple-600 font-medium">Engagement Rate</p>
                        <Progress value={85} className="mt-3 h-2" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <Share className="w-8 h-8 text-green-600" />
                        <Badge variant="secondary" className="bg-green-200 text-green-800">Viral</Badge>
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-green-700 mb-1">{campaign.analytics.projectedShares}</p>
                        <p className="text-sm text-green-600 font-medium">Projected Shares</p>
                        <Progress value={92} className="mt-3 h-2" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                  <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <Heart className="w-8 h-8 text-orange-600" />
                        <Badge variant="secondary" className="bg-orange-200 text-orange-800">{campaign.analytics.conversionRate}%</Badge>
                      </div>
                      <div>
                        <p className="text-3xl font-bold text-orange-700 mb-1">{campaign.analytics.newFollowers}</p>
                        <p className="text-sm text-orange-600 font-medium">New Followers</p>
                        <Progress value={68} className="mt-3 h-2" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Detailed Analytics */}
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Performance Breakdown
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Estimated Views</span>
                        <span className="text-sm text-gray-600">{campaign.analytics.estimatedViews}</span>
                      </div>
                      <Progress value={80} className="h-3" />
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Conversion Rate</span>
                        <span className="text-sm text-gray-600">{campaign.analytics.conversionRate}%</span>
                      </div>
                      <Progress value={parseInt(campaign.analytics.conversionRate)} className="h-3" />
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Audience Growth</span>
                        <span className="text-sm text-gray-600">+{campaign.analytics.newFollowers}</span>
                      </div>
                      <Progress value={75} className="h-3" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5" />
                      Campaign Goals
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Primary Goal Achievement</h4>
                      <div className="flex items-center gap-3">
                        <Progress value={85} className="flex-1 h-2" />
                        <span className="text-sm font-medium text-blue-700">85%</span>
                      </div>
                      <p className="text-xs text-blue-600 mt-1">Brand awareness increase</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <h4 className="font-medium text-purple-900 mb-2">Engagement Target</h4>
                      <div className="flex items-center gap-3">
                        <Progress value={92} className="flex-1 h-2" />
                        <span className="text-sm font-medium text-purple-700">92%</span>
                      </div>
                      <p className="text-xs text-purple-600 mt-1">Social media engagement</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="font-medium text-green-900 mb-2">Reach Target</h4>
                      <div className="flex items-center gap-3">
                        <Progress value={78} className="flex-1 h-2" />
                        <span className="text-sm font-medium text-green-700">78%</span>
                      </div>
                      <p className="text-xs text-green-600 mt-1">Audience reach goals</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="insights">
            <div className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Market Insights</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Trending Content Types</h4>
                      <div className="flex flex-wrap gap-2">
                        {campaign.market_insights.trending_content_types.map((type:any, index:any) => (
                          <Badge key={index} variant="outline">{type}</Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Audience Preferences</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {campaign.market_insights.audience_preferences.map((pref:any, index:any) => (
                          <li key={index}>• {pref}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Cultural Considerations</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {campaign.market_insights.cultural_considerations.map((consideration:any, index:any) => (
                          <li key={index}>• {consideration}</li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Platform Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Primary Platforms</h4>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {campaign.platform_recommendations.primary_platforms.map((platform:any, index:any) => (
                          <Badge key={index} variant="default">{platform}</Badge>
                        ))}
                      </div>
                      <p className="text-sm text-gray-600">{campaign.platform_recommendations.rationale}</p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Recommendations</h4>
                      <div className="space-y-3">
                        {campaign.recommendations.map((rec:any, index:any) => (
                          <div key={index} className="border-l-4 border-blue-500 pl-4">
                            <h5 className="font-medium">{rec.title}</h5>
                            <p className="text-sm text-gray-600">{rec.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* <Card>
                <CardHeader>
                  <CardTitle>Related YouTube Content</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {campaign.related_youtube_videos?.map((video:any, index:any) => (
                      <div key={index} className="border rounded-lg p-3 hover:shadow-md transition-shadow">
                        <img 
                          src={video.thumbnail_url} 
                          alt={video.title}
                          className="w-full h-24 object-cover rounded mb-2"
                        />
                        <h5 className="font-medium text-sm mb-1 overflow-hidden" style={{display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'}}>
                          {video.title}
                        </h5>
                        <p className="text-xs text-gray-600 mb-2">{video.channel_title}</p>
                        <div className="flex justify-between items-center">
                          <Badge variant="secondary" className="text-xs">Score: {video.relevance_score}</Badge>
                          <Button size="sm" variant="outline" asChild>
                            <a href={`https://youtube.com/watch?v=${video.video_id}`} target="_blank" rel="noopener noreferrer">
                              Watch
                            </a>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card> */}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}