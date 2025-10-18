'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/auth-context'
import Sidebar from '@/components/layout/sidebar'
import { MobileSidebar } from '@/components/shared/MobileSidebar'
import HomePage from '@/components/pages/home-page'
import PostPage from '@/components/pages/post-page'
import NotificationsPage from '@/components/pages/notifications-page'
import AccountPage from '@/components/pages/account-page'
import LoginPage from '@/components/auth/login-page'
import StudentDashboard from '@/components/pages/student-dashboard'
import HODDashboard from '@/components/pages/hod-dashboard'
import DepartmentDashboard from '@/components/pages/department-dashboard'

export default function Page() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const [currentPage, setCurrentPage] = useState('home')

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return <LoginPage />
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        // Route to role-specific dashboard
        if (user.role === 'student') {
          return <StudentDashboard user={user} />
        } else if (user.role === 'hod') {
          return <HODDashboard user={user} />
        } else if (user.role === 'department') {
          return <DepartmentDashboard user={user} />
        }
        return <HomePage user={user} />
      case 'post':
        return <PostPage user={user} />
      case 'notifications':
        return <NotificationsPage user={user} />
      case 'account':
        return <AccountPage user={user} />
      default:
        // Default to role-specific dashboard
        if (user.role === 'student') {
          return <StudentDashboard user={user} />
        } else if (user.role === 'hod') {
          return <HODDashboard user={user} />
        } else if (user.role === 'department') {
          return <DepartmentDashboard user={user} />
        }
        return <HomePage user={user} />
    }
  }

  return (
    <main className="min-h-dvh grid md:grid-cols-[240px_1fr] grid-cols-1 bg-background">
      {/* Desktop Sidebar */}
      <aside className="border-r border-border/30 bg-sidebar text-sidebar-foreground hidden md:block sticky top-0 h-dvh overflow-y-auto">
        <Sidebar
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          user={user}
        />
      </aside>

      {/* Main Content */}
      <section className="flex min-h-dvh flex-col">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-border/30 bg-background">
          <MobileSidebar
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            user={user}
          />
          <h1 className="text-lg font-semibold text-foreground">CampusHub</h1>
          <div className="w-8" /> {/* Spacer for centering */}
        </header>

        <div className="flex-1 overflow-y-auto">{renderPage()}</div>
      </section>
    </main>
  )
}
