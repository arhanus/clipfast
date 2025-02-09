"use client";

import * as React from "react";
import {
  BookOpen,
  SquareSplitVertical,
  AudioLines,
  Settings2,
  Image,
  Scissors,
  LetterText,
  Home,
  LucideSidebar,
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
  useSidebar
} from "@/components/ui/sidebar";
import { NavMore } from "./nav-more";
import { NavTools } from "./nav-tools";
import { NavMain } from "./nav-main";

import Link from "next/link";
import { NavUser } from "./nav-user";

// This is sample data.
const data = {
  home: {
    title: "Home",
    url: "/dashboard",
    icon: Home,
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
      title: "AI Images",
      url: "ai-images",
      icon: Image,
    },
    {
      title: "AI Voiceover",
      url: "ai-voiceover",
      icon: AudioLines,
    },
    {
      title: "AI Auto Captions",
      url: "ai-auto-captions",
      icon: LetterText,
    },
  ],
  navMore: [
    {
      title: "Settings",
      url: "settings",
      icon: Settings2,
    },
    
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { setOpen, open } = useSidebar();

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem className="hidden md:block">
            <SidebarMenuButton className="bg-primary/90 hover:bg-primary/80 active:bg-primary/80" tooltip={'Toggle Sidebar'} onClick={() => setOpen(!open)}>
              <LucideSidebar className="h-4 w-4" />
              <span>Toggle Sidebar</span>
          </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={'Home'} asChild>
              <Link href="/dashboard" prefetch={true}>
                <Home />
                <span>Home</span>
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
        <NavMore items={data.navMore}/>
      </SidebarContent>
      <SidebarFooter>
        <NavUser/>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
