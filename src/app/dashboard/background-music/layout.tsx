import { generateToolMetadata } from '@/lib/tool-metadata'
import JsonLd from '@/components/JsonLd'

export const metadata = generateToolMetadata('background-music')

export default function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <JsonLd toolSlug="background-music" />
      {children}
    </>
  )
} 