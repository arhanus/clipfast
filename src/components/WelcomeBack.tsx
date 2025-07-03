"use client"
import { useAuth } from "@/lib/store";
import { Skeleton } from "./ui/skeleton";

const WelcomeBack = () => {
  const { user } = useAuth();
  
  if (!user?.name) {
    return (
      <h1 className="text-2xl font-bold mb-4">
        Welcome, <Skeleton className="h-6 w-32 inline-block align-middle" />
      </h1>
    )
  }

  return (
    <div className="flex flex-col justify-center mb-4">
      <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
      <p className="text-muted-foreground">Choose a feature to get started with your video creation</p>
    </div>
  )
}

export default WelcomeBack