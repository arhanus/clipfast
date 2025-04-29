"use client";

import * as React from "react";
import {
  BookOpen,
  SquareSplitVertical,
  AudioLines,
  Image,
  Scissors,
  LetterText,
  LayoutDashboard,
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
  SidebarSeparator
} from "@/components/ui/sidebar";
import { NavTools } from "./nav-tools";
import { NavMain } from "./nav-main";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { NavUser } from "./nav-user";

// This is sample data.
const data = {
  home: {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  navMain: [
    {
      title: "Voiceover Story",
      url: "voiceover-story",
      icon: BookOpen,
    },
    {
      title: "Video to Clips",
      url: "video-to-clips",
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
      icon: AudioLines,
    },
    {
      title: "AI Images",
      url: "ai-images",
      icon: Image,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const isDashboardActive = pathname === "/dashboard";
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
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
      </SidebarContent>
      <SidebarFooter>
        <NavUser/>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
