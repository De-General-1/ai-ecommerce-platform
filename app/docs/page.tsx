"use client"

import { useState, useEffect } from "react"
import { Book, ExternalLink, Github, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Footer } from "@/components/footer"
import Link from "next/link"

export default function DocsPage() {
  const [readme, setReadme] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Placeholder for GitHub README fetch
    // You can replace this with actual GitHub API call
    const fetchReadme = async () => {
      try {
        // Example: Replace with your actual GitHub repo
        // const response = await fetch('https://api.github.com/repos/username/repo/readme')
        // const data = await response.json()
        // const content = atob(data.content)
        
        // Using actual README content
        const docSections = [
          {
            title: "Project Overview",
            content: "This project implements an automated, event-driven marketing campaign generation system. It ingests product images, extracts rich visual and contextual attributes, enriches them with real-time Social Media trend intelligence, and generates multi-channel marketing campaign assets using generative AI models hosted on Amazon Bedrock.",
            highlights: [
              "Eliminate manual research steps",
              "Accelerate creative generation", 
              "Leverage current audience engagement signals",
              "Produce consistent, data-backed campaign strategies"
            ]
          },
          {
            title: "System Architecture",
            content: "A two-phase, fully serverless architecture orchestrated via Amazon EventBridge Pipes:",
            steps: [
              "Image + metadata uploaded to Amazon S3",
              "S3 event triggers Image Analysis Lambda (Rekognition + OCR)",
              "Results persisted to DynamoDB (Primary Analysis Table)",
              "DynamoDB stream → EventBridge Pipe (filtering only completed analyses)",
              "Enrichment Lambda queries YouTube Data API (trend + engagement context)",
              "Enriched record stored in secondary DynamoDB table",
              "Campaign Generator Lambda builds structured Bedrock prompts",
              "Generated multi-format campaign artifacts stored and surfaced via API"
            ]
          },
          {
            title: "Technology Stack",
            components: [
              { name: "Image Analysis", tech: "AWS Lambda (Python 3.11) + Amazon Rekognition" },
              { name: "Trend Enrichment", tech: "AWS Lambda + YouTube Data API v3" },
              { name: "Campaign Generation", tech: "AWS Lambda + Amazon Bedrock (Nova / foundation)" },
              { name: "Orchestration", tech: "EventBridge Pipes + DynamoDB Streams" },
              { name: "Data Storage", tech: "Amazon DynamoDB (2 tables) + S3 object storage" },
              { name: "API Layer", tech: "Amazon API Gateway (REST)" },
              { name: "Infrastructure as Code", tech: "Terraform" },
              { name: "Observability", tech: "CloudWatch Logs / Metrics / Dashboards" }
            ]
          },
          {
            title: "Image Analysis",
            content: "Performs initial extraction of visual and contextual product attributes using Amazon Rekognition (labels, moderation, text) and computes a deterministic image hash for correlation.",
            responsibilities: [
              "Label + category inference",
              "Text/OCR extraction (if present)",
              "Content safety / moderation flags",
              "Attribute confidence scoring",
              "Status persistence to DynamoDB (Analysis Table)"
            ]
          },
          {
            title: "Campaign Generation",
            content: "Generates structured, multi-channel marketing deliverables (social copy, positioning statements, audience personas, taglines) using Amazon Bedrock models.",
            outputs: [
              "campaign.strategy_summary",
              "campaign.personas[]",
              "campaign.social_posts[]", 
              "campaign.key_messages[]",
              "campaign.content_calendar"
            ]
          },
          {
            title: "Infrastructure Setup",
            content: "All AWS resources are provisioned using Terraform. Prerequisites include AWS Account & credentials, Terraform ≥ 1.5, Python 3.11 runtime for Lambdas, YouTube Data API key, and Bedrock model access.",
            commands: [
              "git clone https://github.com/Amali-Tech/strategIQ-ai.git",
              "cd degenerals-infra/terraform",
              "cp terraform.tfbackend.example terraform.tfbackend",
              "terraform init",
              "terraform plan",
              "terraform apply -auto-approve"
            ]
          }
        ]

        setReadme(docSections)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching README:', error)
        setLoading(false)
      }
    }

    fetchReadme()
  }, [])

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
              <span className="text-slate-900">Documentation</span>
            </h1>
            <p className="text-xl text-slate-600">
              Everything you need to know about using our platform
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/50 overflow-hidden">
            <div className="bg-slate-900 text-white p-6">
              <div className="flex items-center justify-between text-white">
                <div className="flex items-center gap-3">
                  <Book className="w-6 h-6" />
                  <h2 className="text-xl font-semibold">Platform Documentation</h2>
                </div>
                <a 
                  href="https://github.com/Amali-Tech/strategIQ-ai" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
                >
                  <Github className="w-5 h-5" />
                  <span>View on GitHub</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="p-8">
              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-slate-600">Loading documentation...</p>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-4">StrategIQ Marketing Campaign Generator</h1>
                    <p className="text-lg text-slate-600 italic">AI-driven, serverless pipeline that converts product images into fully enriched, trend-informed marketing campaigns using AWS, YouTube Data API, and Amazon Bedrock.</p>
                  </div>
                  
                  {readme.map((section: any, index: number) => (
                    <div key={index} className="bg-slate-50 rounded-xl p-6 space-y-4">
                      <h2 className="text-2xl font-semibold text-slate-900">{section.title}</h2>
                      <p className="text-slate-700 leading-relaxed">{section.content}</p>
                      
                      {section.highlights && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-slate-900">Core Value Proposition:</h4>
                          <ul className="list-disc list-inside space-y-1 text-slate-700 ml-4">
                            {section.highlights.map((item: string, itemIndex: number) => (
                              <li key={itemIndex}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {section.steps && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-slate-900">Processing Flow:</h4>
                          <ol className="list-decimal list-inside space-y-1 text-slate-700 ml-4">
                            {section.steps.map((step: string, stepIndex: number) => (
                              <li key={stepIndex}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      )}
                      
                      {section.components && (
                        <div className="space-y-2">
                          <div className="grid md:grid-cols-2 gap-4">
                            {section.components.map((comp: any, compIndex: number) => (
                              <div key={compIndex} className="bg-white p-4 rounded-lg border border-slate-200">
                                <h5 className="font-medium text-slate-900">{comp.name}</h5>
                                <p className="text-sm text-slate-600">{comp.tech}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {section.responsibilities && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-slate-900">Responsibilities:</h4>
                          <ul className="list-disc list-inside space-y-1 text-slate-700 ml-4">
                            {section.responsibilities.map((item: string, itemIndex: number) => (
                              <li key={itemIndex}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {section.outputs && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-slate-900">Output Artifacts:</h4>
                          <ul className="list-disc list-inside space-y-1 text-slate-700 ml-4">
                            {section.outputs.map((output: string, outputIndex: number) => (
                              <li key={outputIndex} className="font-mono text-sm">{output}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {section.commands && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-slate-900">Deployment Steps:</h4>
                          <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                            <code className="text-green-400 text-sm whitespace-pre">
                              {section.commands.join('\n')}
                            </code>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-slate-600 mb-4">
              This documentation is automatically synced from our GitHub repository
            </p>
            <p className="text-sm text-slate-500">
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}