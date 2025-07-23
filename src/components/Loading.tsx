"use client"

import { Progress } from "@/components/ui/progress"
import { motion, AnimatePresence } from "framer-motion"
import { Loader2, Sparkles, Zap } from "lucide-react"

interface LoadingProps {
  progress: number
  status: string
}

export default function Loading({ progress, status }: LoadingProps) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 flex items-center justify-center bg-background/20 backdrop-blur-md z-50"
      >
        {/* Animated background particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-primary/20 rounded-full"
              initial={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                scale: 0,
              }}
              animate={{
                y: [null, -100],
                scale: [0, 1, 0],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Number.POSITIVE_INFINITY,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>

        <motion.div
          initial={{ scale: 0.8, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="relative bg-card border border-border/50 p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4"
        >
          {/* Glowing border effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-primary/20 rounded-2xl blur-xl" />

          <div className="relative flex flex-col items-center justify-center space-y-6">
            {/* Animated icon section */}
            <div className="relative">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                className="relative"
              >
                <Loader2 className="w-12 h-12 text-primary" />
              </motion.div>

              {/* Pulsing rings */}
              <motion.div
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                className="absolute inset-0 border-2 border-primary/30 rounded-full"
              />
              <motion.div
                animate={{ scale: [1, 1.8, 1], opacity: [0.3, 0, 0.3] }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, delay: 0.5 }}
                className="absolute inset-0 border-2 border-primary/20 rounded-full"
              />
            </div>

            {/* Status text with typing animation */}
            <div className="w-full text-center">
              <motion.div
                key={status}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center justify-center gap-2"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
                >
                  <Sparkles className="w-4 h-4 text-primary" />
                </motion.div>
                <p className="text-lg font-medium text-foreground">{status}</p>
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY, delay: 0.3 }}
                >
                  <Zap className="w-4 h-4 text-primary" />
                </motion.div>
              </motion.div>
            </div>

            {/* Enhanced progress section */}
            <div className="w-full space-y-3 overflow-hidden">
              <div className="relative">
                <Progress value={progress} className="h-3 bg-muted/50" />

                {/* Animated progress glow */}
                <motion.div
                  className="absolute inset-0 h-3 bg-gradient-to-r from-transparent via-primary/50 to-transparent rounded-full"
                  animate={{ x: [-100, 300] }}
                  transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Progress percentage with counter animation */}
              <div className="flex justify-between items-center">
                <motion.p
                  key={Math.floor(progress)}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="text-sm font-mono text-muted-foreground"
                >
                  {progress.toFixed(0)}%
                </motion.p>

                {/* Progress milestones */}
                <div className="flex gap-1">
                  {[25, 50, 75, 100].map((milestone) => (
                    <motion.div
                      key={milestone}
                      className={`w-2 h-2 rounded-full ${progress >= milestone ? "bg-primary" : "bg-muted"}`}
                      animate={progress >= milestone ? { scale: [1, 1.3, 1] } : {}}
                      transition={{ duration: 0.3 }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
