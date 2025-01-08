    const toBase64 = async (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject; 
  })
  

  export const uploadVideo = async (file: File, fileName: string) => {
    const base64File = await toBase64(file)
    const response = await fetch('http://localhost:8000/api/upload-to-storage', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        file: base64File, // Base64 formatında video
        fileName: fileName
      })
    });
    return response.json();
  };

  