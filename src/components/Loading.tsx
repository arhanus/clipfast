const Loading = ({ text }: { text: string }) => {
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="p-16 bg-zinc-950 rounded-xl border">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <h3 className="mt-4 text-lg text-zinc-500">{text}</h3>
          <p className="text-sm text-zinc-700">This may take few minutes</p>
        </div>
      </div>
    </div>
  );
};

export default Loading;
