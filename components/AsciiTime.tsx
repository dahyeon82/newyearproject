const GLYPHS: Record<string, string[]> = {
  "0": ["#####", "#   #", "#   #", "#   #", "#####"],
  "1": [" # ", "## ", " # ", " # ", "###"],
  "2": ["#####", "    #", "#####", "#    ", "#####"],
  "3": ["#####", "    #", "#####", "    #", "#####"],
  "4": ["#   #", "#   #", "#####", "    #", "    #"],
  "5": ["#####", "#    ", "#####", "    #", "#####"],
  "6": ["#####", "#    ", "#####", "#   #", "#####"],
  "7": ["#####", "    #", "    #", "    #", "    #"],
  "8": ["#####", "#   #", "#####", "#   #", "#####"],
  "9": ["#####", "#   #", "#####", "    #", "#####"],
  ":": ["   ", " # ", "   ", " # ", "   "],
};
const bigTime = (t: string) =>
  [0, 1, 2, 3, 4].map((r) => [...t].map((c) => GLYPHS[c][r]).join(" ")).join("\n");

export function AsciiTime({ time, label }: { time: string; label: string }) {
  return (
    <div className="@container w-full">
      <pre role="img" aria-label={label} className="ascii ascii-time">
        {bigTime(time)}
      </pre>
    </div>
  )
}
