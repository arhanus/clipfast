"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import { AppSidebar } from "./sidebar/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "./ui/sidebar";
import { Toaster } from "@/components/ui/toaster"

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  return (
    <>
      {isHomePage ? (
        <>
          <Navbar />
          <main className="mx-auto md:w-4/6 md:px-0 px-4 min-h-screen">
            {children}
          </main>
        </>
      ) : (
        <SidebarProvider>
          <AppSidebar />
          <SidebarTrigger className="fixed bg-zinc-950 p-4 opacity-80"/>
          <main className="px-4 py-2 min-h-screen w-full mx-auto">
            {children}
          </main>
          <Toaster/>
        </SidebarProvider>
      )}
    </>
  );
}
