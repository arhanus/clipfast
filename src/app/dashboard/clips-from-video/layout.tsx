import { generateToolMetadata } from '@/lib/tool-metadata'
import JsonLd from '@/components/JsonLd'

export const metadata = generateToolMetadata('smart-video-clipping')

export default function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <JsonLd toolSlug="smart-video-clipping" />
      {children}
    </>
  )
} 