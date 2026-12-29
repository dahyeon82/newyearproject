import { cn } from "@/lib/utils"

const sheep = (eyes = "o   o", mouth = "v") => [
  "   ,-~-~-~-~-~-.   ",
  "  (             )  ",
  "@@(  .-------.  )@@",
  `@ (  | ${eyes} |  ) @`,
  `   ( |   ${mouth}   | )   `,
  "    `-\\_____/-'    ",
  "       || ||       ",
].join("\n");

export function AsciiSheep({
  eyes,
  mouth,
  className,
}: {
  eyes?: string
  mouth?: string
  className?: string
}) {
  return (
    <pre aria-hidden="true" className={cn("ascii", className)}>
      {sheep(eyes, mouth)}
    </pre>
  )
}
