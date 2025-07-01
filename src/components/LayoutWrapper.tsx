"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import { AppSidebar } from "./sidebar/app-sidebar";
import { SidebarProvider } from "./ui/sidebar";
import Footer from "./Footer";
export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isDashboardPage = pathname.startsWith("/dashboard");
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
            <div className="rounded-xl bg-background flex-1 mt-4">
              {children}
            </div>
          </main>
         
        </SidebarProvider>
      )}  
    </>
  );
}
