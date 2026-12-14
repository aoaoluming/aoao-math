export function dog(name, cls = "") {
  const bingo = name === "bingo" || name === "chilli",
    dad = name === "dad";
  const base = bingo ? "#E8A45D" : dad ? "#527A97" : "#78B8D8",
    dark = bingo ? "#B96E39" : "#355E7A",
    light = bingo ? "#FFE3AF" : dad ? "#A9C7D5" : "#C2E4ED";
  return `<svg class="dog-art character-${name} ${cls}" viewBox="0 0 180 230" role="img" aria-label="${name === "chilli" ? "妈妈" : bingo ? "宾果" : dad ? "爸爸" : "布鲁伊"}"><g stroke="${dark}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="M41 182 Q12 191 18 158 Q31 178 47 164" fill="${base}"/><path class="dog-leg left" d="M49 179 L45 213 Q47 224 72 219 L77 177" fill="${base}"/><path class="dog-leg right" d="M105 177 L109 217 Q131 224 137 212 L129 176" fill="${base}"/><path class="dog-arm left" d="M47 111 Q23 127 24 153 Q33 161 43 143" fill="${base}"/><path class="dog-arm right" d="M132 113 Q155 125 156 151 Q147 162 137 145" fill="${base}"/><path class="dog-torso" d="${dad ? "M39 91 Q27 145 38 183 Q90 208 145 183 Q155 135 141 88Z" : "M43 91 Q39 131 43 178 Q88 199 138 177 L137 88Z"}" fill="${base}"/><path class="dog-belly" d="${dad ? "M51 140 Q92 117 128 143 L136 184 Q90 201 47 183Z" : "M57 140 Q92 116 121 143 L125 180 Q88 192 54 179Z"}" fill="${light}" stroke="none"/><path d="M44 54 L36 9 Q60 12 73 46 M107 46 Q125 12 145 9 L139 62" fill="${base}"/><path d="M46 41 L44 22 L61 43 M120 45 L137 22 L133 48" fill="${dark}" stroke="none"/><path d="M38 49 Q91 33 141 51 L144 119 Q137 139 91 139 Q45 136 37 115Z" fill="${base}"/><path d="M38 52 Q62 43 73 51 L72 88 Q52 104 37 94 M111 48 Q136 45 141 53 L144 98 Q123 99 112 85Z" fill="${dark}" stroke="none"/>${dad ? '<path d="M55 57Q70 48 84 56M96 56Q112 48 126 57" fill="none" stroke="#29485C" stroke-width="5" stroke-linecap="round"/>' : ""}<ellipse cx="73" cy="83" rx="17" ry="23" fill="white"/><ellipse cx="109" cy="83" rx="17" ry="23" fill="white"/><ellipse cx="78" cy="84" rx="7" ry="12" fill="#253A48" stroke="none"/><ellipse cx="104" cy="84" rx="7" ry="12" fill="#253A48" stroke="none"/><g fill="#fffcf0" stroke="none"><circle cx="76" cy="79" r="3.2"/><circle cx="102" cy="79" r="3.2"/></g><path d="M54 107 Q64 92 88 103 Q119 91 132 108 L128 122 Q88 145 54 122Z" fill="${light}" stroke="none"/><path d="M79 104C79 98 102 98 102 104Q91 123 79 104Z" fill="#253A48"/><path d="M84 104l5 -1" stroke="#a9c5d7" stroke-width="2"/><path class="dog-mouth" d="M72 120 Q91 135 111 119" fill="#6D4142" stroke="#253A48" stroke-width="2"/></g></svg>`;
}
export function rabbit() {
  return `<svg class="rabbit-art living-rabbit" viewBox="0 0 260 290" role="img" aria-label="月团团"><ellipse class="rabbit-shadow" cx="128" cy="271" rx="72" ry="12" fill="#51577b" opacity=".16"/><g stroke="#926f7b" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round">
  <ellipse class="bunny-tail" cx="198" cy="220" rx="22" ry="23" fill="url(#moon-fur) #fff5df"/><g class="bunny-body" data-pet-part="belly"><path d="M72 176Q48 225 78 259Q126 277 179 256Q205 222 178 177Z" fill="url(#moon-fur) #fff2d8"/><ellipse cx="128" cy="225" rx="41" ry="36" fill="#ffe9ca" stroke="none"/></g>
  <g class="bunny-foot left"><ellipse cx="85" cy="264" rx="29" ry="14" fill="url(#moon-fur) #fff5df"/></g><g class="bunny-foot right"><ellipse cx="171" cy="264" rx="29" ry="14" fill="url(#moon-fur) #fff5df"/></g>
  <g class="bunny-head" data-pet-part="face"><g class="bunny-ear left" data-pet-part="ear"><path d="M83 116Q48 58 66 20Q77 2 91 24Q111 60 108 111Z" fill="url(#moon-fur) #fff5df"/><path d="M87 92Q69 48 77 30Q91 47 95 96" fill="url(#moon-ear) #e5aeb0" stroke="none"/></g><g class="bunny-ear right" data-pet-part="ear"><path d="M142 110Q137 38 160 17Q177 5 185 29Q194 66 168 112Z" fill="url(#moon-fur) #fff5df"/><path d="M153 95Q153 43 166 30Q179 54 162 97" fill="url(#moon-ear) #e5aeb0" stroke="none"/></g>
  <path d="M55 134C58 101 90 90 129 90S199 101 203 134C217 173 191 199 129 199S41 173 55 134Z" fill="url(#moon-fur) #fff5df"/>
  <path d="M126 103A12 12 0 1 0 139 119A12 12 0 0 1 126 103" fill="url(#moon-gold)" stroke="#efa74c" stroke-width="1"/>
  <path d="M69 117Q78 104 99 101" fill="none" stroke="#fff" opacity=".83" stroke-width="5"/>
  <g class="bunny-eyes"><ellipse cx="93" cy="147" rx="10" ry="13" fill="url(#moon-iris)" stroke="#4f374c" stroke-width="1.3"/><ellipse cx="166" cy="147" rx="10" ry="13" fill="url(#moon-iris)" stroke="#4f374c" stroke-width="1.3"/><ellipse cx="90" cy="142" rx="3.6" ry="3.8" fill="#fff" stroke="none"/><ellipse cx="163" cy="142" rx="3.6" ry="3.8" fill="#fff" stroke="none"/><g fill="#ffe7ca" stroke="none"><circle cx="97" cy="152" r="1.8"/><circle cx="170" cy="152" r="1.8"/></g></g>
  <g class="bunny-smile-eyes" fill="none" stroke="#54546e" stroke-width="4" stroke-linecap="round"><path d="M84 146Q93 137 102 146M157 146Q166 137 175 146"/></g>
  <g class="bunny-cheeks" fill="url(#moon-blush)" stroke="none"><ellipse cx="75" cy="164" rx="20" ry="13"/><ellipse cx="184" cy="164" rx="20" ry="13"/></g>
  <path d="M124 159C123 155 137 155 136 159Q130 169 124 159Z" fill="#b96b75" stroke="none"/><path class="bunny-mouth" d="M130 164V170M117 171Q122 180 130 170Q138 180 143 171" fill="none" stroke-width="2.5"/><ellipse class="bunny-mouth-open" cx="130" cy="176" rx="9" ry="10" fill="#ac7c81" stroke="none"/>
  <g class="bunny-pet-glints" stroke="none" fill="#efd38a" pointer-events="none"><path d="M42 133l3 6 6 3-6 3-3 6-3-6-6-3 6-3zM217 118l3 5 5 3-5 2-3 5-2-5-5-2 5-3z"/></g>
  </g><g class="bunny-arm left" stroke="#926f7b" stroke-width="2.6" stroke-linecap="round"><path d="M73 197Q59 204 73 231Q89 239 94 222L88 200" fill="url(#moon-fur) #fff5df"/></g><g class="bunny-arm right" stroke="#926f7b" stroke-width="2.6" stroke-linecap="round"><path d="M179 197Q196 204 183 231Q168 239 163 222L167 200" fill="url(#moon-fur) #fff5df"/></g>
  <g class="held-carrot" stroke="none"><g class="carrot-leaves" fill="#88a573"><path d="M132 222Q110 207 121 199Q136 207 137 220Q132 193 145 196Q150 209 139 224Q156 204 163 214Q158 225 138 230Z"/></g><path class="carrot-root" d="M126 220Q145 215 150 231L130 264Q121 274 121 260Z" fill="#dc965b"/><path d="M128 234L139 238M125 245L132 248" stroke="#be7a48" stroke-width="3"/></g>
  </g></svg>`;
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
