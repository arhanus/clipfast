import { useFont } from "@/lib/store";
import { Switch } from "@/components/ui/switch";
import { Label } from "./ui/label";
interface FontOption {
  name: string;
  value: string;
  preview: string;
}

const FONT_OPTIONS: FontOption[] = [
  { name: "Basic", value: "Arial", preview: "ABC abc 123" },
  { name: "Modern", value: "Helvetica", preview: "ABC abc 123" },
  { name: "Gaming", value: "Impact", preview: "ABC abc 123" },
  { name: "Stylish", value: "Georgia", preview: "ABC abc 123" },
];

export default function ChooseFont() {
  const selectedFont = useFont((state) => state.fontStyle);
  const setSelectedFont = useFont((state) => state.setFontStyle);
  const noCaptions = useFont((state) => state.noCaptions);
  const setNoCaptions = useFont((state) => state.setNoCaptions);
  const wordByWord = useFont((state) => state.wordByWord);
  const setWordByWord = useFont((state) => state.setWordByWord);

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <label className="block text-lg font-semibold">
            Choose Caption Font
          </label>
          <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Label htmlFor="no-captions">No Captions</Label>
            <Switch
              id="no-captions"
              checked={noCaptions}
              onCheckedChange={setNoCaptions}
            />
          </div>
          <span className="text-zinc-500">|</span>
          <div className="flex items-center gap-1">
            <Label htmlFor="use-words">Show one word at a time</Label>
            <Switch
              id="use-words"
              checked={wordByWord && !noCaptions}
              onCheckedChange={setWordByWord}
              disabled={noCaptions}
            />
          </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          {FONT_OPTIONS.map((font) => (
            <button
              key={font.value}
              onClick={() => !noCaptions && setSelectedFont(font)}
              className={`p-4 border rounded-lg transition-all w-full aspect-square ${
                selectedFont?.value === font.value && !noCaptions
                  ? "border-primary"
                  : "hover:border-zinc-700"
              }
              ${noCaptions ? "opacity-50" : ""}`}
            >
              <div className="text-lg mb-2" style={{ fontFamily: font.value }}>
                {font.preview}
              </div>
              <div className="text-sm text-gray-500">{font.name}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
