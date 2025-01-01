const Loading = ({ text, progress }: { text: string; progress: number }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="p-16 bg-zinc-900 rounded-xl border border-zinc-800">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <h3 className="mt-4 text-lg font-bold text-zinc-400">
            {text} ({progress <= 100 && progress}%)
          </h3>
          <p className="text-sm text-zinc-400">This may take few minutes</p>
        </div>
      </div>
    </div>
  );
};

export default Loading;