"use client"

import { MapPin, Building2, IndianRupee, Calendar, Star, Navigation } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { RealEstateProject } from "@/app/api/projects/[cityName]/route"

interface ProjectCardProps {
  project: RealEstateProject
  onSelect: (project: RealEstateProject) => void
  isSelected: boolean
}

export default function ProjectCard({ project, onSelect, isSelected }: ProjectCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Ready to Move":
        return "bg-green-100 text-green-800 border-green-200"
      case "Under Construction":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "Launching Soon":
        return "bg-orange-100 text-orange-800 border-orange-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <Card
      className={`cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] ${isSelected ? "ring-2 ring-accent border-accent" : "border-border"
        }`}
      onClick={() => onSelect(project)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold text-card-foreground mb-1 flex items-center gap-2">
              {project.name}
              {project.coordinates && (
                <Navigation className="h-4 w-4 text-accent" />
              )}
            </CardTitle>
            <CardDescription className="flex items-center gap-1 text-sm">
              <MapPin className="h-3 w-3" />
              {project.location}
              {project.coordinates && (
                <span className="text-xs text-muted-foreground ml-2">
                  ({project.coordinates.latitude.toFixed(4)}, {project.coordinates.longitude.toFixed(4)})
                </span>
              )}
            </CardDescription>
          </div>
          {project.status && (
            <Badge variant="outline" className={getStatusColor(project.status)}>
              {project.status}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Builder and Price */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-card-foreground">{project.builderName}</span>
          </div>
          <div className="flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-accent">{project.priceRange}</span>
          </div>
        </div>

        {/* Project Type */}
        {project.projectType && (
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">{project.projectType}</span>
          </div>
        )}

        {/* Description */}
        {project.description && <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>}

        {/* Amenities */}
        {project.amenities && project.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {project.amenities.slice(0, 3).map((amenity, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {amenity}
              </Badge>
            ))}
            {project.amenities.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{project.amenities.length - 3} more
              </Badge>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button size="sm" className="flex-1">
            View Details
          </Button>
          <Button size="sm" variant="outline" className="flex items-center gap-1 bg-transparent">
            <Star className="h-3 w-3" />
            Save
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
