'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { 
  getCourses, 
  getMaterials, 
  getLecturers,
  getActivityLogs,
  Course,
  Material,
  Lecturer,
  ActivityLog,
  saveCourses,
  saveMaterials,
  saveLecturers,
  logActivity
} from '@/lib/storage'
import { useTheme } from '@/components/theme-provider'
import { 
  Sun, 
  Moon,
  LogOut,
  Lock,
  Plus,
  Trash2,
  Upload,
  Eye
} from 'lucide-react'

export default function AdminPanel() {
  const { theme, toggleTheme } = useTheme()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [courses, setCourses] = useState<Course[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [lecturers, setLecturers] = useState<Lecturer[]>([])
  const [logs, setLogs] = useState<ActivityLog[]>([])
  
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null)
  
  const [newMaterial, setNewMaterial] = useState({ title: '', courseId: '', description: '' })
  const [newCourse, setNewCourse] = useState({ code: '', name: '' })
  const [newLecturer, setNewLecturer] = useState({ name: '', email: '' })
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadedFile, setUploadedFile] = useState<{name: string, dataUrl: string} | null>(null)

  useEffect(() => {
    const savedAuth = sessionStorage.getItem('el_admin_auth')
    if (savedAuth === 'true') {
      setIsLoggedIn(true)
      refreshData()
    }
  }, [])

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault()
    if (email === 'admin@echolearn.edu' && password === 'admin123') {
      setIsLoggedIn(true)
      sessionStorage.setItem('el_admin_auth', 'true')
      logActivity('Admin Login', 'Admin console accessed')
      refreshData()
      showNotification('WELCOME, ADMIN!')
    }
  }

  const handleSignOut = () => {
    setIsLoggedIn(false)
    sessionStorage.removeItem('el_admin_auth')
  }

  const refreshData = () => {
    setCourses(getCourses())
    setMaterials(getMaterials())
    setLecturers(getLecturers())
    setLogs(getActivityLogs())
  }

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  const handleFileSelect = (file: File) => {
    if (file.type !== 'application/pdf') {
      showNotification('PDF ONLY!', 'error')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      setUploadedFile({ name: file.name, dataUrl: e.target?.result as string })
    }
    reader.readAsDataURL(file)
  }

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault()
    if (!uploadedFile || !newMaterial.title || !newMaterial.courseId) {
      showNotification('FILL ALL FIELDS!', 'error')
      return
    }

    const material: Material = {
      id: `mat-${Date.now()}`,
      title: newMaterial.title,
      fileName: uploadedFile.name,
      fileSize: '1.5 MB',
      uploadDate: new Date().toISOString().split('T')[0],
      downloadCount: 0,
      courseId: newMaterial.courseId,
      description: newMaterial.description,
      fileData: uploadedFile.dataUrl
    }

    saveMaterials([material, ...getMaterials()])
    logActivity('Material Uploaded', `Added "${newMaterial.title}"`)
    showNotification('✓ UPLOADED!')
    setNewMaterial({ title: '', courseId: '', description: '' })
    setUploadedFile(null)
    refreshData()
  }

  const handleDeleteMaterial = (id: string) => {
    saveMaterials(getMaterials().filter(m => m.id !== id))
    logActivity('Material Deleted', 'Material removed')
    showNotification('✗ DELETED!')
    refreshData()
  }

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCourse.code || !newCourse.name) {
      showNotification('CODE & NAME REQUIRED!', 'error')
      return
    }

    const course: Course = {
      id: `course-${Date.now()}`,
      code: newCourse.code,
      name: newCourse.name,
      description: '',
      departmentId: 'intro',
      level: 100,
      semester: 1,
      lecturerId: lecturers[0]?.id || 'instructor'
    }

    saveCourses([...getCourses(), course])
    logActivity('Course Added', `Added ${newCourse.code}`)
    showNotification('✓ COURSE ADDED!')
    setNewCourse({ code: '', name: '' })
    refreshData()
  }

  const handleDeleteCourse = (id: string) => {
    saveCourses(getCourses().filter(c => c.id !== id))
    saveMaterials(getMaterials().filter(m => m.courseId !== id))
    logActivity('Course Deleted', 'Course removed')
    showNotification('✗ DELETED!')
    refreshData()
  }

  const handleAddLecturer = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newLecturer.name) {
      showNotification('NAME REQUIRED!', 'error')
      return
    }

    const lecturer: Lecturer = {
      id: `lec-${Date.now()}`,
      name: newLecturer.name,
      email: newLecturer.email,
      departmentId: 'intro'
    }

    saveLecturers([...getLecturers(), lecturer])
    logActivity('Lecturer Added', `Added ${newLecturer.name}`)
    showNotification('✓ LECTURER ADDED!')
    setNewLecturer({ name: '', email: '' })
    refreshData()
  }

  const handleDeleteLecturer = (id: string) => {
    saveLecturers(getLecturers().filter(l => l.id !== id))
    logActivity('Lecturer Deleted', 'Lecturer removed')
    showNotification('✗ DELETED!')
    refreshData()
  }

  // Login Screen
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{background: 'linear-gradient(135deg, var(--background) 0%, oklch(0.92 0.04 60) 100%)'}}>
        <div className="w-full max-w-md border-4 border-primary p-12 transform -rotate-2 hover:rotate-0 transition-transform" style={{background: 'var(--card)'}}>
          <div className="text-center space-y-6 mb-8">
            <div className="text-6xl font-black" style={{color: 'var(--primary)'}}>
              🔐
            </div>
            <h1 className="text-2xl font-black tracking-wider" style={{color: '#000000'}}>
              ADMIN ZONE
            </h1>
            <p className="text-xs font-bold tracking-widest opacity-70" style={{color: '#000000'}}>
              RESTRICTED ACCESS
            </p>
          </div>

          <div className="bg-primary/10 border-2 border-primary p-4 text-xs font-bold mb-8 space-y-2 transform rotate-1" style={{color: '#000000'}}>
            <p>📧 admin@echolearn.edu</p>
            <p>🔑 admin123</p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-5">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="EMAIL"
              className="w-full px-4 py-3 border-3 border-primary font-bold text-sm tracking-wider focus:outline-none"
              style={{background: 'var(--background)', color: '#000000', borderColor: 'var(--primary)'}}
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="PASSWORD"
              className="w-full px-4 py-3 border-3 border-primary font-bold text-sm tracking-wider focus:outline-none"
              style={{background: 'var(--background)', color: '#000000', borderColor: 'var(--primary)'}}
            />
            <button
              type="submit"
              className="w-full py-3 font-black text-lg tracking-wider border-3 border-primary hover:shadow-lg transition-all transform hover:scale-105"
              style={{background: 'var(--primary)', color: 'var(--primary-foreground)', borderColor: 'var(--primary)'}}
            >
              LOGIN NOW
            </button>
          </form>

          <div className="text-center mt-6">
            <Link href="/" className="text-xs font-bold text-primary hover:underline">
              ← BACK TO LIBRARY
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Admin Dashboard
  return (
    <div className="min-h-screen" style={{background: 'linear-gradient(135deg, var(--background) 0%, oklch(0.92 0.04 60) 100%)'}}>
      {/* Retro Header */}
      <header className="border-b-4 border-primary" style={{background: 'var(--primary)'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-3xl font-black" style={{color: 'var(--primary-foreground)'}}>
                ⚙️
              </div>
              <h1 className="text-2xl font-black tracking-wider" style={{color: 'var(--primary-foreground)'}}>
                ADMIN CONTROL
              </h1>
            </div>
            
            <div className="flex items-center gap-3">
              <Link 
                href="/"
                className="px-4 py-2 font-bold text-sm border-2 border-current hover:shadow-lg transition-all"
                style={{background: 'var(--primary-foreground)', color: 'var(--primary)', borderColor: 'var(--primary-foreground)'}}
              >
                LIBRARY
              </Link>
              <button 
                onClick={toggleTheme}
                className="p-2 font-bold border-2 border-current hover:shadow-lg transition-all"
                style={{background: 'var(--primary-foreground)', color: 'var(--primary)', borderColor: 'var(--primary-foreground)'}}
              >
                {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              </button>
              <button 
                onClick={handleSignOut}
                className="px-4 py-2 font-bold text-sm border-2 border-current hover:shadow-lg transition-all"
                style={{background: 'var(--primary-foreground)', color: 'var(--primary)', borderColor: 'var(--primary-foreground)'}}
              >
                LOGOUT
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 px-6 py-4 border-3 border-primary font-black tracking-wider text-sm" style={{background: notification.type === 'success' ? 'var(--primary)' : 'oklch(0.6 0.18 40)', color: 'var(--primary-foreground)'}}>
          {notification.message}
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Materials Section */}
          <div className="border-4 border-primary p-8 transform -rotate-1 hover:rotate-0 transition-transform" style={{background: 'var(--card)'}}>
            <h2 className="text-2xl font-black tracking-wider mb-6" style={{color: '#000000'}}>
              📚 MATERIALS
            </h2>

            <form onSubmit={handleAddMaterial} className="space-y-4 mb-8 pb-8 border-b-3 border-primary border-dashed">
              <input
                type="text"
                value={newMaterial.title}
                onChange={(e) => setNewMaterial({...newMaterial, title: e.target.value})}
                placeholder="TITLE"
                className="w-full px-3 py-2 border-2 border-primary font-bold text-sm focus:outline-none"
                style={{background: 'var(--background)', color: '#000000'}}
              />
              <select
                value={newMaterial.courseId}
                onChange={(e) => setNewMaterial({...newMaterial, courseId: e.target.value})}
                className="w-full px-3 py-2 border-2 border-primary font-bold text-sm focus:outline-none"
                style={{background: 'var(--background)', color: '#000000'}}
              >
                <option value="">SELECT COURSE</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.code}</option>
                ))}
              </select>
              <input
                type="text"
                value={newMaterial.description}
                onChange={(e) => setNewMaterial({...newMaterial, description: e.target.value})}
                placeholder="DESCRIPTION"
                className="w-full px-3 py-2 border-2 border-primary font-bold text-sm focus:outline-none"
                style={{background: 'var(--background)', color: '#000000'}}
              />
              
              <label className="block w-full px-4 py-3 border-3 border-dashed border-primary cursor-pointer font-bold text-center transform rotate-1 hover:rotate-0 transition-transform" style={{background: 'oklch(0.88 0.06 50)', color: '#000000'}}>
                {uploadedFile ? '✓ PDF LOADED' : '+ UPLOAD PDF'}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".pdf"
                  onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                className="w-full py-3 font-black text-lg border-3 border-primary hover:shadow-lg transition-all transform hover:scale-105"
                style={{background: 'var(--primary)', color: 'var(--primary-foreground)'}}
              >
                ADD MATERIAL
              </button>
            </form>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {materials.map(m => (
                <div key={m.id} className="flex items-center justify-between bg-background p-3 border-2 border-primary">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate" style={{color: '#000000'}}>{m.title}</p>
                    <p className="text-xs opacity-60" style={{color: '#000000'}}>{m.fileName}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteMaterial(m.id)}
                    className="ml-2 p-2 hover:bg-red-100 transition-all"
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Courses Section */}
          <div className="border-4 border-primary p-8 transform rotate-1 hover:rotate-0 transition-transform" style={{background: 'var(--card)'}}>
            <h2 className="text-2xl font-black tracking-wider mb-6" style={{color: '#000000'}}>
              🎓 COURSES
            </h2>

            <form onSubmit={handleAddCourse} className="space-y-3 mb-8 pb-8 border-b-3 border-primary border-dashed">
              <input
                type="text"
                value={newCourse.code}
                onChange={(e) => setNewCourse({...newCourse, code: e.target.value})}
                placeholder="CODE"
                className="w-full px-3 py-2 border-2 border-primary font-bold text-sm focus:outline-none"
                style={{background: 'var(--background)', color: '#000000'}}
              />
              <input
                type="text"
                value={newCourse.name}
                onChange={(e) => setNewCourse({...newCourse, name: e.target.value})}
                placeholder="NAME"
                className="w-full px-3 py-2 border-2 border-primary font-bold text-sm focus:outline-none"
                style={{background: 'var(--background)', color: '#000000'}}
              />
              <button
                type="submit"
                className="w-full py-3 font-black text-lg border-3 border-primary hover:shadow-lg transition-all transform hover:scale-105"
                style={{background: 'var(--primary)', color: 'var(--primary-foreground)'}}
              >
                ADD COURSE
              </button>
            </form>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {courses.map(c => (
                <div key={c.id} className="flex items-center justify-between bg-background p-3 border-2 border-primary">
                  <div>
                    <p className="font-bold text-sm" style={{color: '#000000'}}>{c.code}</p>
                    <p className="text-xs opacity-60" style={{color: '#000000'}}>{c.name}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteCourse(c.id)}
                    className="p-2 hover:bg-red-100 transition-all"
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Lecturers Section */}
          <div className="border-4 border-primary p-8 transform -rotate-1 hover:rotate-0 transition-transform" style={{background: 'var(--card)'}}>
            <h2 className="text-2xl font-black tracking-wider mb-6" style={{color: '#000000'}}>
              👨‍🏫 LECTURERS
            </h2>

            <form onSubmit={handleAddLecturer} className="space-y-3 mb-8 pb-8 border-b-3 border-primary border-dashed">
              <input
                type="text"
                value={newLecturer.name}
                onChange={(e) => setNewLecturer({...newLecturer, name: e.target.value})}
                placeholder="NAME"
                className="w-full px-3 py-2 border-2 border-primary font-bold text-sm focus:outline-none"
                style={{background: 'var(--background)', color: '#000000'}}
              />
              <input
                type="email"
                value={newLecturer.email}
                onChange={(e) => setNewLecturer({...newLecturer, email: e.target.value})}
                placeholder="EMAIL"
                className="w-full px-3 py-2 border-2 border-primary font-bold text-sm focus:outline-none"
                style={{background: 'var(--background)', color: '#000000'}}
              />
              <button
                type="submit"
                className="w-full py-3 font-black text-lg border-3 border-primary hover:shadow-lg transition-all transform hover:scale-105"
                style={{background: 'var(--primary)', color: 'var(--primary-foreground)'}}
              >
                ADD LECTURER
              </button>
            </form>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {lecturers.map(l => (
                <div key={l.id} className="flex items-center justify-between bg-background p-3 border-2 border-primary">
                  <div>
                    <p className="font-bold text-sm" style={{color: '#000000'}}>{l.name}</p>
                    <p className="text-xs opacity-60" style={{color: '#000000'}}>{l.email}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteLecturer(l.id)}
                    className="p-2 hover:bg-red-100 transition-all"
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Logs */}
          <div className="border-4 border-primary p-8 transform rotate-1 hover:rotate-0 transition-transform" style={{background: 'var(--card)'}}>
            <h2 className="text-2xl font-black tracking-wider mb-6" style={{color: '#000000'}}>
              📋 ACTIVITY LOG
            </h2>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {logs.map(log => (
                <div key={log.id} className="bg-background p-3 border-2 border-primary">
                  <p className="font-bold text-sm" style={{color: '#000000'}}>{log.action}</p>
                  <p className="text-xs opacity-70" style={{color: '#000000'}}>{log.details}</p>
                  <p className="text-[10px] opacity-50 mt-1" style={{color: '#000000'}}>{log.timestamp}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Retro Footer */}
      <footer className="border-t-4 border-primary mt-20" style={{background: 'var(--primary)'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 text-center">
          <p className="text-xs font-bold tracking-widest" style={{color: 'var(--primary-foreground)'}}>
            ECHOLEARN ADMIN • © 2026 • ALL SYSTEMS OPERATIONAL
          </p>
        </div>
      </footer>
    </div>
  )
}
