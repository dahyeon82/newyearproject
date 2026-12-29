import type { Theme } from "./types"

/** 일간 순서(갑~계). 번호 5개마다 주제가 하나다. */
export const themes: Theme[] = [
  { keyword: "표현", oneLine: "표현한 만큼 기회가 돌아오는 해" },
  { keyword: "즐거움", oneLine: "좋아하는 일이 꽃을 피우는 해" },
  { keyword: "함께", oneLine: "함께라서 더 멀리 가는 해" },
  { keyword: "나다움", oneLine: "나다운 빛이 또렷해지는 해" },
  { keyword: "성장", oneLine: "배운 것이 단단한 힘이 되는 해" },
  { keyword: "믿음", oneLine: "내 마음의 소리를 믿어보는 해" },
  { keyword: "인정", oneLine: "믿음직한 이름을 얻는 해" },
  { keyword: "극복", oneLine: "한 겹 더 단단하게 빛나는 해" },
  { keyword: "성취", oneLine: "꾸준함이 결실로 돌아오는 해" },
  { keyword: "행운", oneLine: "뜻밖의 기회가 문을 두드리는 해" },
]

/** 목, 화, 토, 금, 수 순서 */
export const powers = ["시작", "열정", "위로", "용기", "소망"]
