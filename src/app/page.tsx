'use client'

import { useState } from 'react'
import { Search, MapPin, Star, Clock, Phone, Mail, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const categories = [
  { id: 'businesses', name: 'Businesses', icon: '🏢', count: 1250, color: 'bg-blue-100 text-blue-800' },
  { id: 'schools', name: 'Schools', icon: '🎓', count: 340, color: 'bg-green-100 text-green-800' },
  { id: 'embassies', name: 'Embassies', icon: '🏛️', count: 85, color: 'bg-purple-100 text-purple-800' },
  { id: 'government', name: 'Government', icon: '🏛️', count: 156, color: 'bg-red-100 text-red-800' },
  { id: 'ngos', name: 'NGOs', icon: '🤝', count: 420, color: 'bg-yellow-100 text-yellow-800' },
  { id: 'individuals', name: 'Professionals', icon: '👤', count: 890, color: 'bg-indigo-100 text-indigo-800' },
]

const featuredListings = [
  {
    id: 1,
    name: 'Central Bank of Nigeria',
    category: 'Government',
    description: 'Apex financial institution responsible for monetary policy',
    address: 'Central Business District, Abuja',
    phone: '+234 9 462 3000',
    rating: 4.5,
    verified: true,
    featured: true,
    image: '/api/placeholder/300/200'
  },
  {
    id: 2,
    name: 'University of Abuja',
    category: 'Education',
    description: 'Premier federal university in the nation\'s capital',
    address: 'Airport Road, Abuja',
    phone: '+234 9 291 2000',
    rating: 4.3,
    verified: true,
    featured: true,
    image: '/api/placeholder/300/200'
  },
  {
    id: 3,
    name: 'United States Embassy',
    category: 'Embassy',
    description: 'Diplomatic mission of the United States in Nigeria',
    address: 'Mambilla Close, Abuja',
    phone: '+234 9 461 4000',
    rating: 4.7,
    verified: true,
    featured: true,
    image: '/api/placeholder/300/200'
  },
  {
    id: 4,
    name: 'Jabi Lake Mall',
    category: 'Business',
    description: 'Premier shopping and entertainment destination',
    address: 'Jabi Lake, Abuja',
    phone: '+234 9 291 8000',
    rating: 4.4,
    verified: true,
    featured: true,
    image: '/api/placeholder/300/200'
  }
]

const recentSearches = [
  'hospitals in abuja',
  'international schools',
  'visa application centers',
  'government offices',
  'restaurants in wuse'
]

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement search functionality
    console.log('Searching for:', searchQuery, 'in category:', selectedCategory)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Hero Section */}
      <section className="relative py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            FINDABUJA
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Your comprehensive AI-powered directory for businesses, schools, embassies, government institutions, and professionals in Abuja, Nigeria
          </p>
          
          {/* Search Bar */}
          <div className="max-w-4xl mx-auto mb-8">
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="text"
                  placeholder="Search for businesses, schools, embassies, government offices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-4 py-3 text-lg border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.icon} {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="submit" size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3">
                Search
              </Button>
            </form>
          </div>

          {/* Recent Searches */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            <span className="text-gray-500">Popular searches:</span>
            {recentSearches.map((search, index) => (
              <Badge key={index} variant="secondary" className="cursor-pointer hover:bg-gray-200">
                {search}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Browse Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((category) => (
              <Card key={category.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className="text-4xl mb-3">{category.icon}</div>
                  <h3 className="font-semibold mb-1">{category.name}</h3>
                  <p className="text-sm text-gray-500">{category.count} listings</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Featured Listings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredListings.map((listing) => (
              <Card key={listing.id} className="hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-gray-200 rounded-t-lg relative">
                  <img 
                    src={listing.image} 
                    alt={listing.name}
                    className="w-full h-full object-cover rounded-t-lg"
                  />
                  {listing.featured && (
                    <Badge className="absolute top-2 right-2 bg-yellow-500 text-white">
                      Featured
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-lg">{listing.name}</h3>
                    {listing.verified && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        ✓ Verified
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{listing.description}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <MapPin className="h-4 w-4" />
                    <span>{listing.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                    <Phone className="h-4 w-4" />
                    <span>{listing.phone}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{listing.rating}</span>
                    </div>
                    <Badge variant="outline">{listing.category}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">FINDABUJA by Numbers</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">3,141</div>
              <div className="text-blue-100">Total Listings</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">6</div>
              <div className="text-blue-100">Categories</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">98%</div>
              <div className="text-blue-100">Verified</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-blue-100">AI Updates</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose FINDABUJA?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardContent className="p-6">
                <div className="text-4xl mb-4">🤖</div>
                <h3 className="font-semibold mb-2">AI-Powered</h3>
                <p className="text-gray-600">Continuous AI scanning and updates ensure accurate, up-to-date information</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="p-6">
                <div className="text-4xl mb-4">🗺️</div>
                <h3 className="font-semibold mb-2">Map Integration</h3>
                <p className="text-gray-600">Get directions and explore locations with interactive maps</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="p-6">
                <div className="text-4xl mb-4">🌍</div>
                <h3 className="font-semibold mb-2">Multi-Language</h3>
                <p className="text-gray-600">Available in English, Hausa, Igbo, Yoruba, and French</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">List Your Business or Organization</h2>
          <p className="text-xl mb-8 text-gray-300">
            Join thousands of businesses and organizations already listed on FINDABUJA. 
            Reach more customers and grow your presence in Abuja.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
              Add Your Listing
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-gray-900">
              Learn More
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}