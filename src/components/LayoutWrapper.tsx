"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import { AppSidebar } from "./sidebar/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "./ui/sidebar";
import { Toaster } from "@/components/ui/toaster"
import Footer from "./Footer";
import Link from "next/link";
import Image from "next/image";

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isDashboardPage = pathname?.startsWith("/dashboard") ?? false;
  return (
    <>
      {!isDashboardPage ? (
        <>
          <Navbar />
          <main className="mx-auto lg:px-0 px-4 min-h-screen">
            {children}
          </main>
          <Footer/>
        </>
      ) : (
        <SidebarProvider>
          <AppSidebar/>
          <main className="w-full mx-auto min-h-screen">
            <div className="fixed p-2 w-full bg-sidebar border-b flex items-center z-50">
              
                <SidebarTrigger className="bg-secondary/50 p-4 rounded-xl"/>
                <Link href="/dashboard" className="text-primary text-2xl font-bold mx-auto">
                  <Image src="/logo.png" alt="ClipFast.ai" width={150} height={150} />
                </Link>
   
            </div>
            <div className="rounded-xl bg-background flex-1 mt-16">
              {children}
            </div>
          </main>
          <Toaster/>
        </SidebarProvider>
      )}
    </>
  );
}
