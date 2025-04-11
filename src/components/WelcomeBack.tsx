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
    <h1 className="text-2xl font-bold mb-4">Welcome, {user.name}</h1>
  )
}

export default WelcomeBack