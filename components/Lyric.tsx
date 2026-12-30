// 잘난체의 글자 폭(em). 한글 1, 띄어쓰기 0.25, 영문과 기호는 0.6쯤이다.
const lineWidth = (line: string) =>
  [...line].reduce((sum, c) => sum + (c === " " ? 0.25 : /[가-힣]/.test(c) ? 1 : 0.6), 0)

// 가장 긴 한글 가사 줄이 한 줄에 들어가는 폭. 이보다 긴 줄만 글자를 더 줄인다.
const BASE_WIDTH = 14.8

/** 화면에서 가장 강조하는 가사. 줄은 데이터의 \n에서만 나눈다. */
export function Lyric({ text }: { text: string }) {
  return (
    <div className="@container w-full">
      <p className="font-display leading-snug">
        {text.split("\n").map((line) => (
          <span
            key={line}
            className="block"
            style={{ fontSize: `min(28px, calc(100cqw / ${Math.max(BASE_WIDTH, lineWidth(line)).toFixed(2)}))` }}
          >
            {line}
          </span>
        ))}
      </p>
    </div>
  )
}
