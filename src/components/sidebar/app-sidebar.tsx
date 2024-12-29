"use client";

import * as React from "react";
import {
  BookOpen,
  SquareSplitVertical,
  AudioLines,
  Settings2,
  Image,
  Clapperboard
} from "lucide-react";

import { NavMain } from "@/components/sidebar/nav-main";
import { NavUser } from "@/components/sidebar/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
  SidebarSeparator
} from "@/components/ui/sidebar";
import { NavTools } from "./nav-tools";
import { NavMore } from "./nav-more";

// This is sample data.
const data = {
  user: {
    name: "Arhan",
    email: "arhanus0@gmail.com",
  },
  navMain: [
    {
      title: "Video to Clip",
      url: "video-to-clip",
      icon: Clapperboard,
    },
    {
      title: "Split-screen Video",
      url: "split-screen",
      icon: SquareSplitVertical,
    },
    {
      title: "Voiceover Story",
      url: "voiceover-story",
      icon: BookOpen,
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
        <NavUser user={data.user} />
      </SidebarHeader>
      <SidebarContent>
        <SidebarSeparator/>
        <NavMain items={data.navMain}/>
        <SidebarSeparator/>
        <NavTools items={data.navTools} />
        <SidebarSeparator/>
        <NavMore items={data.navMore}/>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
