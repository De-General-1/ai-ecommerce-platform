import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    console.log('Asset generation request received')
    const body = await request.json()
    console.log('Request body:', body)
    const { prompt, style, aspect_ratio, user_id, request_id } = body

    if (!prompt || !user_id || !request_id) {
      console.log('Missing required fields')
      return NextResponse.json({ 
        error: "prompt, user_id, and request_id are required" 
      }, { status: 400 })
    }

    console.log('Making request to AWS API...')

    const response = await fetch("https://u4xf9rvuwj.execute-api.eu-west-1.amazonaws.com/dev/api/assets", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt,
        style: style || "vivid",
        aspect_ratio: aspect_ratio || "16:9",
        user_id,
        request_id
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`AWS API Error: ${response.status} - ${errorText}`)
      throw new Error(`Asset generation request failed: ${response.status} ${errorText}`)
    }

    const contentType = response.headers.get("content-type")
    console.log(`Response content-type: ${contentType}`)
    
    if (contentType?.includes("xml")) {
      const xmlText = await response.text()
      console.log(`XML Response: ${xmlText}`)
      return NextResponse.json({ 
        message: "Asset generation request queued",
        request_id 
      })
    } else {
      const data = await response.json()
      console.log(`JSON Response:`, data)
      return NextResponse.json(data)
    }
  } catch (error) {
    console.error("Asset generation API error:", error)
    return NextResponse.json({ 
      error: "Failed to generate asset",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}