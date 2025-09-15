"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Loader2, ZoomIn, ZoomOut, Maximize2, Navigation } from "lucide-react"
import type { RealEstateProject } from "@/app/api/projects/[cityName]/route"
import { ProjectsAPI } from "@/lib/api"

interface ProjectMapProps {
  projects: RealEstateProject[]
  selectedProject: RealEstateProject | null
  onProjectSelect: (project: RealEstateProject) => void
  cityName: string
  isGeocoding?: boolean
}

interface MapState {
  center: { lat: number; lng: number }
  zoom: number
  bounds: {
    north: number
    south: number
    east: number
    west: number
  }
}

export default function ProjectMap({
  projects,
  selectedProject,
  onProjectSelect,
  cityName,
  isGeocoding = false,
}: ProjectMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [mapError, setMapError] = useState<string | null>(null)
  const [mapState, setMapState] = useState<MapState>({
    center: { lat: 17.385, lng: 78.4867 }, // Default to Hyderabad
    zoom: 11,
    bounds: {
      north: 17.5,
      south: 17.3,
      east: 78.6,
      west: 78.3,
    },
  })
  const [hoveredProject, setHoveredProject] = useState<RealEstateProject | null>(null)

  // Get city coordinates and set map center
  useEffect(() => {
    const setCityCenter = async () => {
      try {
        const cityCoords = await ProjectsAPI.getCityCoordinates(cityName)
        if (cityCoords) {
          setMapState((prev) => ({
            ...prev,
            center: { lat: cityCoords.latitude, lng: cityCoords.longitude },
            bounds: {
              north: cityCoords.latitude + 0.1,
              south: cityCoords.latitude - 0.1,
              east: cityCoords.longitude + 0.1,
              west: cityCoords.longitude - 0.1,
            },
          }))
        }
      } catch (error) {
        console.error("Error setting city center:", error)
      }
    }

    setCityCenter()
  }, [cityName])

  // Calculate map bounds based on project locations
  useEffect(() => {
    const projectsWithCoords = projects.filter((p) => p.coordinates)
    if (projectsWithCoords.length > 0) {
      const lats = projectsWithCoords.map((p) => p.coordinates!.latitude)
      const lngs = projectsWithCoords.map((p) => p.coordinates!.longitude)

      const bounds = {
        north: Math.max(...lats) + 0.01,
        south: Math.min(...lats) - 0.01,
        east: Math.max(...lngs) + 0.01,
        west: Math.min(...lngs) - 0.01,
      }

      const center = {
        lat: (bounds.north + bounds.south) / 2,
        lng: (bounds.east + bounds.west) / 2,
      }

      setMapState((prev) => ({ ...prev, center, bounds }))
    }
  }, [projects])

  useEffect(() => {
    // Simulate map loading
    const timer = setTimeout(() => {
      setMapLoaded(true)
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  const handleProjectClick = (project: RealEstateProject) => {
    onProjectSelect(project)
    if (project.coordinates) {
      setMapState((prev) => ({
        ...prev,
        center: { lat: project.coordinates!.latitude, lng: project.coordinates!.longitude },
        zoom: Math.max(prev.zoom, 14),
      }))
    }
  }

  const handleZoomIn = () => {
    setMapState((prev) => ({ ...prev, zoom: Math.min(prev.zoom + 1, 18) }))
  }

  const handleZoomOut = () => {
    setMapState((prev) => ({ ...prev, zoom: Math.max(prev.zoom - 1, 8) }))
  }

  const handleFitBounds = () => {
    setMapState((prev) => ({ ...prev, zoom: 11 }))
  }

  const getMarkerPosition = (project: RealEstateProject, index: number) => {
    if (project.coordinates) {
      // Convert lat/lng to pixel position within the map bounds
      const { bounds } = mapState
      const latRange = bounds.north - bounds.south
      const lngRange = bounds.east - bounds.west

      const x = ((project.coordinates.longitude - bounds.west) / lngRange) * 100
      const y = ((bounds.north - project.coordinates.latitude) / latRange) * 100

      return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) }
    }

    // Fallback to distributed positioning
    const cols = Math.ceil(Math.sqrt(projects.length))
    const row = Math.floor(index / cols)
    const col = index % cols
    return {
      x: 15 + (col * 70) / cols,
      y: 15 + (row * 70) / Math.ceil(projects.length / cols),
    }
  }

  if (!mapLoaded) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-accent" />
            Project Locations
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-accent mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Loading interactive map...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const projectsWithCoords = projects.filter((p) => p.coordinates)
  const projectsWithoutCoords = projects.filter((p) => !p.coordinates)

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-accent" />
            Interactive Map - {cityName}
          </div>
          <div className="flex items-center gap-2">
            {isGeocoding && <Loader2 className="h-4 w-4 animate-spin text-accent" />}
            <Badge variant="outline" className="text-xs">
              {projectsWithCoords.length}/{projects.length} located
            </Badge>
          </div>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {projectsWithCoords.length > 0
            ? `${projectsWithCoords.length} projects with precise coordinates`
            : "Getting location data..."}
        </p>
      </CardHeader>
      <CardContent className="p-0">
        {/* Interactive Map Container */}
        <div className="relative h-96 bg-gradient-to-br from-blue-50 to-green-50 rounded-b-lg overflow-hidden border-t border-border">
          {/* Map Background */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url('/satellite-map-view-of---cityname--india.jpg')`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />

          {/* Grid Lines for Reference */}
          <div className="absolute inset-0">
            <svg className="w-full h-full opacity-10">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>

          {/* Project Markers */}
          <div className="absolute inset-0 p-4">
            {projects.map((project, index) => {
              const position = getMarkerPosition(project, index)
              const isSelected = selectedProject?.id === project.id
              const isHovered = hoveredProject?.id === project.id
              const hasCoords = !!project.coordinates

              return (
                <div
                  key={project.id}
                  className={`absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                    isSelected ? "z-30" : isHovered ? "z-20" : "z-10"
                  }`}
                  style={{
                    left: `${position.x}%`,
                    top: `${position.y}%`,
                  }}
                  onClick={() => handleProjectClick(project)}
                  onMouseEnter={() => setHoveredProject(project)}
                  onMouseLeave={() => setHoveredProject(null)}
                >
                  <div
                    className={`relative flex items-center justify-center text-white text-xs font-bold shadow-lg transition-all duration-200 hover:scale-110 ${
                      isSelected
                        ? "bg-accent ring-4 ring-accent/30 scale-125 w-10 h-10 rounded-full"
                        : isHovered
                          ? "bg-accent/80 scale-110 w-9 h-9 rounded-full"
                          : hasCoords
                            ? "bg-primary hover:bg-accent w-8 h-8 rounded-full"
                            : "bg-secondary hover:bg-accent w-7 h-7 rounded-full border-2 border-dashed border-muted-foreground"
                    }`}
                  >
                    {hasCoords ? <Navigation className="h-3 w-3" /> : <span className="text-[10px]">{index + 1}</span>}
                  </div>

                  {/* Project Info Popup */}
                  {(isSelected || isHovered) && (
                    <div className="absolute top-12 left-1/2 transform -translate-x-1/2 w-72 z-40">
                      <Card className="shadow-xl border-accent bg-background/95 backdrop-blur-sm">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-semibold text-sm text-foreground">{project.name}</h4>
                            {hasCoords && <Navigation className="h-3 w-3 text-accent flex-shrink-0" />}
                          </div>
                          <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {project.location}
                          </p>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-accent">{project.priceRange}</span>
                            {project.status && (
                              <Badge variant="outline" className="text-xs">
                                {project.status}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">{project.builderName}</p>
                          {project.coordinates && (
                            <p className="text-xs text-muted-foreground">
                              Coordinates: {project.coordinates.latitude.toFixed(4)},{" "}
                              {project.coordinates.longitude.toFixed(4)}
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Map Controls */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <div className="bg-background/90 backdrop-blur-sm rounded-lg shadow-lg">
              <Button variant="ghost" size="sm" onClick={handleZoomIn} className="rounded-b-none">
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleZoomOut} className="rounded-t-none rounded-b-none">
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleFitBounds} className="rounded-t-none">
                <Maximize2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Map Info */}
          <div className="absolute bottom-4 left-4 bg-background/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
            <div className="text-xs space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-primary rounded-full"></div>
                <span className="text-muted-foreground">Located projects ({projectsWithCoords.length})</span>
              </div>
              {projectsWithoutCoords.length > 0 && (
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-secondary rounded-full border border-dashed border-muted-foreground"></div>
                  <span className="text-muted-foreground">Approximate location ({projectsWithoutCoords.length})</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-accent rounded-full"></div>
                <span className="text-muted-foreground">Selected project</span>
              </div>
            </div>
          </div>

          {/* Zoom Level Indicator */}
          <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-sm rounded-lg px-3 py-1 shadow-lg">
            <span className="text-xs text-muted-foreground">Zoom: {mapState.zoom}</span>
          </div>
        </div>

        {/* Project Quick Access List */}
        <div className="p-4 max-h-40 overflow-y-auto border-t border-border">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium">Quick Access</h4>
            {isGeocoding && (
              <div className="flex items-center gap-2">
                <Loader2 className="h-3 w-3 animate-spin text-accent" />
                <span className="text-xs text-muted-foreground">Getting coordinates...</span>
              </div>
            )}
          </div>
          <div className="space-y-1">
            {projects.slice(0, 6).map((project) => (
              <button
                key={project.id}
                onClick={() => handleProjectClick(project)}
                className={`w-full text-left p-2 rounded text-xs hover:bg-muted/50 transition-colors ${
                  selectedProject?.id === project.id ? "bg-accent/10 border-l-2 border-accent" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-medium flex items-center gap-1">
                      {project.name}
                      {project.coordinates && <Navigation className="h-3 w-3 text-accent" />}
                    </div>
                    <div className="text-muted-foreground">{project.location}</div>
                  </div>
                  <div className="text-accent font-medium">{project.priceRange}</div>
                </div>
              </button>
            ))}
            {projects.length > 6 && (
              <div className="text-center py-2">
                <span className="text-xs text-muted-foreground">+{projects.length - 6} more projects</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
