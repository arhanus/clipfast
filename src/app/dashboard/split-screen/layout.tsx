import { generateToolMetadata } from '@/lib/tool-metadata'
import JsonLd from '@/components/JsonLd'

export const metadata = generateToolMetadata('split-screen')

export default function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <JsonLd toolSlug="split-screen" />
      {children}
    </>
  )
} 