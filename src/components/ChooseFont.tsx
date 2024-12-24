import { useFont } from "@/lib/store";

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

  return (
    <div className="space-y-8">
      <div>
        <label className="block text-sm font-medium mb-2">
          Choose Caption Font
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {FONT_OPTIONS.map((font) => (
            <button
              key={font.value}
              onClick={() => setSelectedFont(font)}
              className={`p-4 border rounded-lg transition-all ${
                selectedFont?.value === font.value
                  ? "border-primary"
                  : "hover:border-zinc-700"
              }`}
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