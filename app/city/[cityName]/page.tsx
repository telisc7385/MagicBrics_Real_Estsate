import { Suspense } from "react"
import CityProjectsPage from "@/components/city-projects-page"
import { Skeleton } from "@/components/ui/skeleton"

interface CityPageProps {
  params: {
    cityName: string
  }
}

export default function CityPage({ params }: CityPageProps) {
  const cityName = decodeURIComponent(params.cityName)

  return (
    <Suspense fallback={<CityPageSkeleton />}>
      <CityProjectsPage cityName={cityName} />
    </Suspense>
  )
}

function CityPageSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-4 w-96 mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="border border-border rounded-lg p-4">
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-4 w-36" />
              </div>
            ))}
          </div>
          <div>
            <Skeleton className="h-96 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: CityPageProps) {
  const cityName = decodeURIComponent(params.cityName)

  return {
    title: `Real Estate Projects in ${cityName} | PropertyFinder`,
    description: `Discover the best real estate projects in ${cityName} with interactive maps and detailed information.`,
  }
}
