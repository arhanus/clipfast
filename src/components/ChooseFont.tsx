import { useFont } from "@/lib/store";
import { Switch } from "@/components/ui/switch";
import { Label } from "./ui/label";
import localFont from "next/font/local";
import { useState, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

interface FontOption {
  value: string;
}

const FONT_OPTIONS: FontOption[] = [
  { value: "LuckiestGuy" },
  { value: "Anton" },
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
    { path: "../../fonts/Roboto-Black.ttf", weight: "900" },
  ],
  variable: "--font-Roboto",
});

const Poppins = localFont({
  src: [
    { path: "../../fonts/Poppins-Regular.ttf", weight: "400" },
    { path: "../../fonts/Poppins-Black.ttf", weight: "900" },
  ],
  variable: "--font-Poppins",
});

const Montserrat = localFont({
  src: [
    { path: "../../fonts/Montserrat-Regular.ttf", weight: "400" },
    { path: "../../fonts/Montserrat-Black.ttf", weight: "900" },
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

const LuckiestGuy = localFont({
  src: [
    { path: "../../fonts/LuckiestGuy-Regular.ttf", weight: "900" },
  ],
  variable: "--font-LuckiestGuy",
});

const Anton = localFont({
  src: [
    { path: "../../fonts/Anton-Regular.ttf", weight: "900" },
  ],
  variable: "--font-Anton",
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
  const fontSize = useFont((state) => state.fontSize);
  const setFontSize = useFont((state) => state.setFontSize);
  const textColor = useFont((state) => state.textColor);
  const setTextColor = useFont((state) => state.setTextColor);
  const highlightColor = useFont((state) => state.highlightColor);
  const setHighlightColor = useFont((state) => state.setHighlightColor);
  const shadowColor = useFont((state) => state.shadowColor);
  const setShadowColor = useFont((state) => state.setShadowColor);
  const outlineColor = useFont((state) => state.outlineColor);
  const setOutlineColor = useFont((state) => state.setOutlineColor);
  const glowColor = useFont((state) => state.glowColor);
  const setGlowColor = useFont((state) => state.setGlowColor);

  const [currentText, setCurrentText] = useState(0);
  const [highlightIndex, setHighlightIndex] = useState(0);
  
  useEffect(() => {
    // Dinamik CSS sınıfları oluştur
    const styleElement = document.createElement('style');
    styleElement.innerHTML = `
      .custom-text-shadow {
        text-shadow: 0 1px 10px ${shadowColor};
      }
      .custom-text-outline {
        text-shadow: -1.5px -1.5px 0 ${outlineColor}, 
                     1.5px -1.5px 0 ${outlineColor}, 
                     -1.5px 1.5px 0 ${outlineColor}, 
                     1.5px 1.5px 0 ${outlineColor};
      }
      .custom-text-glow {
        text-shadow: 0 0 15px ${glowColor}, 
                     0 0 30px ${glowColor}, 
                     0 0 45px ${glowColor}, 
                     0 0 60px ${glowColor};
      }
    `;
    document.head.appendChild(styleElement);
    
    return () => {
      document.head.removeChild(styleElement);
    };
  }, [shadowColor, outlineColor, glowColor]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentText(prev => prev === 0 ? 1 : 0);
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (dynamicHighlights) {
      const interval = setInterval(() => {
        setHighlightIndex(prev => (prev + 1) % 4);
      }, 300);

      return () => clearInterval(interval);
    }
  }, [dynamicHighlights]);

  const renderPreviewText = () => {
    if (noCaptions) return null;

    const texts = oneWord ? 
      ["The", "Quick", "Brown", "Fox", "Jumps", "Over", "The", "Lazy", "Dog"] : // Tek kelimelik metinler
      [
        <>
          <div>
            The{" "}
            <span className={`${(highlights || (dynamicHighlights && highlightIndex === 0)) ? "" : ""}`}
                 style={{color: (highlights || (dynamicHighlights && highlightIndex === 0)) ? highlightColor : textColor}}>
              quick
            </span>{" "}
            <span className={`${dynamicHighlights && highlightIndex === 1 ? "" : ""}`}
                 style={{color: dynamicHighlights && highlightIndex === 1 ? highlightColor : textColor}}>
              brown
            </span>{" "}
            <span className={`${dynamicHighlights && highlightIndex === 2 ? "" : ""}`}
                 style={{color: dynamicHighlights && highlightIndex === 2 ? highlightColor : textColor}}>
              fox
            </span>
          </div>
        </>,
        <>
          <div>
            <span className={`${dynamicHighlights && highlightIndex === 0 ? "" : ""}`}
                 style={{color: dynamicHighlights && highlightIndex === 0 ? highlightColor : textColor}}>
              jumps
            </span>{" "}
            <span className={`${dynamicHighlights && highlightIndex === 1 ? "" : ""}`}
                 style={{color: dynamicHighlights && highlightIndex === 1 ? highlightColor : textColor}}>
              over
            </span>{" "}
            <span className={`${dynamicHighlights && highlightIndex === 2 ? "" : ""}`}
                 style={{color: dynamicHighlights && highlightIndex === 2 ? highlightColor : textColor}}>
              the
            </span>{" "}
            <span className={`${(highlights || (dynamicHighlights && highlightIndex === 3)) ? "" : ""}`}
                 style={{color: (highlights || (dynamicHighlights && highlightIndex === 3)) ? highlightColor : textColor}}>
              lazy
            </span>{" "}
            <span className={`${dynamicHighlights && highlightIndex === 4 ? "" : ""}`}
                 style={{color: dynamicHighlights && highlightIndex === 4 ? highlightColor : textColor}}>
              dog
            </span>
          </div>
        </>
      ];

    if (isUppercase) {
      return typeof texts[currentText] === "string" ? (
        (texts[currentText] as string).toUpperCase()
      ) : (
        <span style={{ textTransform: "uppercase" }}>{texts[currentText]}</span>
      );
    }
    if (isLowercase) {
      return typeof texts[currentText] === "string" ? (
        (texts[currentText] as string).toLowerCase()
      ) : (
        <span style={{ textTransform: "lowercase" }}>{texts[currentText]}</span>
      );
    }
  
    return texts[currentText];
  };

  return (
    <div
      className={`${LuckiestGuy.variable} ${Anton.variable} ${Gabarito.variable} ${JosefinSans.variable} ${Roboto.variable} ${Poppins.variable} ${Montserrat.variable} ${Rubik.variable} h-full`}
    >
      <div className="flex flex-col lg:flex-row w-full max-w-7xl mx-auto gap-4 p-4 mt-4 mb-4 bg-sidebar rounded-md border">
        {/* Sol Taraf - Ayarlar */}
        <div className="w-full max-h-[55vh] overflow-y-auto">
          <div className="space-y-4 pr-4">
            {/* Font Family */}
            <div className="w-full">
              <h3 className="font-semibold text-primary mb-2">Font Family</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {FONT_OPTIONS.map((font) => (
                  <button
                    key={font.value}
                    onClick={() => setFontFamily({ value: font.value })}
                    className={`p-3 border rounded-lg transition-all dark:bg-muted dark:border-zinc-700 ${
                      fontFamily === font.value
                        ? "border-primary bg-primary/30"
                        : "dark:hover:border-zinc-700 hover:border-zinc-400"
                    }`}
                  >
                    <div
                      style={{
                        fontFamily: `var(--font-${font.value})`,
                        fontWeight: ["LuckiestGuy", "Anton"].includes(font.value) ? "400" : "700"
                      }}
                    >
                      {font.value}
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <hr className="w-full" />

            {/* Text Appearance */}
            <div className="w-full">
              <h3 className="font-semibold text-primary mb-2">Text Appearance</h3>
              <div className="flex flex-col gap-4 bg-white dark:bg-muted border dark:border-zinc-700 rounded-lg p-4">
                {/* Font Size Slider */}
                <div className="space-y-2 w-full">
                  <Label htmlFor="font-size">Font Size: {fontSize}px</Label>
                  <Slider
                    id="font-size"
                    min={12}
                    max={36}
                    step={1}
                    value={[fontSize]}
                    onValueChange={(value) => setFontSize(value[0])}
                  />
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 w-full gap-4">
                  {/* Text Color Picker */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-10 h-10 p-0">
                            <div 
                              className="w-full h-full rounded" 
                              style={{ backgroundColor: textColor }}
                            />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64">
                          <div className="space-y-2">
                            <div className="grid grid-cols-5 gap-2">
                              {["#FFFFFF", "#000000", "#FF0000", "#00FF00", "#0000FF", 
                                "#FFFF00", "#FF00FF", "#00FFFF", "#FFA500", "#800080"].map((color) => (
                                <Button
                                  key={color}
                                  variant="outline"
                                  className="w-8 h-8 p-0"
                                  onClick={() => setTextColor(color)}
                                >
                                  <div 
                                    className="w-full h-full rounded" 
                                    style={{ backgroundColor: color }}
                                  />
                                </Button>
                              ))}
                            </div>
                            <div className="flex items-center gap-2">
                              <Input
                                id="text-color-input"
                                value={textColor}
                                onChange={(e) => setTextColor(e.target.value)}
                                className="h-8"
                              />
                              <Label htmlFor="text-color-input">HEX</Label>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                      <Label>Text Color</Label>
                    </div>
                  </div>
                  
                  {/* Highlight Color Picker */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-10 h-10 p-0">
                            <div 
                              className="w-full h-full rounded" 
                              style={{ backgroundColor: highlightColor }}
                            />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64">
                          <div className="space-y-2">
                            <div className="grid grid-cols-5 gap-2">
                              {["#FFCC00", "#FF6600", "#FF3366", "#33CC33", "#3366FF", 
                                "#CC33FF", "#00CCFF", "#CCFF00", "#FF9900", "#66FFCC"].map((color) => (
                                <Button
                                  key={color}
                                  variant="outline"
                                  className="w-8 h-8 p-0"
                                  onClick={() => setHighlightColor(color)}
                                >
                                  <div 
                                    className="w-full h-full rounded" 
                                    style={{ backgroundColor: color }}
                                  />
                                </Button>
                              ))}
                            </div>
                            <div className="flex items-center gap-2">
                              <Input
                                id="highlight-color-input"
                                value={highlightColor}
                                onChange={(e) => setHighlightColor(e.target.value)}
                                className="h-8"
                              />
                              <Label htmlFor="highlight-color-input">HEX</Label>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                      <Label>Highlight Color</Label>
                    </div>
                  </div>
                
                  {/* Shadow Color Picker */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-10 h-10 p-0">
                            <div 
                              className="w-full h-full rounded" 
                              style={{ backgroundColor: shadowColor }}
                            />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64">
                          <div className="space-y-2">
                            <div className="grid grid-cols-5 gap-2">
                              {["#000000", "#333333", "#555555", "#777777", "#999999", 
                                "#0000FF", "#FF0000", "#00FF00", "#800080", "#FFA500"].map((color) => (
                                <Button
                                  key={color}
                                  variant="outline"
                                  className="w-8 h-8 p-0"
                                  onClick={() => setShadowColor(color)}
                                >
                                  <div 
                                    className="w-full h-full rounded" 
                                    style={{ backgroundColor: color }}
                                  />
                                </Button>
                              ))}
                            </div>
                            <div className="flex items-center gap-2">
                              <Input
                                id="shadow-color-input"
                                value={shadowColor}
                                onChange={(e) => setShadowColor(e.target.value)}
                                className="h-8"
                              />
                              <Label htmlFor="shadow-color-input">HEX</Label>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                      <Label>Shadow Color</Label>
                    </div>
                  </div>
                  
                  {/* Outline Color Picker */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-10 h-10 p-0">
                            <div 
                              className="w-full h-full rounded" 
                              style={{ backgroundColor: outlineColor }}
                            />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64">
                          <div className="space-y-2">
                            <div className="grid grid-cols-5 gap-2">
                              {["#000000", "#333333", "#555555", "#777777", "#999999", 
                                "#0000FF", "#FF0000", "#00FF00", "#800080", "#FFA500"].map((color) => (
                                <Button
                                  key={color}
                                  variant="outline"
                                  className="w-8 h-8 p-0"
                                  onClick={() => setOutlineColor(color)}
                                >
                                  <div 
                                    className="w-full h-full rounded" 
                                    style={{ backgroundColor: color }}
                                  />
                                </Button>
                              ))}
                            </div>
                            <div className="flex items-center gap-2">
                              <Input
                                id="outline-color-input"
                                value={outlineColor}
                                onChange={(e) => setOutlineColor(e.target.value)}
                                className="h-8"
                              />
                              <Label htmlFor="outline-color-input">HEX</Label>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                      <Label>Outline Color</Label>
                    </div>
                  </div>
                
                  {/* Glow Color Picker */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-10 h-10 p-0">
                            <div 
                              className="w-full h-full rounded" 
                              style={{ backgroundColor: glowColor }}
                            />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64">
                          <div className="space-y-2">
                            <div className="grid grid-cols-5 gap-2">
                              {["#FFFFFF", "#00FFFF", "#FF00FF", "#FFFF00", "#FFA500", 
                                "#FF0000", "#00FF00", "#0000FF", "#FF6600", "#66FFCC"].map((color) => (
                                <Button
                                  key={color}
                                  variant="outline"
                                  className="w-8 h-8 p-0"
                                  onClick={() => setGlowColor(color)}
                                >
                                  <div 
                                    className="w-full h-full rounded" 
                                    style={{ backgroundColor: color }}
                                  />
                                </Button>
                              ))}
                            </div>
                            <div className="flex items-center gap-2">
                              <Input
                                id="glow-color-input"
                                value={glowColor}
                                onChange={(e) => setGlowColor(e.target.value)}
                                className="h-8"
                              />
                              <Label htmlFor="glow-color-input">HEX</Label>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                      <Label>Glow Color</Label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <hr className="w-full" />

            {/* Text Decoration */}
            <div className="w-full ">
              <h3 className="font-semibold text-primary mb-2">Text Decoration</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 bg-white dark:bg-muted border dark:border-zinc-700 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <Switch
                    id="bold"
                    checked={isBold}
                    onCheckedChange={() => setIsBold(!isBold)}
                    className="border dark:border-zinc-700"
                    disabled={fontFamily === "LuckiestGuy" || fontFamily === "Anton"}
                  />
                  <Label htmlFor="bold">Bold</Label>
                </div>
               

                <div className="flex items-center gap-2">
                  <Switch
                    id="uppercase"
                    checked={isUppercase}
                    onCheckedChange={() => setIsUppercase(!isUppercase)}
                    className="border dark:border-zinc-700"
                  />
                  <Label htmlFor="uppercase">Uppercase</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="lowercase"
                    checked={isLowercase}
                    onCheckedChange={() => setIsLowercase(!isLowercase)}
                    className="border dark:border-zinc-700"
                  />
                  <Label htmlFor="lowercase">Lowercase</Label>
                </div>
                 
                <div className="flex items-center gap-2">
                  <Switch
                    id="oneWord"
                    checked={oneWord}
                    onCheckedChange={() => setOneWord(!oneWord)}
                    className="border dark:border-zinc-700"
                  />
                  <Label htmlFor="oneWord">One Word at a Time</Label>
                </div>
                
                <div className="flex items-center gap-2">
                  <Switch
                    id="noCaptions"
                    checked={noCaptions}
                    onCheckedChange={() => setNoCaptions(!noCaptions)}
                    className="border dark:border-zinc-700"
                  />
                  <Label htmlFor="noCaptions">No Captions</Label>
                </div>
              </div>
            </div>

            
            <hr className="w-full" />
            
            {/* Text Effects */}
            <div className="w-full">
              <h3 className="font-semibold text-primary mb-2">Text Effects</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-white dark:bg-muted border dark:border-zinc-700 rounded-lg p-4">
                {/* Shadow */}
                <div className="flex items-center gap-2">
                  <Switch
                    id="shadow"
                    checked={textShadow}
                    onCheckedChange={() => setTextShadow(!textShadow)}
                    className="border dark:border-zinc-700"
                  />
                  <Label htmlFor="shadow">Shadow</Label>
                </div>
                
                {/* Outline */}
                <div className="flex items-center gap-2">
                  <Switch
                    id="outline"
                    checked={textOutline}
                    onCheckedChange={() => setTextOutline(!textOutline)}
                    className="border dark:border-zinc-700"
                  />
                  <Label htmlFor="outline">Outline</Label>
                </div>
                
                {/* Glow */}
                <div className="flex items-center gap-2">
                  <Switch
                    id="glow"
                    checked={textGlow}
                    onCheckedChange={() => setTextGlow(!textGlow)}
                    className="border dark:border-zinc-700"
                  />
                  <Label htmlFor="glow">Glow</Label>
                </div>
                
                {/* Highlights - Text Decoration'dan taşındı */}
                <div className="flex items-center gap-2">
                  <Switch
                    id="highlights"
                    checked={highlights}
                    onCheckedChange={() => setHighlights(!highlights)}
                    className="border dark:border-zinc-700"
                  />
                  <Label htmlFor="highlights">Highlights</Label>
                </div>
                
                {/* Dynamic Highlights - Text Decoration'dan taşındı */}
                <div className="flex items-center gap-2">
                  <Switch
                    id="dynamic-highlights"
                    checked={dynamicHighlights}
                    onCheckedChange={() => setDynamicHighlights(!dynamicHighlights)}
                    className="border dark:border-zinc-700"
                  />
                  <Label htmlFor="dynamic-highlights">Dynamic Highlights</Label>
                </div>
                
                {/* Scale - Text Decoration'dan taşındı */}
                <div className="flex items-center gap-2">
                  <Switch
                    id="scale"
                    checked={textScale}
                    onCheckedChange={() => setTextScale(!textScale)}
                    className="border dark:border-zinc-700"
                  />
                  <Label htmlFor="scale">Scale</Label>
                </div>
              </div>
            </div>
            <hr className="w-full" />

            {/* Text Placement */}
            <div className="w-full">
              <h3 className="font-semibold text-primary mb-2">Text Placement</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {TEXT_PLACEMENTS.map((placement) => (
                  <button
                    key={placement.value}
                    onClick={() => setTextPlacement(placement.value)}
                    className={`p-3 border rounded-lg transition-all dark:bg-muted dark:border-zinc-700 bg-white dark:bg-zinc-800 ${
                      textPlacement === placement.value
                        ? "border-primary bg-primary/10"
                        : "dark:hover:border-zinc-700 hover:border-zinc-400"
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
        <div className="w-full h-full lg:w-1/3 flex flex-col items-center justify-center">
          <div className="w-full max-w-[250px]">
            <div className="w-full aspect-[9/16] border-2 border-zinc-800 dark:border-zinc-700 rounded-[1.75rem] relative overflow-hidden">
              {/* İnce Çerçeve */}
              <div className="absolute inset-0 border border-zinc-800 dark:border-zinc-700 rounded-[1rem]" />

              {/* İçerik */}
              <div className="absolute inset-0 flex flex-col">
                {/* Video arka planda */}
                <video
                  autoPlay
                  loop
                  playsInline
                  className="rounded-[1rem] w-full h-full object-cover absolute top-0 left-0 z-10"
                >
                  <source 
                    src="https://storage.googleapis.com/clipfast/gameplays/previews/output.mp4" 
                    type="video/mp4" 
                  />
                  Your browser does not support the video tag.
                </video>

                {/* Text önde */}
                <div
                  className={`relative z-10 text-center text-lg p-4 
                    ${textOutline ? "custom-text-outline" : ""} 
                    ${textShadow ? "custom-text-shadow" : ""}
                    ${textGlow ? "custom-text-glow" : ""}
                    ${textScale ? "animate-scale" : ""}
                    ${
                      textPlacement === "top"
                        ? "mt-12"
                        : textPlacement === "bottom"
                        ? "mt-auto mb-8"
                        : "my-auto"
                    }`}
                  style={{
                    fontFamily: `var(--font-${fontFamily})`,
                    fontWeight: isBold ? "bold" : "normal",
                    color: textColor,
                    fontSize: `${fontSize}px`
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
