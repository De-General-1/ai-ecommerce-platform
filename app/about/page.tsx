import { Target, Users, Lightbulb, Award, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Footer } from "@/components/footer"
import Link from "next/link"

const values = [
  {
    icon: Target,
    title: "Mission-Driven",
    description: "Democratizing AI-powered marketing for businesses of all sizes"
  },
  {
    icon: Users,
    title: "Customer-Centric",
    description: "Every feature is built with our users' success in mind"
  },
  {
    icon: Lightbulb,
    title: "Innovation First",
    description: "Constantly pushing the boundaries of what's possible with AI"
  },
  {
    icon: Award,
    title: "Quality Focused",
    description: "Delivering exceptional results through cutting-edge technology"
  }
]

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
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
              About
              <span className=""> Our Mission</span>
            </h1>
            <p className="text-xl text-slate-600">
              Empowering businesses to create viral marketing campaigns with the power of AI
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 md:p-12 border border-slate-200/50 mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-6">Our Story</h2>
            <div className="prose prose-lg text-slate-700 space-y-6">
              <p>
                AI E-Commerce Growth Agent was born from a simple observation: while AI technology was advancing rapidly, 
                most businesses struggled to harness its power for marketing and growth.
              </p>
              <p>
                We saw talented entrepreneurs and business owners spending countless hours trying to create engaging content, 
                understand market trends, and reach global audiences - tasks that AI could handle efficiently and effectively.
              </p>
              <p>
                Our platform bridges this gap by providing intelligent, automated solutions that transform any product 
                into compelling marketing campaigns. We believe every business deserves access to enterprise-level 
                marketing intelligence, regardless of size or budget.
              </p>
         
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {values.map((value, index) => {
              const Icon = value.icon
              return (
                <div key={index} className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-slate-200/50">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mb-6">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-4">{value.title}</h3>
                  <p className="text-slate-600">{value.description}</p>
                </div>
              )
            })}
          </div>

          <div className="text-center bg-white/80 backdrop-blur-sm rounded-2xl p-8 md:p-12 border border-slate-200/50">
            <h2 className="text-3xl font-bold text-slate-900 mb-6">Powered by De-Generals</h2>
            <p className="text-lg text-slate-600 mb-8">
              Built by a team of AI researchers, marketing experts, and growth hackers who understand 
              the challenges of modern digital marketing.
            </p>
            <div className="flex justify-center">
              <a 
                href="mailto:christian.solomon@amalitech.com" 
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-4 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl"
              >
                Get in Touch
              </a>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}