import { generateToolMetadata } from '@/lib/tool-metadata'
import JsonLd from '@/components/JsonLd'

export const metadata = generateToolMetadata('ai-voiceover')

export default function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <JsonLd toolSlug="ai-voiceover" />
      {children}
    </>
  )
} 