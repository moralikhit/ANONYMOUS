/**
 * Centralized z-index management system
 * Prevents z-index conflicts across components
 */
export const Z_INDEX = {
  TOAST: 100,      // Highest - always visible
  MODAL: 60,       // Dialog and alert modals
  SHEET: 50,       // Mobile sidebar and sheets
  DROPDOWN: 40,    // Dropdown menus and popovers
  TOPBAR: 30,      // Sticky headers
  SIDEBAR: 20,     // Desktop sidebar
  DEFAULT: 10      // Base level
} as const

export type ZIndexKey = keyof typeof Z_INDEX

/**
 * Get z-index value for a component
 */
export function getZIndex(component: ZIndexKey): number {
  return Z_INDEX[component]
}

/**
 * Get z-index class for Tailwind
 */
export function getZIndexClass(component: ZIndexKey): string {
  return `z-[${Z_INDEX[component]}]`
}
