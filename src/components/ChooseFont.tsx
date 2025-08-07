import { useFont } from "@/lib/store";
import { Switch } from "@/components/ui/switch";
import { Label } from "./ui/label";
import localFont from "next/font/local";
import { useState, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/store";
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
  const pathname = usePathname()
  const isAutoCaptions = pathname.includes("auto-captions")
  const [currentText, setCurrentText] = useState(0);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const username = useAuth((state) => state.user?.name)?.toLowerCase().replace(" ", "").slice(0, 10)
  
  // OneWord için kelime listesi
  const oneWordTexts = ["Did", "You", "Know", "Napoleon", "Was", "Not", "Short", "It", "Was", "Because", "Different", "Measures", "Of", "Height", "Were", "Used", "At", "The", "Time"];
  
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
      .animate-scale {
        animation: scaleEffect 0.2s ease-out;
        transform-origin: center center;
      }
      @keyframes scaleEffect {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
      }
    `;
    document.head.appendChild(styleElement);
    
    return () => {
      document.head.removeChild(styleElement);
    };
  }, [shadowColor, outlineColor, glowColor]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (oneWord) {
        // OneWord modunda tüm kelimeler arasında döngü
        setCurrentText(prev => (prev + 1) % oneWordTexts.length);
      } else {
        // Normal modda 4 kelime grubu arasında döngü
        setCurrentText(prev => (prev + 1) % 4);
      }
    }, oneWord ? 300 : 1500); // OneWord modunda daha hızlı geçiş

    return () => clearInterval(interval);
  }, [oneWord, oneWordTexts.length]);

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

    if (oneWord) {
      // OneWord modunda sadece tek kelime göster
      const currentWord = oneWordTexts[currentText];
      
      if (isUppercase) {
        return currentWord.toUpperCase();
      }
      if (isLowercase) {
        return currentWord.toLowerCase();
      }
      
      return currentWord;
    }

    // Normal mod - cümleler
    const texts = [
      <>
        <div>
          <span className={`${(highlights || (dynamicHighlights && highlightIndex === 0)) ? "" : ""}`}
               style={{color: (highlights || (dynamicHighlights && highlightIndex === 0)) ? highlightColor : textColor}}>
            Did
          </span>{" "}
          <span className={`${(highlights || (dynamicHighlights && highlightIndex === 0)) ? "" : ""}`}
               style={{color: (highlights || (dynamicHighlights && highlightIndex === 0)) ? highlightColor : textColor}}>
            you
          </span>{" "}
          <span className={`${dynamicHighlights && highlightIndex === 1 ? "" : ""}`}
               style={{color: dynamicHighlights && highlightIndex === 1 ? highlightColor : textColor}}>
            know
          </span>
        </div>
      </>,
      <>
        <div>
          <span className={`${dynamicHighlights && highlightIndex === 0 ? "" : ""}`}
               style={{color: dynamicHighlights && highlightIndex === 0 ? highlightColor : textColor}}>
            Napoleon
          </span>{" "}
          <span className={`${dynamicHighlights && highlightIndex === 0 ? "" : ""}`}
               style={{color: dynamicHighlights && highlightIndex === 0 ? highlightColor : textColor}}>
            was
          </span>{" "}
          <span className={`${(highlights || (dynamicHighlights && highlightIndex === 1)) ? "" : ""}`}
               style={{color: (highlights || (dynamicHighlights && highlightIndex === 1)) ? highlightColor : textColor}}>
            not
          </span>{" "}
          <span className={`${(highlights || (dynamicHighlights && highlightIndex === 1)) ? "" : ""}`}
               style={{color: (highlights || (dynamicHighlights && highlightIndex === 1)) ? highlightColor : textColor}}>
            short
          </span>
        </div>
      </>,
      <>
      <div>
        <span className={`${dynamicHighlights && highlightIndex === 0 ? "" : ""}`}
             style={{color: dynamicHighlights && highlightIndex === 0 ? highlightColor : textColor}}>
          they
        </span>{" "}
        <span className={`${(highlights || (dynamicHighlights && highlightIndex === 1)) ? "" : ""}`}
             style={{color: (highlights || (dynamicHighlights && highlightIndex === 1)) ? highlightColor : textColor}}>
          were
        </span>{" "}
        <span className={`${(highlights || (dynamicHighlights && highlightIndex === 2)) ? "" : ""}`}
             style={{color: (highlights || (dynamicHighlights && highlightIndex === 2)) ? highlightColor : textColor}}>
          using
        </span>
      </div>
    </>,
      <>
        <div>
          <span className={`${dynamicHighlights && highlightIndex === 0 ? "" : ""}`}
               style={{color: dynamicHighlights && highlightIndex === 0 ? highlightColor : textColor}}>
            different
          </span>{" "}
          <span className={`${(highlights || (dynamicHighlights && highlightIndex === 1)) ? "" : ""}`}
               style={{color: (highlights || (dynamicHighlights && highlightIndex === 1)) ? highlightColor : textColor}}>
            measures
          </span>
        </div>
      </>,
      <>
        <div>
          <span className={`${(highlights || (dynamicHighlights && highlightIndex === 0)) ? "" : ""}`}
               style={{color: (highlights || (dynamicHighlights && highlightIndex === 0)) ? highlightColor : textColor}}>
            back
          </span>{" "}
          <span className={`${(highlights || (dynamicHighlights && highlightIndex === 0)) ? "" : ""}`}
               style={{color: (highlights || (dynamicHighlights && highlightIndex === 0)) ? highlightColor : textColor}}>
            then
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
      <div className="flex flex-col lg:flex-row w-full max-w-7xl mx-auto gap-4 p-4 mb-4 bg-sidebar rounded-md border">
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
                    onClick={() => {
                      setFontFamily({ value: font.value });
                      // LuckiestGuy seçildiğinde isBold false, diğer fontlar için true
                      if (font.value === "LuckiestGuy") {
                        setIsBold(false);
                      } else {
                        setIsBold(true);
                      }
                    }}
                    className={`p-3 border rounded-lg transition-all ${
                      fontFamily === font.value
                        ? "border-primary bg-primary/10"
                        : "hover:border-zinc-700"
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
              <div className="flex flex-col gap-4">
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
            <div className="w-full">
              <h3 className="font-semibold text-primary mb-2">Text Decoration</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                <div className="flex items-center gap-2">
                  <Switch
                    id="bold"
                    checked={isBold}
                    onCheckedChange={() => setIsBold(!isBold)}
                    disabled={fontFamily === "LuckiestGuy" || fontFamily === "Anton"}
                  />
                  <Label htmlFor="bold">Bold</Label>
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
                    id="oneWord"
                    checked={oneWord}
                    onCheckedChange={() => setOneWord(!oneWord)}
                  />
                  <Label htmlFor="oneWord">One Word at a Time</Label>
                </div>
                {!isAutoCaptions && (
                <div className="flex items-center gap-2">
                  <Switch
                    id="noCaptions"
                    checked={noCaptions}
                    onCheckedChange={() => setNoCaptions(!noCaptions)}
                  />
                  <Label htmlFor="noCaptions">No Captions</Label>
                </div>
                )}
              </div>
            </div>

            
            <hr className="w-full" />
            
            {/* Text Effects */}
            <div className="w-full">
              <h3 className="font-semibold text-primary mb-2">Text Effects</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {/* Shadow */}
                <div className="flex items-center gap-2">
                  <Switch
                    id="shadow"
                    checked={textShadow}
                    onCheckedChange={() => setTextShadow(!textShadow)}
                  />
                  <Label htmlFor="shadow">Shadow</Label>
                </div>
                
                {/* Outline */}
                <div className="flex items-center gap-2">
                  <Switch
                    id="outline"
                    checked={textOutline}
                    onCheckedChange={() => setTextOutline(!textOutline)}
                  />
                  <Label htmlFor="outline">Outline</Label>
                </div>
                
                {/* Glow */}
                <div className="flex items-center gap-2">
                  <Switch
                    id="glow"
                    checked={textGlow}
                    onCheckedChange={() => setTextGlow(!textGlow)}
                  />
                  <Label htmlFor="glow">Glow</Label>
                </div>
                
                {/* Highlights - Text Decoration'dan taşındı */}
                <div className="flex items-center gap-2">
                  <Switch
                    id="highlights"
                    checked={highlights}
                    onCheckedChange={() => setHighlights(!highlights)}
                  />
                  <Label htmlFor="highlights">Highlights</Label>
                </div>
                
                {/* Dynamic Highlights - Text Decoration'dan taşındı */}
                <div className="flex items-center gap-2">
                  <Switch
                    id="dynamic-highlights"
                    checked={dynamicHighlights}
                    onCheckedChange={() => setDynamicHighlights(!dynamicHighlights)}
                  />
                  <Label htmlFor="dynamic-highlights">Dynamic Highlights</Label>
                </div>
                
                {/* Scale - Text Decoration'dan taşındı */}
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
              <h3 className="font-semibold text-primary mb-2">Text Placement</h3>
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
        <div className="w-full h-full lg:w-1/3 flex flex-col items-center justify-center">
          <div className="w-full max-w-[250px]">
            <div className="relative">
              {/* Phone Mockup */}
              <div className="relative w-64 h-[480px] bg-[hsl(24,9.8%,10%)] border rounded-[2.5rem] p-3 shadow-2xl">
                
                {/* Volume Buttons - Left Side */}
                <div className="absolute left-[-8px] top-[120px] flex flex-col gap-2">
                  {/* Volume Up */}
                  <div className="w-[6px] h-[35px] bg-[hsl(24,9.8%,8%)] rounded-l-lg border-l border-zinc-700"></div>
                  {/* Volume Down */}
                  <div className="w-[6px] h-[35px] bg-[hsl(24,9.8%,8%)] rounded-l-lg border-l border-zinc-700"></div>
                </div>
                
                {/* Mute Switch - Left Side */}
                <div className="absolute left-[-6px] top-[80px]">
                  <div className="w-[4px] h-[20px] bg-[hsl(24,9.8%,8%)] rounded-l-md border-l border-zinc-700"></div>
                </div>
                
                {/* Power Button - Right Side */}
                <div className="absolute right-[-8px] top-[120px]">
                  <div className="w-[6px] h-[45px] bg-[hsl(24,9.8%,8%)] rounded-r-lg border-r border-zinc-700"></div>
                </div>
                
                {/* Screen */}
                <div className="w-full h-full bg-black rounded-[2rem] overflow-hidden relative">
                  {/* Video Content Area */}
                  <div className="absolute inset-0">
                    {/* Simulated Video Content */}
                    <div className="absolute inset-0 rounded-[2rem] overflow-hidden">
                      <video
                        autoPlay
                        loop
                        playsInline
                        className="w-full h-full object-cover"
                      >
                        <source 
                          src="/videos/preview.mp4" 
                          type="video/mp4" 
                        />
                        Your browser does not support the video tag.
                      </video>
                    </div>
                    
                    {/* Social Media UI Elements */}
                    <div className="absolute right-4 top-1/2 transform -translate-y-1/2 space-y-6 z-20">
                      {/* Like Button */}
                      <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm animate-bounce">
                        <svg className="w-4 h-4 text-red-400" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                        </svg>
                      </div>
                      
                      {/* Comment Button */}
                      <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </div>
                      
                      {/* Share Button */}
                      <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                        </svg>
                      </div>
                    </div>

                    {/* Text önde */}
                    <div
                      className={`absolute z-30 w-full text-center text-lg
                        ${
                          textPlacement === "top"
                            ? "top-16 left-0 right-0"
                            : textPlacement === "bottom"
                            ? "bottom-16 left-0 right-0"
                            : "top-1/2 left-0 right-0"
                        }`}
                      style={{
                        transform: textPlacement === "center" ? "translateY(-50%)" : "none"
                      }}
                    >
                      <div
                        key={textScale ? currentText : undefined}
                        className={`w-full text-center
                          ${textOutline ? "custom-text-outline" : ""} 
                          ${textShadow ? "custom-text-shadow" : ""}
                          ${textGlow ? "custom-text-glow" : ""}
                          ${textScale ? "animate-scale" : ""}`}
                        style={{
                          fontFamily: `var(--font-${fontFamily})`,
                          fontWeight: isBold ? "bold" : "normal",
                          color: textColor,
                          fontSize: `${fontSize}px`,
                          padding: "0 1rem"
                        }}
                      >
                        {renderPreviewText()}
                      </div>
                    </div>
                    
                    {/* Bottom Caption Area */}
                    <div className="absolute bottom-6 left-4 right-16 z-20">
                      <div className="text-white text-sm font-semibold mb-1">@{username}</div>
                      <div className="text-white/80 text-xs">Font preview in action! 🎬 #ClipFast</div>
                    </div>
                  </div>
                </div>
                
                {/* Phone Details */}
                <div className="absolute top-6 left-1/2 transform -translate-x-1/2 w-20 h-4 bg-black rounded-full border border-zinc-800"></div>
                <div className="absolute bottom-5 left-1/2 transform -translate-x-1/2 w-32 h-[5px] bg-zinc-100 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}