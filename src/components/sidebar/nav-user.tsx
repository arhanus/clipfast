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
import { ModeToggle } from "../ToggleTheme"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/lib/store";
import { toast } from "sonner"
import api from "@/lib/axios"
import { tokenStorage } from "@/lib/auth-functions"

export function NavUser() {
  const { setUser, logout } = useAuth();
  const { isMobile } = useSidebar()
  const router = useRouter()
  
  const { data, error, isLoading } = useSWR(
    '/api/get-user', 
    () => api.get(`/api/get-user`).then((res) => {
      if (res.status !== 200) {
        throw new Error('Failed to fetch user');
      }
      setUser(res.data.user);
      return res.data;
    }),
    {
      onError: (err) => {
        // Backend fetch başarısız olduysa token'ları temizle
        if (err.response?.status === 401) {
          tokenStorage.removeToken();
          logout();
        }
      },
      // Retry'ı devre dışı bırak - sürekli istek atmasını önle
      shouldRetryOnError: false,
      // Revalidation'ı sınırla
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      // Dedupe interval - aynı istek tekrar atılmasını önle
      dedupingInterval: 10000, // 10 saniye
    }
  );

  if (error) {
    // Error durumunda null dön, axios interceptor redirect yapacak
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

  if (!data?.user) {
    return null;
  }

  const handleLogout = async () => {
    await logoutUser();
    router.push('/login');
  }
  const handleBillingClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    try {
      const response = await api.post(`/api/payments/create-portal-session`)

      if (!response.data.success) {
        toast(response.data.error || "Failed to open billing portal")
        return
      }
      window.location.href = response.data.url
    } catch {
      toast("Failed to open billing portal")
    }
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
                <AvatarFallback className="font-bold flex items-center justify-center rounded-lg bg-gradient-to-br from-green-400 to-orange-500">
                  {data.user.name[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{data.user.name}</span>
                <span className="flex items-center truncate text-[13px] text-primary gap-1 font-semibold"><Coins size={14}/>{data.user.credits}</span>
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
                  <AvatarFallback className="flex items-center justify-center rounded-lg bg-gradient-to-br from-green-400 to-orange-500 font-bold">
                    {data.user.name[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{data.user.name}</span>
                  <span className="truncate text-xs text-primary">{data.user.plan.planType.charAt(0).toUpperCase() + data.user.plan.planType.slice(1)}</span>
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
                Upgrade Plan
              </DropdownMenuItem>
            </DropdownMenuGroup>
            </Link>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <Link href={`/dashboard/account/${data.user.id}`}>
                <DropdownMenuItem>
                  <BadgeCheck />
                  Account
                </DropdownMenuItem>
              </Link>
             { data.user.plan.planType !== "free" && (
              <Link href="#" onClick={handleBillingClick}>
                <DropdownMenuItem>
                  <CreditCard />
                  Billing
                </DropdownMenuItem>
              </Link>
             )}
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
