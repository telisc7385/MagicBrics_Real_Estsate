import { type NextRequest, NextResponse } from "next/server"

export interface RealEstateProject {
  id: string
  name: string
  location: string
  priceRange: string
  builderName: string
  coordinates?: {
    latitude: number
    longitude: number
  }
  description?: string
  amenities?: string[]
  projectType?: string
  status?: string
  image?: string
}

// Mock data generator for demonstration
function generateMockProjects(cityName: string): RealEstateProject[] {
  const builders = [
    "Prestige Group",
    "Brigade Group",
    "Sobha Limited",
    "Godrej Properties",
    "Lodha Group",
    "DLF Limited",
    "Mahindra Lifespace",
    "Puravankara",
    "Embassy Group",
    "Salarpuria Sattva",
  ]

  const projectTypes = ["Apartment", "Villa", "Townhouse", "Penthouse"]
  const statuses = ["Under Construction", "Ready to Move", "Launching Soon"]

  const mockProjects: RealEstateProject[] = []

  // Generate 15-25 projects for the city
  const projectCount = Math.floor(Math.random() * 11) + 15

  for (let i = 1; i <= projectCount; i++) {
    const builder = builders[Math.floor(Math.random() * builders.length)]
    const projectType = projectTypes[Math.floor(Math.random() * projectTypes.length)]
    const status = statuses[Math.floor(Math.random() * statuses.length)]

    // Generate realistic price ranges based on city
    let priceRange = ""
    if (cityName.toLowerCase() === "mumbai") {
      priceRange = `₹${(Math.random() * 5 + 2).toFixed(1)} - ${(Math.random() * 8 + 6).toFixed(1)} Cr`
    } else if (cityName.toLowerCase() === "bangalore" || cityName.toLowerCase() === "hyderabad") {
      priceRange = `₹${(Math.random() * 3 + 1).toFixed(1)} - ${(Math.random() * 5 + 3).toFixed(1)} Cr`
    } else {
      priceRange = `₹${(Math.random() * 2 + 0.8).toFixed(1)} - ${(Math.random() * 4 + 2).toFixed(1)} Cr`
    }

    const areas = [
      "Electronic City",
      "Whitefield",
      "Koramangala",
      "Indiranagar",
      "Marathahalli",
      "Sarjapur Road",
      "Bannerghatta Road",
      "Hebbal",
      "Yeshwanthpur",
      "JP Nagar",
    ]

    mockProjects.push({
      id: `project-${i}`,
      name: `${builder.split(" ")[0]} ${projectType} ${i}`,
      location: `${areas[Math.floor(Math.random() * areas.length)]}, ${cityName}`,
      priceRange,
      builderName: builder,
      description: `Premium ${projectType.toLowerCase()} project with modern amenities and excellent connectivity.`,
      amenities: ["Swimming Pool", "Gym", "Clubhouse", "Children's Play Area", "24/7 Security"],
      projectType,
      status,
      image: `/placeholder.svg?height=200&width=300&query=${projectType} building in ${cityName}`,
    })
  }

  return mockProjects
}

// Simulate incremental data loading
async function* streamProjects(cityName: string) {
  const allProjects = generateMockProjects(cityName)

  // Stream projects in batches of 3-5
  const batchSize = Math.floor(Math.random() * 3) + 3
  for (let i = 0; i < allProjects.length; i += batchSize) {
    const batch = allProjects.slice(i, i + batchSize)

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 1000 + 500))

    yield batch
  }
}

export async function GET(request: NextRequest, { params }: { params: { cityName: string } }) {
  const { cityName } = params
  const url = new URL(request.url)
  const stream = url.searchParams.get("stream") === "true"

  try {
    if (stream) {
      // Return streaming response for incremental loading
      const encoder = new TextEncoder()

      const readableStream = new ReadableStream({
        async start(controller) {
          try {
            for await (const batch of streamProjects(cityName)) {
              const chunk = JSON.stringify({ projects: batch, done: false }) + "\n"
              controller.enqueue(encoder.encode(chunk))
            }

            // Send completion signal
            const finalChunk = JSON.stringify({ projects: [], done: true }) + "\n"
            controller.enqueue(encoder.encode(finalChunk))
            controller.close()
          } catch (error) {
            controller.error(error)
          }
        },
      })

      return new Response(readableStream, {
        headers: {
          "Content-Type": "text/plain",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      })
    } else {
      // Return all projects at once
      const projects = generateMockProjects(cityName)
      return NextResponse.json({ projects, total: projects.length })
    }
  } catch (error) {
    console.error("Error fetching projects:", error)
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 })
  }
}
