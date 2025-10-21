import { Check, Zap, Crown, Rocket, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Footer } from "@/components/footer"
import Link from "next/link"

const plans = [
  {
    name: "Basic Campaign",
    price: "$18",
    period: "/campaign",
    description: "Perfect for testing and small campaigns",
    icon: Zap,
    features: [
      "Single platform campaign",
      "AI content generation",
      "3 content ideas",
      "Analytics",
      "Instant delivery"
    ],
    popular: false
  },
  {
    name: "Pro Campaign",
    price: "$29",
    period: "/campaign",
    description: "Most popular for growing businesses",
    icon: Crown,
    features: [
      "Single platform campaign",
      "Advanced AI content generation",
      "5 content ideas",
      "Advanced analytics",
      "Market intelligence",
      "Asset generation",
      "Priority support",
      "Instant delivery"
    ],
    popular: true
  },
  {
    name: "Global Campaign",
    price: "$60",
    period: "/campaign",
    description: "For worldwide reach and cultural adaptation",
    icon: Rocket,
    features: [
      "Global multi-platform campaign",
      "Cultural localization",
      "10+ content ideas",
      "Regional market insights",
      "Premium AI models",
      "Asset generation",
      "Dedicated support",
      "Instant delivery"
    ],
    popular: false
  }
]

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 py-16">
        {/* Back Button */}
        <div className="mb-8">
          <Link href="/">
            <Button variant="outline" className="bg-white/80 border-slate-300 hover:bg-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
        
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6">
            Simple, Transparent
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> Pricing</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Choose the perfect plan for your business growth needs
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => {
            const Icon = plan.icon
            return (
              <div key={index} className={`relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border transition-all duration-300 hover:shadow-xl ${
                plan.popular ? 'border-blue-500 shadow-lg scale-105' : 'border-slate-200/50'
              }`}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-8">
                  <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 ${
                    plan.popular ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'bg-slate-100'
                  }`}>
                    <Icon className={`w-8 h-8 ${plan.popular ? 'text-white' : 'text-slate-600'}`} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                  <p className="text-slate-600 mb-4">{plan.description}</p>
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold text-slate-900">{plan.price}</span>
                    <span className="text-slate-600 ml-1">{plan.period}</span>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-slate-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button className={`w-full py-3 rounded-xl font-semibold transition-all ${
                  plan.popular 
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl' 
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
                }`}>
                  Get Started
                </Button>
              </div>
            )
          })}
        </div>

        <div className="text-center mt-16">
          <p className="text-slate-600 mb-4">Pay per campaign. No subscriptions or hidden fees.</p>
          <p className="text-sm text-slate-500">Need bulk pricing or custom features? <a href="mailto:christian.solomon@amalitech.com" className="text-blue-600 hover:underline">Contact us</a></p>
        </div>
      </div>
      <Footer />
    </div>
  )
}