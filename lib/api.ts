import type { RealEstateProject } from "@/app/api/projects/[cityName]/route"
import type { GeocodeResult } from "@/app/api/geocode/route"

export class ProjectsAPI {
  static async fetchProjectsStream(
    cityName: string,
    onBatch: (projects: RealEstateProject[]) => void,
    onComplete: () => void,
    onError: (error: Error) => void,
  ) {
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(cityName)}?stream=true`)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) {
        throw new Error("Response body is not readable")
      }

      while (true) {
        const { done, value } = await reader.read()

        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split("\n").filter((line) => line.trim())

        for (const line of lines) {
          try {
            const data = JSON.parse(line)
            if (data.done) {
              onComplete()
              return
            }
            if (data.projects && data.projects.length > 0) {
              onBatch(data.projects)
            }
          } catch (parseError) {
            console.error("Error parsing stream data:", parseError)
          }
        }
      }
    } catch (error) {
      onError(error instanceof Error ? error : new Error("Unknown error occurred"))
    }
  }

  static async fetchAllProjects(cityName: string): Promise<RealEstateProject[]> {
    const response = await fetch(`/api/projects/${encodeURIComponent(cityName)}`)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data.projects
  }

  static async geocodeLocations(locations: string[]): Promise<{ [key: string]: GeocodeResult | null }> {
    const maxRetries = 2 // Reduced retries to avoid overwhelming the API
    let attempt = 0

    while (attempt < maxRetries) {
      try {
        console.log(`Geocoding attempt ${attempt + 1} for ${locations.length} locations`)

        const response = await fetch("/api/geocode", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ locations }),
        })

        if (!response.ok) {
          const errorText = await response.text()
          throw new Error(`HTTP ${response.status}: ${errorText}`)
        }

        const data = await response.json()

        if (data.error) {
          throw new Error(data.error)
        }

        console.log(`Geocoding summary:`, data.summary)
        return data.results || {}
      } catch (error) {
        attempt++
        console.error(`Geocoding attempt ${attempt} failed:`, error)

        if (attempt >= maxRetries) {
          console.error(`Geocoding failed after ${maxRetries} attempts. Returning empty results.`)
          // Return empty results instead of throwing
          const emptyResults: { [key: string]: GeocodeResult | null } = {}
          locations.forEach((location) => {
            emptyResults[location] = null
          })
          return emptyResults
        }

        // Wait before retrying (exponential backoff)
        await new Promise((resolve) => setTimeout(resolve, 2000 * attempt))
      }
    }

    // This should never be reached, but TypeScript requires it
    return {}
  }

  static async getCityCoordinates(cityName: string): Promise<GeocodeResult | null> {
    try {
      const cityQuery = `${cityName}, India`
      console.log(`Getting coordinates for city: ${cityQuery}`)

      const results = await this.geocodeLocations([cityQuery])
      const result = results[cityQuery]

      if (result) {
        console.log(`City coordinates found: ${cityQuery} -> ${result.latitude}, ${result.longitude}`)
      } else {
        console.log(`No coordinates found for city: ${cityQuery}`)
      }

      return result
    } catch (error) {
      console.error("Error getting city coordinates:", error)
      return null
    }
  }
}
