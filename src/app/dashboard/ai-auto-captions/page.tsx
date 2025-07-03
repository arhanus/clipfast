import { generateToolMetadata } from '@/lib/tool-metadata'
import AutoCaptions from "@/components/AutoCaptions";

export const metadata = generateToolMetadata('ai-auto-captions')

export default function AutoCaptionsPage() {
  return <AutoCaptions />;
}