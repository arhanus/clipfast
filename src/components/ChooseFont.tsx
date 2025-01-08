import { useFont } from "@/lib/store";
import { Switch } from "@/components/ui/switch";
import { Label } from "./ui/label";
import { useState } from "react";

interface FontOption {
  name: string;
  value: string;
}

const FONT_OPTIONS: FontOption[] = [
  { name: "Basic", value: "Arial"  },
  { name: "Modern", value: "Helvetica"},
  { name: "Gaming", value: "Impact"},
  { name: "Stylish", value: "Georgia" },
  { name: "Bold", value: "Roboto" },
  { name: "Clean", value: "Open Sans"},
  { name: "Elegant", value: "Playfair Display"},
  { name: "Tech", value: "JetBrains Mono" },
  { name: "Fun", value: "Comic Sans MS"},
  { name: "Classic", value: "Times New Roman"},
  { name: "Minimal", value: "Montserrat"},
  { name: "Quirky", value: "Courier New"}
];

const TEXT_DECORATIONS = [
  { name: "Bold", value: "bold" },
  { name: "Italic", value: "italic" },
  { name: "Underline", value: "underline" },
];

const TEXT_PLACEMENTS = [
  { name: "Top", value: "top" },
  { name: "Center", value: "center" },
  { name: "Bottom", value: "bottom" },
];

export default function ChooseFont() {
  const selectedFont = useFont((state) => state.fontStyle);
  const setSelectedFont = useFont((state) => state.setFontStyle);
  const isBold = useFont((state) => state.isBold);
  const setIsBold = useFont((state) => state.setIsBold);
  const [textDecoration, setTextDecoration] = useState("");
  const [textPlacement, setTextPlacement] = useState("center");

  const handleDecorationChange = (value: string) => {
    setTextDecoration(prev => prev === value ? "" : value);
  };

  return (
    <div className="flex flex-col items-center justify-center lg:flex-row w-11/12 lg:w-10/12 mx-auto gap-8">
      {/* Sol Taraf - Ayarlar */}
      <div className="w-full lg:w-2/3 space-y-4 overflow-y-auto px-6 py-10 border rounded-lg">
        {/* Font Family */}
        
        <div className="w-full ">
          <h3 className="font-semibold text-primary">Font Family</h3>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {FONT_OPTIONS.map((font) => (
              <button
                key={font.value}
                onClick={() => setSelectedFont(font)}
                className={`p-3 border rounded-lg transition-all ${
                  selectedFont?.value === font.value
                    ? "border-primary bg-primary/10"
                    : "hover:border-zinc-700"
                }`}
              >
                <div style={{ fontFamily: font.value }}>{font.name}</div>
              </button>
            ))}
          </div>
        </div>
        <hr className="w-full"/>
        {/* Text Decoration */}
        <div className="w-full">

          <h3 className="font-semibold text-primary">Text Decoration</h3>
          <div className="flex items-center justify-between space-y-2">
            <div className="flex items-center gap-2">
              <Switch
                id="bold"
                checked={isBold}
                onCheckedChange={setIsBold}
              />
              <Label htmlFor="bold">Bold</Label>
            </div>
            {TEXT_DECORATIONS.filter(d => d.value !== 'bold').map((decoration) => (
              <div key={decoration.value} className="flex items-center gap-2">
                <Switch
                  id={decoration.value}
                  checked={textDecoration === decoration.value}
                  onCheckedChange={() => handleDecorationChange(decoration.value)}
                />
                <Label htmlFor={decoration.value}>{decoration.name}</Label>
              </div>
            ))}
          </div>
        </div>
        <hr className="w-full"/>
        {/* Text Placement */}
        <div className="w-full">
          <h3 className="font-semibold text-primary">Text Placement</h3>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
            {TEXT_PLACEMENTS.map((placement) => (
              <button
                key={placement.value}
                onClick={() => setTextPlacement(placement.value)}
                className={`p-3 border rounded-lg transition-all ${
                  textPlacement === placement.value
                    ? "border-primary bg-primary/10"
                    : "hover:border-zinc-700"
                }`}
              >
                {placement.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sağ Taraf - Preview */}
      <div className="w-full lg:w-1/3 flex justify-center items-center" style={{ height: 'calc(100vh - 250px)' }}>
        <div className="w-full max-w-[350px] flex flex-col items-center">
          <div className="w-full aspect-[9/16] border-4 border-zinc-800 rounded-[3rem] relative bg-zinc-950 overflow-hidden">
            
            {/* İnce Çerçeve */}
            <div className="absolute inset-0 border border-zinc-800 rounded-[2.75rem]" />
            
            {/* İçerik */}
            <div className="absolute inset-0 flex flex-col">
              <div
                className={`text-center text-xl p-4 text-white ${
                  textPlacement === "top" 
                    ? "mt-12" // Çentik için biraz daha fazla margin
                    : textPlacement === "bottom"
                    ? "mt-auto mb-8"
                    : "my-auto"
                }`}
                style={{
                  fontFamily: selectedFont?.value || 'Arial',
                  fontWeight: isBold ? 'bold' : 'normal',
                  fontStyle: textDecoration === 'italic' ? 'italic' : 'normal',
                  textDecoration: textDecoration === 'underline' ? 'underline' : 'none'
                }}
              >
                Sample Text Preview
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
