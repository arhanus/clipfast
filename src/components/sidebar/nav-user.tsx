"use client"
import {
  BadgeCheck,
  ChevronsUpDown,
  CreditCard,
  LogOut,
  Sparkles,
} from "lucide-react"

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { logoutUser } from "@/lib/auth-functions"
import useSWR from 'swr'
import { useRouter } from "next/navigation"
import Link from "next/link"
import Coins from "@/components/Coins"
import { useAuth } from "@/lib/store"
import { ModeToggle } from "../ToggleTheme"
import { Skeleton } from "@/components/ui/skeleton"

export function NavUser() {
  const { isMobile } = useSidebar()
  const { setUser } = useAuth();
  const router = useRouter()
  const { data: userData, error, isLoading } = useSWR('/api/get-user', () => 
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/get-user`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      }
    }).then(async (res) => {
      if (!res.ok) {
        router.push('/login');
      }
      const data = await res.json();
      setUser({
        name: data.user.name,
        email: data.user.email,
        credits: data.user.credits,
        plan: data.user.plan,
      });
      return data.user;
    })
  );
  
  if (error) {
    console.error('User data error:', error);
    return null;
  }

  if (isLoading) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <div className="flex items-center gap-4 p-2">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <div className="flex flex-col gap-2 flex-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        </SidebarMenuItem>
      </SidebarMenu>
    )
  }

  if (!userData) {
    return null;
  }

  const handleLogout = async () => {
    await logoutUser();
    router.push('/login');
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarFallback className="font-bold flex items-center justify-center rounded-lg bg-gradient-to-br from-lime-600 to-primary text-shadow">
                  {userData.name[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold custom-text-shadow">{userData.name}</span>
                <span className="flex items-center truncate text-[13px] text-primary gap-1 font-semibold"><Coins size={14}/>{userData.credits}</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarFallback className="flex items-center justify-center rounded-lg bg-gradient-to-br from-lime-600 to-primary font-bold">
                    {userData.name[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{userData.name}</span>
                  <span className="truncate text-xs text-primary">{userData.plan[0].toUpperCase() + userData.plan.slice(1)}</span>
                </div>
                <span className="ml-auto">
                  <ModeToggle size={0.5} />
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <Link href="/pricing">
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <Sparkles/>
                Upgrade to Pro
              </DropdownMenuItem>
            </DropdownMenuGroup>
            </Link>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <BadgeCheck />
                Account
              </DropdownMenuItem>
              <DropdownMenuItem>
                <CreditCard />
                Billing
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
