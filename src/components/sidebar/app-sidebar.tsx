"use client";

import * as React from "react";
import {
  BookOpen,
  SquareSplitVertical,
  Speech,
  Image as ImageIcon,
  Scissors,
  LetterText,
  LayoutDashboard,
  Music,
  MessageCircle,
  Video,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger
} from "@/components/ui/sidebar";
import { NavTools } from "./nav-tools";
import { NavMain } from "./nav-main";
import { NavHelp } from "./nav-help";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { NavUser } from "./nav-user";
import Image from "next/image";

// This is sample data.
const data = {
  home: {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  navMain: [
    {
      title: "Veo3 Video",
      url: "veo-video",
      icon: Video,
    },
    {
      title: "Voiceover Story",
      url: "voiceover-story",
      icon: BookOpen,
    },
    {
      title: "Smart Video Clipping",
      url: "smart-video-clipping",
      icon: Scissors,
    },
    {
      title: "Split Screen Video",
      url: "split-screen",
      icon: SquareSplitVertical,
    },
  ],
  navTools: [
    {
      title: "AI Auto Captions",
      url: "ai-auto-captions",
      icon: LetterText,
    },
    {
      title: "AI Voiceover",
      url: "ai-voiceover",
      icon: Speech,
    },
    {
      title: "Background Music",
      url: "background-music",
      icon: Music,
    },
    {
      title: "AI Images",
      url: "ai-images",
      icon: ImageIcon,
    },
    
  ],
  navHelp: [
    {
      title: "Contact Us",
      url: "/contact",
      icon: MessageCircle,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const isDashboardActive = pathname === "/dashboard";
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu className="space-y-2">
          <SidebarMenuItem className="flex justify-between items-center">
            <Link href="/dashboard">
              <Image src="/logo.png" alt="ClipFast.ai" width={120} height={120} />
            </Link>
            <SidebarTrigger className="bg-secondary/50 p-4 rounded-xl"/>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton 
              tooltip={'Dashboard'} 
              asChild
              className={isDashboardActive ? "dark:bg-zinc-800 bg-zinc-200 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors duration-50" : "transition-colors duration-50"}
            >
              <Link href="/dashboard" prefetch={true}>
                <LayoutDashboard />
                <span>Dashboard</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarSeparator/>
        <NavMain items={data.navMain}/>
        <SidebarSeparator/>
        <NavTools items={data.navTools} />
        <SidebarSeparator/>
        <NavHelp items={data.navHelp} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser/>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
