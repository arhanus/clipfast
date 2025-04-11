"use client"
import { Button } from "./ui/button";
import axios from "axios";

const ResizeVideo = () => {

  const detectSceneChanges = async() => {
    const response = await axios.post("http://localhost:8000/api/detect-scenes", {videoUrl: "https://storage.googleapis.com/clipfast/shorts/How%20To%20Get%20Up%20Early%20Every%20Day%20%26%20Win%20-%20David%20Goggins.mp4"})
    console.log(response.data)
  }
  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-4">
      <Button onClick={detectSceneChanges}>Click to detect scene changes</Button>
    </div>
  );
};

export default ResizeVideo;