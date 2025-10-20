"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { EnhancedResults } from "@/components/enhanced-results"
import { GlobalResults } from "@/components/global-results"
import { EnhancedCampaignData } from "@/lib/types"
import { useCampaignStore } from "@/lib/campaign-store"

export default function CampaignResultsPage() {
  const router = useRouter()
  const [campaignData, setCampaignData] = useState<EnhancedCampaignData | null>(null)
  const selectedGoal = useCampaignStore((state: any) => state.selectedGoal)
  const isGlobalCampaign = useCampaignStore((state: { isGlobalCampaign: () => any }) => state.isGlobalCampaign())
  
  console.log('Results page - selectedGoal:', selectedGoal?.title)
  console.log('Results page - isGlobalCampaign:', isGlobalCampaign)

  useEffect(() => {
    const resultsData = localStorage.getItem('campaignResults')
    
    if (resultsData) {
      const parsedData = JSON.parse(resultsData)
      setCampaignData(parsedData)
    } else {
      router.push('/campaign')
    }

    // Prevent going back to processing by clearing history
    window.history.replaceState(null, '', '/campaign/results')
  }, [router])

  if (!campaignData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-slate-900">Loading Results</h3>
            <p className="text-slate-600">Preparing your campaign results...</p>
          </div>
        </div>
      </div>
    )
  }

  return isGlobalCampaign ? 
    <GlobalResults campaignData={campaignData} /> : 
    <EnhancedResults campaignData={campaignData} />
}