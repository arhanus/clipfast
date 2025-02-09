"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import { AppSidebar } from "./sidebar/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "./ui/sidebar";
import { Toaster } from "@/components/ui/toaster"
import Footer from "./Footer";

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const isLoginPage = pathname === "/login";
  return (
    <>
      {isHomePage ? (
        <>
          <Navbar />
          <main className="mx-auto md:w-4/6 md:px-0 px-4 min-h-screen">
            {children}
          </main>
          <Footer/>
        </>
      ) : (
        <SidebarProvider>
          {!isLoginPage &&
          <AppSidebar/>
          }
          <main className="w-full min-h-screen mx-auto bg-sidebar p-3 box-border">
          <SidebarTrigger className="fixed bg-zinc-950 p-4 opacity-80 z-20 rounded-xl md:hidden"/>
            <div className="rounded-xl bg-background h-full relative">
              {children}
            </div>
          </main>
          <Toaster/>
        </SidebarProvider>
      )}
    </>
  );
}
