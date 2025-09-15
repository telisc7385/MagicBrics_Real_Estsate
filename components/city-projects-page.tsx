"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, Building2, Filter, Search, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ProjectsAPI } from "@/lib/api"
import type { RealEstateProject } from "@/app/api/projects/[cityName]/route"
import ProjectCard from "@/components/project-card"
import ProjectMap from "@/components/project-map"
import { ProjectCardSkeleton } from "@/components/loading-skeleton"
import { ErrorBoundary } from "@/components/error-boundary"
import { toastError, toastSuccess, toastWarning } from "@/components/toast-notifications"

interface CityProjectsPageProps {
  cityName: string
}

export default function CityProjectsPage({ cityName }: CityProjectsPageProps) {
  const [projects, setProjects] = useState<RealEstateProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedProject, setSelectedProject] = useState<RealEstateProject | null>(null)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [totalExpected, setTotalExpected] = useState(20) // Estimated total
  const [geocodingProgress, setGeocodingProgress] = useState(0)
  const [isGeocoding, setIsGeocoding] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  const filteredProjects = projects.filter(
    (project) =>
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.builderName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const geocodeProjects = async (projectsToGeocode: RealEstateProject[]) => {
    if (projectsToGeocode.length === 0) return

    setIsGeocoding(true)
    setGeocodingProgress(0)

    try {
      const locations = projectsToGeocode.map((project) => project.location)
      const uniqueLocations = [...new Set(locations)]

      // Process in batches to avoid overwhelming the API
      const batchSize = 5
      const geocodeResults: { [key: string]: any } = {}
      let successCount = 0

      for (let i = 0; i < uniqueLocations.length; i += batchSize) {
        const batch = uniqueLocations.slice(i, i + batchSize)
        const batchResults = await ProjectsAPI.geocodeLocations(batch)

        Object.assign(geocodeResults, batchResults)

        // Count successful geocodes
        Object.values(batchResults).forEach((result) => {
          if (result) successCount++
        })

        setGeocodingProgress(((i + batch.length) / uniqueLocations.length) * 100)

        // Small delay between batches
        await new Promise((resolve) => setTimeout(resolve, 200))
      }

      // Update projects with coordinates
      setProjects((prevProjects) =>
        prevProjects.map((project) => {
          const geocodeResult = geocodeResults[project.location]
          if (geocodeResult) {
            return {
              ...project,
              coordinates: {
                latitude: geocodeResult.latitude,
                longitude: geocodeResult.longitude,
              },
            }
          }
          return project
        }),
      )

      // Show success/warning toast based on results
      if (successCount === uniqueLocations.length) {
        toastSuccess("All locations mapped", `Successfully located ${successCount} project locations`)
      } else if (successCount > 0) {
        toastWarning(
          "Partial location mapping",
          `Located ${successCount} out of ${uniqueLocations.length} project locations`,
        )
      } else {
        toastError("Location mapping failed", "Unable to get coordinates for project locations")
      }
    } catch (error) {
      console.error("Geocoding error:", error)
      toastError("Geocoding failed", "Unable to get location coordinates. Please try again later.")
    } finally {
      setIsGeocoding(false)
      setGeocodingProgress(100)
    }
  }

  const loadProjects = () => {
    setLoading(true)
    setError(null)
    setProjects([])
    setLoadingProgress(0)
    setRetryCount((prev) => prev + 1)

    ProjectsAPI.fetchProjectsStream(
      cityName,
      (newProjects) => {
        setProjects((prev) => {
          const updated = [...prev, ...newProjects]
          setLoadingProgress((updated.length / totalExpected) * 100)
          return updated
        })
      },
      () => {
        setLoading(false)
        setLoadingProgress(100)
        toastSuccess("Projects loaded", `Found ${projects.length} real estate projects`)
      },
      (error) => {
        setError(error.message)
        setLoading(false)
        toastError("Failed to load projects", error.message)
      },
    )
  }

  useEffect(() => {
    loadProjects()
  }, [cityName])

  useEffect(() => {
    if (!loading && projects.length > 0) {
      const projectsWithoutCoordinates = projects.filter((project) => !project.coordinates)
      if (projectsWithoutCoordinates.length > 0) {
        geocodeProjects(projectsWithoutCoordinates)
      }
    }
  }, [loading, projects.length])

  const formatCityName = (city: string) => {
    return city.charAt(0).toUpperCase() + city.slice(1).toLowerCase()
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link href="/">
                  <Button variant="ghost" size="sm">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                </Link>
                <div className="flex items-center gap-2">
                  <Building2 className="h-6 w-6 text-accent" />
                  <h1 className="text-xl font-bold text-foreground">PropertyFinder</h1>
                </div>
              </div>

            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          {/* Page Title and Stats */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Real Estate Projects in {formatCityName(cityName)}
            </h2>
            <p className="text-muted-foreground mb-4">
              {loading ? `Loading projects... (${projects.length} loaded)` : `Found ${projects.length} active projects`}
            </p>

            {loading && (
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-muted-foreground">Loading projects...</span>
                  <span className="text-sm font-medium text-accent">{Math.round(loadingProgress)}%</span>
                  {retryCount > 1 && <span className="text-xs text-muted-foreground">(Attempt {retryCount})</span>}
                </div>
                <Progress value={loadingProgress} className="h-2" />
              </div>
            )}

            {isGeocoding && (
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-muted-foreground">Getting location coordinates...</span>
                  <span className="text-sm font-medium text-accent">{Math.round(geocodingProgress)}%</span>
                </div>
                <Progress value={geocodingProgress} className="h-2" />
              </div>
            )}
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search projects, locations, or builders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
              {searchTerm && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSearchTerm("")}
                    className="h-auto p-1 text-muted-foreground hover:text-foreground"
                  >
                    ×
                  </Button>
                </div>
              )}
            </div>
            <Button variant="outline" className="flex items-center gap-2 bg-transparent">
              <Filter className="h-4 w-4" />
              Filters
            </Button>
          </div>

          {error && (
            <Card className="mb-8 border-destructive">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-destructive font-medium mb-1">Error loading projects</p>
                    <p className="text-sm text-muted-foreground mb-4">{error}</p>
                    <div className="flex gap-2">
                      <Button onClick={loadProjects} variant="outline" size="sm">
                        Try Again
                      </Button>
                      <Button onClick={() => window.location.reload()} variant="outline" size="sm">
                        Refresh Page
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Projects List */}
            <div className="space-y-4">
              {filteredProjects.length === 0 && !loading && !error && (
                <Card>
                  <CardContent className="pt-6 text-center py-12">
                    <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-lg font-medium text-foreground mb-2">
                      {searchTerm ? "No matching projects found" : "No projects available"}
                    </p>
                    <p className="text-muted-foreground mb-4">
                      {searchTerm
                        ? "Try adjusting your search terms or clearing the search to see all projects."
                        : "There are currently no real estate projects available for this city."}
                    </p>
                    {searchTerm && (
                      <Button onClick={() => setSearchTerm("")} variant="outline">
                        Clear Search
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}

              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onSelect={setSelectedProject}
                  isSelected={selectedProject?.id === project.id}
                />
              ))}

              {loading &&
                Array.from({ length: Math.min(3, Math.max(1, totalExpected - projects.length)) }).map((_, i) => (
                  <ProjectCardSkeleton key={`skeleton-${i}`} />
                ))}
            </div>

            {/* Map */}
            <div className="lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
              <ProjectMap
                projects={filteredProjects}
                selectedProject={selectedProject}
                onProjectSelect={setSelectedProject}
                cityName={cityName}
                isGeocoding={isGeocoding}
              />
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
