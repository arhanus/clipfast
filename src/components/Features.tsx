"use client"
import { useEffect, useState } from 'react'

const Features = ({features}: {features: string[]}) => {
    const [currentFeature, setCurrentFeature] = useState(0)
    const [isFlipping, setIsFlipping] = useState(false)

    useEffect(() => {
        const interval = setInterval(() => {
        setIsFlipping(true)
        setTimeout(() => {
            setCurrentFeature((prev) => (prev + 1) % features.length)
            setIsFlipping(false)
        }, 200)
        }, 2500)

        return () => clearInterval(interval)
    }, [])
  return (
    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4 flex flex-col">
            Create
            <span className="inline-block overflow-hidden h-[1.2em]">
              <span
                className={`inline-block text-primary whitespace-nowrap ${isFlipping ? "animate-slide-out" : "animate-slide-in"}`}
                style={{
                  willChange: "transform",
                  display: "block",
                }}
              >
                {features[currentFeature]}
              </span>
            </span>
          </h1>
  )
}
export default Features
