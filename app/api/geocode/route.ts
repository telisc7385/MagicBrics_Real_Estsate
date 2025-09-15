import { type NextRequest, NextResponse } from "next/server"

export interface GeocodeResult {
  latitude: number
  longitude: number
  label: string
  confidence: number
}

export async function POST(request: NextRequest) {
  try {
    const { locations } = await request.json()

    if (!locations || !Array.isArray(locations)) {
      return NextResponse.json({ error: "Invalid locations array" }, { status: 400 })
    }

    const apiKey = process.env.POSITIONSTACK_API_KEY

    if (!apiKey) {
      console.error("PositionStack API key not found")
      return NextResponse.json({ error: "PositionStack API key not configured" }, { status: 500 })
    }

    const geocodeResults: { [key: string]: GeocodeResult | null } = {}

    // Process locations in batches to avoid rate limiting
    for (const location of locations) {
      try {
        const encodedLocation = encodeURIComponent(location)
        const apiUrl = `https://api.positionstack.com/v1/forward?access_key=${apiKey}&query=${encodedLocation}&limit=1`

        console.log(`Geocoding: ${location}`)

        const response = await fetch(apiUrl, {
          headers: {
            Accept: "application/json",
            "User-Agent": "PropertyFinder/1.0",
          },
          timeout: 10000, // 10 second timeout
        })

        if (!response.ok) {
          console.error(`Geocoding HTTP error for ${location}: ${response.status} ${response.statusText}`)
          geocodeResults[location] = null
          continue
        }

        // Get response text first to check if it's valid JSON
        const responseText = await response.text()

        if (!responseText || responseText.trim() === "") {
          console.error(`Empty response for ${location}`)
          geocodeResults[location] = null
          continue
        }

        // Check if response looks like JSON
        if (!responseText.trim().startsWith("{") && !responseText.trim().startsWith("[")) {
          console.error(`Non-JSON response for ${location}: ${responseText.substring(0, 100)}`)
          geocodeResults[location] = null
          continue
        }

        let data
        try {
          data = JSON.parse(responseText)
        } catch (parseError) {
          console.error(`JSON parse error for ${location}:`, parseError)
          console.error(`Response text: ${responseText.substring(0, 200)}`)
          geocodeResults[location] = null
          continue
        }

        // Check for API errors in the response
        if (data.error) {
          console.error(`PositionStack API error for ${location}:`, data.error)
          geocodeResults[location] = null
          continue
        }

        if (data.data && Array.isArray(data.data) && data.data.length > 0) {
          const result = data.data[0]

          // Validate required fields
          if (typeof result.latitude === "number" && typeof result.longitude === "number") {
            geocodeResults[location] = {
              latitude: result.latitude,
              longitude: result.longitude,
              label: result.label || location,
              confidence: result.confidence || 0.5,
            }
            console.log(`Successfully geocoded ${location}: ${result.latitude}, ${result.longitude}`)
          } else {
            console.error(`Invalid coordinates for ${location}:`, result)
            geocodeResults[location] = null
          }
        } else {
          console.log(`No results found for ${location}`)
          geocodeResults[location] = null
        }

        // Add delay to respect rate limits (free tier: 1 request per second)
        await new Promise((resolve) => setTimeout(resolve, 1100))
      } catch (error) {
        console.error(`Error geocoding ${location}:`, error)
        geocodeResults[location] = null
      }
    }

    const successCount = Object.values(geocodeResults).filter((result) => result !== null).length
    console.log(`Geocoding completed: ${successCount}/${locations.length} successful`)

    return NextResponse.json({
      results: geocodeResults,
      summary: {
        total: locations.length,
        successful: successCount,
        failed: locations.length - successCount,
      },
    })
  } catch (error) {
    console.error("Geocoding API error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
