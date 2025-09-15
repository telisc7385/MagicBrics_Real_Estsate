import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Building2, TrendingUp } from "lucide-react"

export default function HomePage() {
  const popularCities = [
    { name: "Hyderabad", projects: 245, slug: "hyderabad" },
    { name: "Bangalore", projects: 189, slug: "bangalore" },
    { name: "Mumbai", projects: 156, slug: "mumbai" },
    { name: "Delhi", projects: 134, slug: "delhi" },
    { name: "Chennai", projects: 98, slug: "chennai" },
    { name: "Pune", projects: 87, slug: "pune" },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-8 w-8 text-accent" />
              <h1 className="text-2xl font-bold text-foreground">PropertyFinder</h1>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Login
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Contact
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-bold text-foreground mb-6 text-balance">Find Your Dream Property</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            Discover the best real estate projects across India with interactive maps, detailed information, and
            real-time updates.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-primary hover:bg-primary/90">
              <MapPin className="mr-2 h-5 w-5" />
              Explore Projects
            </Button>
            <Button variant="outline" size="lg" className="hover:bg-primary" >
              <TrendingUp className="mr-2 h-5 w-5" />
              Market Trends
            </Button>
          </div>
        </div>
      </section>

      {/* Popular Cities */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12 text-foreground">Popular Cities</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularCities.map((city) => (
              <Link key={city.slug} href={`/city/${city.slug}`}>
                <Card className="hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer border-border bg-card">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="text-card-foreground">{city.name}</span>
                      <MapPin className="h-5 w-5 text-accent" />
                    </CardTitle>
                    <CardDescription>{city.projects} active projects</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full bg-transparent cursor-pointer hover:bg-primary/90">
                      View Projects
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-8 px-4">
        <div className="container mx-auto text-center">
          <p className="text-muted-foreground">
            © 2024 PropertyFinder. Devloped by Suchit Teli.
          </p>
        </div>
      </footer>
    </div>
  )
}
