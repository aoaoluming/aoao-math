export function dog(name, cls = "") {
  const bingo = name === "bingo",
    dad = name === "dad";
  const base = bingo ? "#E8A45D" : dad ? "#638FAE" : "#78B8D8",
    dark = bingo ? "#B96E39" : "#355E7A",
    light = bingo ? "#FFE3AF" : "#C2E4ED";
  return `<svg class="dog-art ${cls}" viewBox="0 0 180 230" role="img" aria-label="${bingo ? "宾果" : dad ? "爸爸" : "布鲁伊"}"><g stroke="${dark}" stroke-width="3" stroke-linejoin="round"><path d="M41 182 Q12 191 18 158 Q31 178 47 164" fill="${base}"/><path d="M49 179 L45 213 Q47 224 72 219 L77 177 M105 177 L109 217 Q131 224 137 212 L129 176" fill="${base}"/><path d="M47 111 Q23 127 24 153 Q33 161 43 143 M132 113 Q155 125 156 151 Q147 162 137 145" fill="${base}"/><path d="M43 91 Q39 131 43 178 Q88 199 138 177 L137 88Z" fill="${base}"/><path d="M57 140 Q92 116 121 143 L125 180 Q88 192 54 179Z" fill="${light}" stroke="none"/><path d="M44 54 L36 9 Q60 12 73 46 M107 46 Q125 12 145 9 L139 62" fill="${base}"/><path d="M46 41 L44 22 L61 43 M120 45 L137 22 L133 48" fill="${dark}" stroke="none"/><path d="M38 49 Q91 33 141 51 L144 119 Q137 139 91 139 Q45 136 37 115Z" fill="${base}"/><path d="M38 52 Q62 43 73 51 L72 88 Q52 104 37 94 M111 48 Q136 45 141 53 L144 98 Q123 99 112 85Z" fill="${dark}" stroke="none"/><ellipse cx="73" cy="83" rx="17" ry="23" fill="white"/><ellipse cx="109" cy="83" rx="17" ry="23" fill="white"/><ellipse cx="78" cy="84" rx="7" ry="12" fill="#253A48" stroke="none"/><ellipse cx="104" cy="84" rx="7" ry="12" fill="#253A48" stroke="none"/><path d="M54 107 Q64 92 88 103 Q119 91 132 108 L128 122 Q88 145 54 122Z" fill="${light}" stroke="none"/><path d="M79 103 Q90 96 102 103 L97 113 L85 113Z" fill="#253A48"/><path class="dog-mouth" d="M72 120 Q91 135 111 119" fill="#6D4142" stroke="#253A48" stroke-width="2"/></g></svg>`;
}
export function rabbit() {
  return `<svg class="rabbit-art" viewBox="0 0 240 260" role="img" aria-label="月团团"><g stroke="#6C6C9C" stroke-width="3.5" stroke-linejoin="round"><path d="M71 106 Q47 27 72 19 Q98 16 99 102" fill="#FFF6DF"/><path d="M133 102 Q138 12 163 22 Q184 28 177 61 Q169 73 156 65 L155 105" fill="#FFF6DF"/><path d="M76 85 Q63 38 75 34 Q86 37 87 85 M145 85 Q151 36 161 35 Q169 42 159 51 L153 85" fill="#EBA5A1" stroke="none"/><ellipse cx="179" cy="196" rx="25" ry="23" fill="#FFF6DF"/><path d="M65 164 Q53 223 77 236 L158 236 Q183 207 166 164" fill="#FFF6DF"/><ellipse cx="78" cy="234" rx="27" ry="14" fill="#FFF6DF"/><ellipse cx="154" cy="234" rx="27" ry="14" fill="#FFF6DF"/><path d="M53 120 Q56 84 116 86 Q177 82 184 128 L184 158 Q174 187 117 188 Q57 186 49 158Z" fill="#FFF6DF"/><path d="M119 98 A13 13 0 1 0 133 115 A13 13 0 0 1 119 98" fill="#F2CA69" stroke="none"/><ellipse cx="88" cy="140" rx="7" ry="11" fill="#414465" stroke="none"/><ellipse cx="146" cy="140" rx="7" ry="11" fill="#414465" stroke="none"/><ellipse cx="72" cy="157" rx="13" ry="8" fill="#EEACA4" stroke="none"/><ellipse cx="164" cy="157" rx="13" ry="8" fill="#EEACA4" stroke="none"/><path d="M112 151 L121 151 L117 157Z" fill="#CA8B8F" stroke="none"/><path d="M105 163 Q111 171 117 162 Q123 171 130 163" fill="none" stroke-width="2.5"/><path d="M67 196 Q79 217 91 199 M146 199 Q157 215 169 194" fill="#FFF6DF"/></g></svg>`;
}
export const character = (name, extra = "") =>
  `<div class="sprite ${name} ${extra}">${name === "rabbit" ? rabbit() : dog(name)}</div>`;
export function storyProp(id) {
  if (id === 1)
    return '<div class="picnic-rug"><div class="picnic-plate"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="picnic-basket"></div></div>';
  if (id === 2)
    return '<div class="toy-bus"><i></i><i></i><i></i><b></b><b></b></div>';
  return '<div class="story-hat"><i></i><i></i><i></i></div>';
}
