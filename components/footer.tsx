"use client"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { Github, Twitter, Linkedin, Mail, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

const footerLinks = {
  product: [
    { name: "Features", href: "/#features" },
    { name: "Pricing", href: "/pricing" }
  ],
  company: [
    { name: "About", href: "/about" },
    { name: "Documentation", href: "/docs" }
  ]
}

const socialLinks = [
  { name: "Email", href: "mailto:christian.solomon@amalitech.com", icon: Mail },
  { name: "GitHub", href: "https://github.com/Amali-Tech/strategIQ-ai", icon: Github }
]

export function Footer() {
  const router = useRouter()
  const pathname = usePathname()
  
  const showBackButton = pathname !== '/'
  
  return (
    <footer className="bg-slate-900 text-white">
      <div className="container mx-auto px-4 py-16">
        {/* Back Button */}
        {showBackButton && (
          <div className="mb-8">
            <Button
              onClick={() => router.back()}
              variant="outline"
              className="bg-slate-800 border-slate-700 text-white hover:bg-slate-700 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Button>
          </div>
        )}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="text-2xl font-bold text-white">
              AI E-Commerce Growth Agent
            </Link>
            <p className="text-slate-400 mt-4 max-w-md">
              Transform your products into viral marketing campaigns with AI-powered content generation, 
              market intelligence, and global localization.
            </p>
            <div className="flex space-x-4 mt-6">
              {socialLinks.map((social) => {
                const Icon = social.icon
                return (
                  <Link
                    key={social.name}
                    href={social.href}
                    className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-slate-700 transition-colors"
                  >
                    <Icon className="w-5 h-5" />
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold mb-4">Product</h3>
            <ul className="space-y-2">
              {footerLinks.product.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-slate-400 hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Company</h3>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-slate-400 hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-12 pt-8 text-center">
          <div className="text-slate-400 text-sm">
            © 2025 AI E-Commerce Growth Agent. All rights reserved. Powered by De-Generals.
          </div>
        </div>
      </div>
    </footer>
  )
}