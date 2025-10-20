import { create } from 'zustand'

interface CampaignStore {
  selectedGoal: any | null
  setSelectedGoal: (goal: any) => void
  isGlobalCampaign: () => boolean
}

export const useCampaignStore = create<CampaignStore>((set, get) => ({
  selectedGoal: null,
  setSelectedGoal: (goal: any) => set({ selectedGoal: goal }),
  isGlobalCampaign: () => {
    const goal = get().selectedGoal
    return goal?.title?.trim() === "Go Viral Globally"
  }
}))