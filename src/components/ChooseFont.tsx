import { useFont } from "@/lib/store";
import { Switch } from "@/components/ui/switch";
import { Label } from "./ui/label";
import localFont from "next/font/local";

interface FontOption {
  value: string;
}

const FONT_OPTIONS: FontOption[] = [
  { value: "Arial" },
  { value: "Montserrat" },
  { value: "Gabarito" },
  { value: "Poppins" },
  { value: "Roboto" },
  { value: "Rubik" },
  { value: "JosefinSans" },
];

const TEXT_PLACEMENTS = [
  { name: "Top", value: "top" },
  { name: "Center", value: "center" },
  { name: "Bottom", value: "bottom" },
];

const Gabarito = localFont({
  src: [
    { path: "../../fonts/Gabarito-Regular.ttf", weight: "400" },
    { path: "../../fonts/Gabarito-Bold.ttf", weight: "700" },
  ],
  variable: "--font-gabarito",
});

const JosefinSans = localFont({
  src: [
    { path: "../../fonts/JosefinSans-Regular.ttf", weight: "400" },
    { path: "../../fonts/JosefinSans-Bold.ttf", weight: "700" },
  ],
  variable: "--font-JosefinSans",
});

const Roboto = localFont({
  src: [
    { path: "../../fonts/Roboto-Regular.ttf", weight: "400" },
    { path: "../../fonts/Roboto-Bold.ttf", weight: "700" },
  ],
  variable: "--font-Roboto",
});

const Poppins = localFont({
  src: [
    { path: "../../fonts/Poppins-Regular.ttf", weight: "400" },
    { path: "../../fonts/Poppins-Bold.ttf", weight: "700" },
  ],
  variable: "--font-Poppins",
});

const Montserrat = localFont({
  src: [
    { path: "../../fonts/Montserrat-Regular.ttf", weight: "400" },
    { path: "../../fonts/Montserrat-Bold.ttf", weight: "700" },
  ],
  variable: "--font-Montserrat",
});

const Rubik = localFont({
  src: [
    { path: "../../fonts/Rubik-Regular.ttf", weight: "400" },
    { path: "../../fonts/Rubik-Bold.ttf", weight: "700" },
  ],
  variable: "--font-Rubik",
});

export default function ChooseFont() {
  const fontFamily = useFont((state) => state.fontFamily);
  const setFontFamily = useFont((state) => state.setFontFamily);
  const isBold = useFont((state) => state.isBold);
  const setIsBold = useFont((state) => state.setIsBold);
  const textPlacement = useFont((state) => state.textPlacement);
  const setTextPlacement = useFont((state) => state.setTextPlacement);
  const textOutline = useFont((state) => state.textOutline);
  const setTextOutline = useFont((state) => state.setTextOutline);
  const highlights = useFont((state) => state.highlights);
  const setHighlights = useFont((state) => state.setHighlights);
  const textShadow = useFont((state) => state.textShadow);
  const setTextShadow = useFont((state) => state.setTextShadow);
  const oneWord = useFont((state) => state.oneWord);
  const setOneWord = useFont((state) => state.setOneWord);
  const noCaptions = useFont((state) => state.noCaptions);
  const setNoCaptions = useFont((state) => state.setNoCaptions);
  const isUppercase = useFont((state) => state.isUppercase);
  const setIsUppercase = useFont((state) => state.setIsUppercase);
  const isLowercase = useFont((state) => state.isLowercase);
  const setIsLowercase = useFont((state) => state.setIsLowercase);
  const textGlow = useFont((state) => state.textGlow);
  const setTextGlow = useFont((state) => state.setTextGlow);
  const dynamicHighlights = useFont((state) => state.dynamicHighlights);
  const setDynamicHighlights = useFont((state) => state.setDynamicHighlights);
  const textScale = useFont((state) => state.textScale);
  const setTextScale = useFont((state) => state.setTextScale);

  const renderPreviewText = () => {
    if (noCaptions) return null;
    const text = oneWord ? (
      "Sample"
    ) : (
      <>
        Sample Text{" "}
        <span className={`${highlights ? "text-yellow-500" : "text-white"} `}>
          Preview
        </span>
      </>
    );

    if (isUppercase) {
      return typeof text === "string" ? (
        text.toUpperCase()
      ) : (
        <span style={{ textTransform: "uppercase" }}>{text}</span>
      );
    }
    if (isLowercase) {
      return typeof text === "string" ? (
        text.toLowerCase()
      ) : (
        <span style={{ textTransform: "lowercase" }}>{text}</span>
      );
    }
    return text;
  };

  return (
    <div
      className={`${Gabarito.variable} ${JosefinSans.variable} ${Roboto.variable} ${Poppins.variable} ${Montserrat.variable} ${Rubik.variable} h-full`}
    >
      <div className="flex flex-col lg:flex-row w-full max-w-7xl mx-auto gap-8">
        {/* Sol Taraf - Ayarlar */}
        <div className="w-full lg:w-2/3">
          <div className="space-y-6 pr-4">
            {/* Font Family */}
            <div className="w-full">
              <h3 className="font-semibold text-primary mb-4">Font Family</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {FONT_OPTIONS.map((font) => (
                  <button
                    key={font.value}
                    onClick={() => setFontFamily({ value: font.value })}
                    className={`p-3 border rounded-lg transition-all ${
                      fontFamily === font.value
                        ? "border-primary bg-primary/10"
                        : "hover:border-zinc-700"
                    }`}
                  >
                    <div
                      style={{
                        fontFamily:
                          font.value === "Arial"
                            ? "Arial"
                            : `var(--font-${font.value})`,
                      }}
                    >
                      {font.value.charAt(0).toUpperCase() + font.value.slice(1)}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <hr className="w-full" />

            {/* Text Decoration */}
            <div className="w-full">
              <h3 className="font-semibold text-primary mb-4">
                Text Decoration
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                <div className="flex items-center gap-2">
                  <Switch
                    id="bold"
                    checked={isBold}
                    onCheckedChange={() => setIsBold(!isBold)}
                  />
                  <Label htmlFor="bold">Bold</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="outline"
                    checked={textOutline}
                    onCheckedChange={() => setTextOutline(!textOutline)}
                  />
                  <Label htmlFor="outline">Outline</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="shadow"
                    checked={textShadow}
                    onCheckedChange={() => setTextShadow(!textShadow)}
                  />
                  <Label htmlFor="shadow">Shadow</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="glow"
                    checked={textGlow}
                    onCheckedChange={() => setTextGlow(!textGlow)}
                  />
                  <Label htmlFor="glow">Glow</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="highlights"
                    checked={highlights}
                    onCheckedChange={() => setHighlights(!highlights)}
                  />
                  <Label htmlFor="highlights">Highlights</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="dynamic-highlights"
                    checked={dynamicHighlights}
                    onCheckedChange={setDynamicHighlights} 
                  />
                  <Label htmlFor="dynamic-highlights">Dynamic Highlights</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="oneWord"
                    checked={oneWord}
                    onCheckedChange={() => setOneWord(!oneWord)}
                  />
                  <Label htmlFor="oneWord">One Word at a Time</Label>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id="uppercase"
                    checked={isUppercase}
                    onCheckedChange={() => setIsUppercase(!isUppercase)}
                  />
                  <Label htmlFor="uppercase">Uppercase</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="lowercase"
                    checked={isLowercase}
                    onCheckedChange={() => setIsLowercase(!isLowercase)}
                  />
                  <Label htmlFor="lowercase">Lowercase</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="noCaptions"
                    checked={noCaptions}
                    onCheckedChange={() => setNoCaptions(!noCaptions)}
                  />
                  <Label htmlFor="noCaptions">No Captions</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="scale"
                    checked={textScale}
                    onCheckedChange={() => setTextScale(!textScale)}
                  />
                  <Label htmlFor="scale">Scale</Label>
                </div>
              </div>
            </div>

            <hr className="w-full" />

            {/* Text Placement */}
            <div className="w-full">
              <h3 className="font-semibold text-primary mb-4">
                Text Placement
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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
        </div>

        {/* Sağ Taraf - Preview */}
        <div
          className="w-full h-full lg:w-1/3 flex items-center justify-center"
        >
          <div className="w-full max-w-[350px]">
            <div className="w-full aspect-[9/16] border-4 border-zinc-800 rounded-[3rem] relative overflow-hidden bg-zinc-500">
              {/* İnce Çerçeve */}
              <div className="absolute inset-0 border border-zinc-800 rounded-[2.75rem]" />

              {/* İçerik */}
              <div className="absolute inset-0 flex flex-col">
                <div
                  className={`text-center text-xl p-4 
                    ${textOutline ? "text-shadow-outline" : ""} 
                    ${textShadow ? "text-shadow" : ""}
                    ${textScale ? "animate-scale" : ""}
                    ${
                      textPlacement === "top"
                        ? "mt-12"
                        : textPlacement === "bottom"
                        ? "mt-auto mb-8"
                        : "my-auto"
                    }`}
                  style={{
                    fontFamily:
                      fontFamily === "Arial"
                        ? "Arial"
                        : `var(--font-${fontFamily})`,
                    fontWeight: isBold ? "bold" : "normal",
                    color: "white",
                  }}
                >
                  {renderPreviewText()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
