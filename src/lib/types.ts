import { ReactNode } from "react";

export interface Caption {
    startTime: number;
    endTime: number;
    text: string;
  }

export interface VideoFile {
    file: File;
    preview: string;
    captions?: Caption[];
  }
  
export type Step = {
    number: number;  
    title: string;
    icon?: ReactNode;
  };