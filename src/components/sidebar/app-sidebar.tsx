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
} from "lucide-react";

import { NavMain } from "@/components/sidebar/nav-main";
import { NavUser } from "@/components/sidebar/nav-user";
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
import { NavMore } from "./nav-more";
import Link from "next/link";

// This is sample data.
const data = {
  home: {
    title: "Home",
    url: "/dashboard",
    icon: Home,
  },
  navMain: [
    {
      title: "Text to Video",
      url: "text-to-video",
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
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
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
