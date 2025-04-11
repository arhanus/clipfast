'use client'
import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Download, Info } from "lucide-react";
import { FaInstagram, FaTiktok, FaYoutube } from "react-icons/fa"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Skeleton } from "./ui/skeleton"

interface Project {
    id: string;
    title: string;
    type: string;
    createdAt: string | null;
    updatedAt: string | null;
    url: string;
    expiresAt: string | null;
}

const ProjectSkeleton = () => (
  <div className="bg-sidebar p-2 border rounded-lg flex flex-col gap-2">
    <Skeleton className="w-full aspect-[9/16] rounded-lg" />
    <div className='flex flex-wrap gap-2 items-center justify-between'>
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-4 w-32" />
    </div>
  </div>
);

const Projects = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [validProjects, setValidProjects] = useState<Project[]>([]);

    // URL'nin hala geçerli olup olmadığını kontrol etme fonksiyonu
    const checkUrlValidity = async (url: string) => {
      try {
        const response = await fetch(url, { method: 'HEAD' });
        return response.ok;
      } catch (error) {
        console.error('Error checking URL:', url, error);
        return false;
      }
    };

    useEffect(() => {
        const fetchProjects = async () => {
          try {
            const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/get-projects`, {
              withCredentials: true
            });
            
            if (response.data.success) {
              setProjects(response.data.projects);
              
              // Tüm projelerin URL geçerliliğini kontrol et
              const projectsWithValidUrls = await Promise.all(
                response.data.projects.map(async (project: Project) => {
                  const isValid = await checkUrlValidity(project.url);
                  return { ...project, isValid };
                })
              );
              
              // Sadece geçerli URL'lere sahip projeleri filtrele
              setValidProjects(projectsWithValidUrls.filter(p => p.isValid));
            }
          } catch (error) {
            console.error('Error fetching projects:', error);
          } finally {
            setLoading(false);
          }
        };
    
        fetchProjects();
      }, []);
    
    const handleProjectClick = (project: Project) => {
      setSelectedProject(project);
      setIsModalOpen(true);
    };

    const handleCloseModal = () => {
      setIsModalOpen(false);
    };

    const handleShare = (platform: 'youtube' | 'instagram' | 'tiktok') => {
      if (!selectedProject) return;
      
      const shareUrl = `${window.location.origin}/projects/${selectedProject.id}`;
      
      let shareLink = '';
      
      switch (platform) {
        case 'youtube':
          shareLink = `https://www.youtube.com/watch?v=${selectedProject.url}`;
          break;
        case 'instagram':
          shareLink = `https://www.instagram.com/share?url=${encodeURIComponent(shareUrl)}`;
          break;
        case 'tiktok':
          shareLink = `https://www.tiktok.com/share/video/${selectedProject.url}`;
          break;
      }
      
      window.open(shareLink, '_blank');
    };

    const handleDownload = async () => {
      if (!selectedProject) return;
      
      try {
        const response = await fetch(selectedProject.url);
        if (!response.ok) throw new Error('Video could not be downloaded');
        
        const blob = await response.blob();
        
        const blobUrl = window.URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `${selectedProject.title || 'video'}.mp4`;
        
        document.body.appendChild(link);
        link.click();
        
        setTimeout(() => {
          window.URL.revokeObjectURL(blobUrl);
          document.body.removeChild(link);
        }, 100);
      } catch (error) {
        console.error(error);
        alert('An error occurred while downloading the video. Please try again.');
      }
    };
    
  return (
     <div>
     <div className="flex items-center gap-2 mb-4">
       <h2 className="text-xl font-semibold">My Projects</h2>
       <TooltipProvider>
         <Tooltip>
           <TooltipTrigger asChild>
             <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
           </TooltipTrigger>
           <TooltipContent>
             <p className="max-w-xs">Videos are currently stored for only 24 hours.</p>
           </TooltipContent>
         </Tooltip>
       </TooltipProvider>
     </div>
     {loading ? (
       <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
         {[...Array(10)].map((_, index) => (
           <ProjectSkeleton key={index} />
         ))}
       </div>
     ) : validProjects.length > 0 ? (
       <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
         {validProjects.map((project) => (
           <div 
             key={project.id}
             className="bg-sidebar p-2 border rounded-lg flex flex-col gap-2 hover:bg-sidebar/80 transition-colors cursor-pointer"
             onClick={() => handleProjectClick(project)}
           >
             <video src={project.url} className='w-full rounded-lg' />
             <div className='flex flex-wrap gap-2 items-center justify-between'>
             <Badge className="hover:cursor-default select-none w-fit">{project.type}</Badge>
             <p className="text-xs text-muted-foreground">
               Created at: {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'No date'}
             </p>
             </div>
           </div>
         ))}
       </div>
     ) : (
       <p className="text-muted-foreground">
         {projects.length > 0 ? 
           "All your projects are no longer available. Create new ones!" : 
           "No projects yet. Create one using the tools above!"}
       </p>
     )}

     {/* Project Modal */}
     <Dialog open={isModalOpen} onOpenChange={(open) => !open && handleCloseModal()}>
       <DialogContent className="sm:max-w-[600px]">
         {selectedProject && (
           <>
             <DialogHeader>
               <DialogTitle>{selectedProject.title}</DialogTitle>
             </DialogHeader>
             <div className="flex flex-col">
               <div className="flex items-center justify-between">
                 <Badge>{selectedProject.type}</Badge>
                 <p className="text-sm text-muted-foreground">
                   Created: {selectedProject.createdAt ? new Date(selectedProject.createdAt).toLocaleDateString() : 'No date'}
                 </p>
               </div>
             <div className="mt-2 w-full flex justify-center border rounded-lg">
               <video
                 src={selectedProject.url}
                 controls
                 className="w-full aspect-video rounded-lg"
               />
             </div>
             
             
               
             </div>
             
             <div className="flex justify-between mt-6">
               <div className="flex space-x-2">
                 <Button variant="outline" size="icon" onClick={() => handleShare('youtube')}>
                   <FaYoutube className="h-4 w-4" />
                 </Button>
                 <Button variant="outline" size="icon" onClick={() => handleShare('instagram')}>
                   <FaInstagram className="h-4 w-4" />
                 </Button>
                 <Button variant="outline" size="icon" onClick={() => handleShare('tiktok')}>
                   <FaTiktok className="h-4 w-4" />
                 </Button>
               </div>
               
               <Button onClick={handleDownload} className="flex items-center gap-2">
                 <Download className="h-4 w-4" />
                 Download
               </Button>
             </div>
           </>
         )}
       </DialogContent>
     </Dialog>
   </div>
  )
}

export default Projects