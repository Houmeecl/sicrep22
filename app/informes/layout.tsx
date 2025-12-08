import { DashboardNav } from '@/app/components/DashboardNav'

export default function InformesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <DashboardNav />
      {children}
    </>
  )
}
