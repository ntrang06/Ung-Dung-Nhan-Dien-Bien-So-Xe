import type { ReactNode } from 'react'
import Sidebar from '../components/Sidebar'

interface MainLayoutProps {
  children: ReactNode
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <>
      <Sidebar />
      <main>{children}</main>
    </>
  )
}