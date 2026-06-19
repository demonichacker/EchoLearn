'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  getCourses, 
  getMaterials, 
  getFaculties, 
  getDepartments, 
  getLecturers,
  Faculty,
  Department,
  Course,
  Material,
  Lecturer,
  downloadMaterialFile
} from '@/lib/storage'
import { useTheme } from '@/components/theme-provider'
import PDFPreviewer from '@/components/pdf-previewer'
import { 
  Search, 
  Download, 
  Eye,
  Sun, 
  Moon, 
  FileText,
  Zap,
  BookMarked
} from 'lucide-react'

export default function Home() {
  const { theme, toggleTheme } = useTheme()
  const [courses, setCourses] = useState<Course[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  
  const [previewMaterial, setPreviewMaterial] = useState<Material | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [lecturers, setLecturers] = useState<Lecturer[]>([])

  useEffect(() => {
    setCourses(getCourses())
    setMaterials(getMaterials())
    setLecturers(getLecturers())
  }, [])

  const filteredMaterials = materials.filter(m =>
    m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleDownload = (material: Material) => {
    downloadMaterialFile(material)
  }

  return (
    <div className="min-h-screen" style={{background: 'linear-gradient(135deg, var(--background) 0%, oklch(0.92 0.04 60) 100%)'}}>
      {/* Retro Header */}
      <header className="sticky top-0 z-40 border-b-4 border-primary" style={{background: 'var(--primary)'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-4xl font-black" style={{color: 'var(--primary-foreground)'}}>
                ◆
              </div>
              <div>
                <h1 className="text-3xl font-black tracking-wider" style={{color: 'var(--primary-foreground)'}}>
                  ECHOLEARN
                </h1>
                <p className="text-xs font-bold tracking-widest opacity-80" style={{color: 'var(--primary-foreground)'}}>
                  LEARNING HUB
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Link 
                href="/admin"
                className="px-5 py-2 font-bold text-sm border-2 border-current hover:shadow-lg transition-all transform hover:scale-105"
                style={{
                  background: 'var(--primary-foreground)',
                  color: 'var(--primary)',
                  borderColor: 'var(--primary-foreground)'
                }}
              >
                ADMIN
              </Link>
              <button 
                onClick={toggleTheme}
                className="p-2 font-bold border-2 border-current hover:shadow-lg transition-all"
                style={{
                  background: 'var(--primary-foreground)',
                  color: 'var(--primary)',
                  borderColor: 'var(--primary-foreground)'
                }}
              >
                {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {/* Hero Section */}
        <div className="mb-16 text-center">
          <div className="inline-block border-4 border-primary px-8 py-6 mb-8 transform -rotate-1 hover:rotate-0 transition-transform">
            <h2 className="text-5xl font-black tracking-wider mb-2" style={{color: '#000000'}}>
              EXPLORE
            </h2>
            <p className="text-xl font-bold" style={{color: '#000000'}}>
              Your Complete Learning Library
            </p>
          </div>
          <div className="text-6xl font-black opacity-20 tracking-wider">★ ✦ ◆ ★ ✦ ◆</div>
        </div>

        {/* Search Bar - Retro Style */}
        <div className="mb-12">
          <div className="relative transform -rotate-1 hover:rotate-0 transition-transform">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="h-6 w-6" style={{color: 'var(--primary)'}} strokeWidth={3} />
            </div>
            <input
              type="text"
              placeholder="SEARCH MATERIALS..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-14 pr-4 py-4 border-4 border-primary font-bold text-lg tracking-wider focus:outline-none focus:shadow-lg transition-all"
              style={{
                background: 'var(--card)',
                color: '#000000',
                borderColor: 'var(--primary)'
              }}
            />
          </div>
        </div>

        {/* Materials Grid - Retro Card Style */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMaterials.length > 0 ? (
            filteredMaterials.map((material, idx) => {
              const course = courses.find(c => c.id === material.courseId)
              const lecturer = course ? lecturers.find(l => l.id === course.lecturerId) : null
              const isRotated = idx % 2 === 1

              return (
                <div
                  key={material.id}
                  className={`border-4 border-primary p-6 hover:shadow-2xl transition-all transform hover:scale-105 cursor-pointer ${isRotated ? 'rotate-1' : '-rotate-1'} hover:rotate-0`}
                  style={{
                    background: idx % 3 === 0 ? 'oklch(0.88 0.06 50)' : idx % 3 === 1 ? 'oklch(0.92 0.04 70)' : 'oklch(0.9 0.05 60)',
                  }}
                >
                  {/* Badge */}
                  <div className="inline-block px-3 py-1 border-2 border-primary font-bold text-xs tracking-widest mb-3 transform -rotate-3" style={{color: 'var(--primary)', background: 'var(--primary-foreground)'}}>
                    {course?.code || 'MATERIAL'}
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-black tracking-wider mb-2" style={{color: '#000000'}}>
                    {material.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm font-bold mb-3 opacity-100 line-clamp-2" style={{color: '#000000'}}>
                    {material.description || 'Learning material'}
                  </p>

                  {/* Instructor */}
                  {lecturer && (
                    <div className="text-xs font-bold mb-4 pb-3 border-b-2 border-primary border-dashed" style={{color: '#000000'}}>
                      By <span style={{color: '#000000'}}>{lecturer.name}</span>
                    </div>
                  )}

                  {/* Footer with buttons */}
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold" style={{color: '#000000'}}>
                      📥 {material.downloadCount}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setPreviewMaterial(material)
                          setIsPreviewOpen(true)
                        }}
                        className="p-2 font-bold border-2 border-primary hover:shadow-lg transition-all transform hover:scale-110"
                        style={{background: 'var(--primary-foreground)', color: 'var(--primary)', borderColor: 'var(--primary)'}}
                        title="Preview"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDownload(material)}
                        className="p-2 font-bold border-2 border-primary hover:shadow-lg transition-all transform hover:scale-110"
                        style={{background: 'var(--primary)', color: 'var(--primary-foreground)', borderColor: 'var(--primary)'}}
                        title="Download"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="col-span-full text-center py-16">
              <BookMarked className="h-16 w-16 mx-auto mb-4 opacity-30" />
              <p className="text-xl font-bold" style={{color: '#000000'}}>NO MATERIALS FOUND</p>
              <p className="text-sm opacity-60" style={{color: '#000000'}}>Try a different search query</p>
            </div>
          )}
        </div>
      </main>

      {/* Retro Footer */}
      <footer className="border-t-4 border-primary mt-20" style={{background: 'var(--primary)'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 text-center">
          <h3 className="text-2xl font-black tracking-wider mb-2" style={{color: 'var(--primary-foreground)'}}>
            ECHOLEARN
          </h3>
          <p className="text-sm font-bold tracking-widest opacity-80" style={{color: 'var(--primary-foreground)'}}>
            © 2026 • ECHOLEARN PLATFORM • ALL RIGHTS RESERVED
          </p>
          <div className="mt-4 text-2xl tracking-widest" style={{color: 'var(--primary-foreground)'}}>
            ◆ ✦ ★ ◆ ✦ ★ ◆
          </div>
        </div>
      </footer>

      {/* PDF Previewer */}
      {previewMaterial && (
        <PDFPreviewer
          isOpen={isPreviewOpen}
          material={previewMaterial}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}
    </div>
  )
}
