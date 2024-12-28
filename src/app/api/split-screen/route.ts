// Video dönüşü yaparken
return new Response(outputBuffer, {
  headers: {
    'Content-Type': 'video/mp4',
  },
}); 