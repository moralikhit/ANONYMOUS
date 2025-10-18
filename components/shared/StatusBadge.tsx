'use client'

import { Badge } from '@/components/ui/badge'
import type { IssueStatus } from '@/types'

interface StatusBadgeProps {
  status: IssueStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const getStatusConfig = (status: IssueStatus) => {
    switch (status) {
      case 'posted':
        return {
          label: 'Posted',
          variant: 'secondary' as const,
          className: 'bg-blue-100 text-blue-800 border-blue-200'
        }
      case 'working':
        return {
          label: 'Working',
          variant: 'secondary' as const,
          className: 'bg-orange-100 text-orange-800 border-orange-200'
        }
      case 'resolved':
        return {
          label: 'Resolved',
          variant: 'secondary' as const,
          className: 'bg-green-100 text-green-800 border-green-200'
        }
      default:
        return {
          label: 'Unknown',
          variant: 'secondary' as const,
          className: 'bg-gray-100 text-gray-800 border-gray-200'
        }
    }
  }

  const config = getStatusConfig(status)

  return (
    <Badge 
      variant={config.variant}
      className={`${config.className} ${className || ''}`}
    >
      {config.label}
    </Badge>
  )
}
