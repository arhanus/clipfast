import { generateToolMetadata } from '@/lib/tool-metadata'
import JsonLd from '@/components/JsonLd'

export const metadata = generateToolMetadata('voiceover-story')

export default function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <JsonLd toolSlug="voiceover-story" />
      {children}
    </>
  )
} 