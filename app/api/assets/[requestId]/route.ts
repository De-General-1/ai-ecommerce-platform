import { type NextRequest, NextResponse } from "next/server"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ requestId: string }> }
) {
  try {
    const { requestId } = await params
    console.log(`Asset status check for: ${requestId}`)

    const response = await fetch(`https://u4xf9rvuwj.execute-api.eu-west-1.amazonaws.com/dev/api/assets/${requestId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`AWS Status API Error: ${response.status} - ${errorText}`)
      return NextResponse.json({ 
        error: "Failed to get asset status",
        details: `${response.status} ${errorText}`
      }, { status: 500 })
    }

    const data = await response.json()
    console.log(`Status response:`, data)
    return NextResponse.json(data)
  } catch (error) {
    console.error("Asset status API error:", error)
    return NextResponse.json({ 
      error: "Failed to get asset status",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}