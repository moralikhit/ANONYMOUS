// User Types
export type UserRole = 'student' | 'hod' | 'department'
export type IssueStatus = 'posted' | 'working' | 'resolved'

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  role: UserRole
  department?: string
  createdAt: Date
  updatedAt: Date
}

// Post Types
export interface Post {
  id: number
  author: string
  authorEmail: string
  avatar: string
  title: string
  description: string
  images?: string[]
  timestamp: string
  status: IssueStatus
}
