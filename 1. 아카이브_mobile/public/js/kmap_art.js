/**
 * kmap_art.js — 지식의 대륙 펜 그림(12-02)
 * 옛 항해 지도 귀퉁이의 바다 괴물·보물처럼, 채우기 없이 펜 선 한 색(currentColor)으로 그린다.
 * 괴수: viewBox 0 0 80 60 / 보물: viewBox 0 0 40 40. 감싸는 <svg>는 kmap.js(_kmArtSVG)가 붙인다.
 * 새 괴수·보물을 더하면 catalog.json의 kind·glyph 이름과 scripts/tests/voyage.test.js 목록도 같이 늘릴 것.
 */
Object.assign(Mob, {
  _kmArt: {
    guardian: {
      /* 바다뱀 — 물결 위로 솟은 등 셋(기본 괴수) */
      serpent: `<path d="M6 42 C10 30 18 28 22 38 C24 44 28 44 30 38 C34 26 44 24 48 36 C50 42 54 42 56 36 C58 28 66 24 72 30"/>
        <path d="M72 30 C75 32 76 36 73 38 C70 40 68 37 70 34"/><circle cx="72.5" cy="30.5" r="1.1" fill="currentColor"/>
        <path d="M4 52 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0"/>`,
      /* 세이렌 — 바위에 앉은 반인반어 */
      siren: `<circle cx="32" cy="12" r="5"/><path d="M28 10 C23 16 23 24 21 30 M36 10 C39 15 38 20 40 24"/>
        <path d="M32 17 C29 24 31 32 37 36 C45 42 55 42 62 36"/><path d="M62 36 L70 30 M62 36 L70 42"/>
        <path d="M31 22 C36 25 40 23 43 19"/><path d="M14 52 C20 44 42 43 50 52"/>
        <path d="M4 56 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0"/>`,
      /* 크라켄 — 둥근 머리, 말린 다리 넷 */
      kraken: `<path d="M28 30 C26 14 54 14 52 30"/><circle cx="35" cy="26" r="1.6" fill="currentColor"/><circle cx="45" cy="26" r="1.6" fill="currentColor"/>
        <path d="M30 30 C24 38 14 36 12 44 C11 48 16 50 18 46"/><path d="M36 31 C34 42 26 46 28 52"/>
        <path d="M44 31 C46 42 54 46 52 52"/><path d="M50 30 C56 38 66 36 68 44 C69 48 64 50 62 46"/>
        <path d="M4 56 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0"/>`,
      /* 강철 거인 — 리벳 박힌 몸, 가슴의 톱니 */
      golem: `<rect x="30" y="6" width="20" height="14" rx="2"/><path d="M35 13h2 M43 13h2"/>
        <rect x="24" y="22" width="32" height="20" rx="3"/><circle cx="40" cy="32" r="5"/><path d="M40 25v2 M40 37v2 M33 32h2 M45 32h2"/>
        <path d="M24 26 L14 38 M56 26 L66 38"/><path d="M32 42 v10 M48 42 v10"/>
        <path d="M4 56 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0"/>`,
      /* 번개 뱀장어 — 물결치는 몸 위의 번개 */
      eel: `<path d="M6 40 C16 24 26 52 36 36 C46 20 56 48 66 32 C70 26 74 26 76 28"/><circle cx="72" cy="28" r="1.3" fill="currentColor"/>
        <path d="M42 4 L35 18 H42 L36 30"/><path d="M4 56 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0"/>`,
      /* 그리핀 — 독수리 머리와 날개, 사자 몸 */
      griffin: `<path d="M16 20 C16 13 24 11 27 16 L33 18 L27 21"/><circle cx="21" cy="16" r="1" fill="currentColor"/>
        <path d="M27 21 C30 32 44 35 55 30 C61 27 64 33 60 39"/><path d="M29 20 C33 7 49 3 58 9 C50 11 44 15 40 23"/>
        <path d="M33 33 L31 46 M50 33 L52 46"/><path d="M60 39 C66 43 71 40 73 35"/><path d="M8 50 H72"/>`,
      /* 스핑크스 — 머릿수건 쓴 얼굴, 엎드린 사자 몸 */
      sphinx: `<path d="M15 28 L18 11 H30 L33 28"/><path d="M21 17 h6 M22 22 h4"/>
        <path d="M30 30 C40 26 56 26 64 32 L66 42 H22 L24 32"/><path d="M22 42 H12"/><path d="M8 48 H72"/>`,
      /* 히드라 — 머리 셋 */
      hydra: `<path d="M40 14 C30 14 26 24 30 30 M40 14 C50 14 54 24 50 30"/>
        <path d="M30 30 C22 32 18 26 14 20 M36 32 C32 40 24 40 20 46 M44 32 C48 40 56 40 60 46 M50 30 C58 32 62 26 66 20"/>
        <circle cx="14" cy="18" r="3"/><circle cx="66" cy="18" r="3"/><circle cx="40" cy="12" r="3"/>
        <path d="M4 54 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0"/>`,
    },
    relic: {
      laurel: `<path d="M20 34 C10 30 6 20 9 8"/><path d="M20 34 C30 30 34 20 31 8"/>
        <path d="M9 14 c3 0 5 -2 5 -5 M8 21 c3 0 6 -1 6 -4 M10 28 c3 -1 6 -2 6 -5 M31 14 c-3 0 -5 -2 -5 -5 M32 21 c-3 0 -6 -1 -6 -4 M30 28 c-3 -1 -6 -2 -6 -5"/>`,
      crown: `<path d="M8 29 L10 13 L16 21 L20 9 L24 21 L30 13 L32 29 Z"/><path d="M8 33 H32"/><circle cx="20" cy="25" r="1.6"/>`,
      lily: `<path d="M20 4 C14 12 14 20 20 26 C26 20 26 12 20 4 Z"/><path d="M18 24 C10 26 4 20 8 14 C12 16 14 20 18 24"/>
        <path d="M22 24 C30 26 36 20 32 14 C28 16 26 20 22 24"/><path d="M12 28 H28 M20 26 V36"/>`,
      scroll: `<path d="M10 9 h18 a3 3 0 0 1 0 6 h-18 a3 3 0 0 1 0 -6 z"/><path d="M12 15 v17 h18 v-17"/><path d="M16 21 h10 M16 26 h8"/>`,
      coin: `<circle cx="20" cy="20" r="13"/><circle cx="20" cy="20" r="9"/><path d="M16 17 h8 M16 23 h8 M20 14 v12"/>`,
      compass: `<circle cx="20" cy="20" r="14"/><path d="M20 8 L23 20 L20 32 L17 20 Z"/><path d="M7 20 h3 M30 20 h3"/>`,
      seal: `<circle cx="20" cy="17" r="10"/><path d="M20 11 l2 4 h4 l-3 3 l1 4 l-4 -2 l-4 2 l1 -4 l-3 -3 h4 z"/><path d="M15 25 L12 36 L17 33 L20 36 M25 25 L28 36 L23 33"/>`,
      lamp: `<path d="M10 30 C10 22 30 22 30 30 Z"/><path d="M20 22 C16 16 22 12 20 6 C24 10 26 16 20 22"/><path d="M8 30 H32"/>`,
      key: `<circle cx="13" cy="20" r="6"/><path d="M19 20 H34 M28 20 v5 M32 20 v4"/>`,
      anchor: `<circle cx="20" cy="8" r="3"/><path d="M20 11 V34 M12 16 H28 M8 26 C8 32 14 34 20 34 C26 34 32 32 32 26"/>`,
      vase: `<path d="M15 6 H25 M16 6 C16 10 12 12 12 20 C12 28 15 32 17 34 H23 C25 32 28 28 28 20 C28 12 24 10 24 6"/><path d="M15 20 C18 17 22 23 25 20"/>`,
      bell: `<path d="M20 5 V8 M12 28 C12 16 14 9 20 9 C26 9 28 16 28 28 Z"/><path d="M9 28 H31"/><circle cx="20" cy="32" r="2"/><path d="M23 14 C25 16 25 20 24 24"/>`,
      flag: `<path d="M10 5 V36"/><path d="M10 7 H32 V23 H10"/><circle cx="21" cy="15" r="4"/><path d="M17 15 C19 13 23 17 25 15"/>`,
      gear: `<circle cx="20" cy="20" r="10"/><circle cx="20" cy="20" r="4"/><path d="M20 5 v5 M20 30 v5 M5 20 h5 M30 20 h5 M9.4 9.4 l3.5 3.5 M27.1 27.1 l3.5 3.5 M30.6 9.4 l-3.5 3.5 M12.9 27.1 l-3.5 3.5"/>`,
      bulb: `<path d="M14 24 C10 20 10 12 14 8 C17 5 23 5 26 8 C30 12 30 20 26 24 C24 26 24 28 24 30 H16 C16 28 16 26 14 24 Z"/><path d="M16 33 H24 M17 36 H23"/><path d="M16.5 18 l2 4 l1.5 -4 l1.5 4 l2 -4"/>`,
      flask: `<path d="M16 5 H24 M17 5 V15 L8 32 C7 34 8 36 11 36 H29 C32 36 33 34 32 32 L23 15 V5"/><path d="M12 26 H28"/><circle cx="18" cy="31" r="1.2"/><circle cx="23" cy="29" r="1"/>`,
      rose: `<circle cx="20" cy="15" r="4"/><path d="M20 11 C13 7 8 14 12 19 C9 24 16 28 20 23 C24 28 31 24 28 19 C32 14 27 7 20 11"/><path d="M20 23 V36 M20 30 C16 28 13 30 12 32"/>`,
      antenna: `<path d="M20 15 V36 M13 36 H27"/><path d="M20 22 L14 36 M20 22 L26 36 M16.5 29 H23.5"/><circle cx="20" cy="12" r="2.4"/><path d="M14 7 C11 10 11 14 14 17 M26 7 C29 10 29 14 26 17 M10 4 C5 9 5 15 10 20 M30 4 C35 9 35 15 30 20"/>`,
      stethoscope: `<path d="M10 5 H14 M26 5 H30"/><path d="M12 5 V13 C12 19 15.5 22 20 22 C24.5 22 28 19 28 13 V5"/><path d="M20 22 V27 C20 32 23.5 34.5 27.2 32.8"/><circle cx="30" cy="30" r="4"/><circle cx="30" cy="30" r="1.3"/>`,
      prism: `<path d="M20 7 L33 31 H7 Z"/><path d="M3 22 L13.5 19 H26.5"/><path d="M26.5 19 L37 13.5 M26.5 19 L37 19.5 M26.5 19 L37 25.5"/>`,
      bearing: `<circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="13"/><circle cx="20" cy="20" r="9"/><circle cx="20" cy="20" r="5"/><circle cx="31" cy="20" r="1.9"/><circle cx="27.78" cy="27.78" r="1.9"/><circle cx="20" cy="31" r="1.9"/><circle cx="12.22" cy="27.78" r="1.9"/><circle cx="9" cy="20" r="1.9"/><circle cx="12.22" cy="12.22" r="1.9"/><circle cx="20" cy="9" r="1.9"/><circle cx="27.78" cy="12.22" r="1.9"/>`,
      palette: `<path d="M20 6 C29.5 6 36 11.5 36 18.5 C36 23 32.5 24.5 29.5 23.5 C26.5 22.5 24.5 24.5 25.5 27.5 C26.5 31 24 34 19.5 34 C11 34 4.5 28 4.5 20 C4.5 12 11 6 20 6 Z"/><circle cx="12.5" cy="15" r="2.3"/><circle cx="19.5" cy="11" r="2.3"/><circle cx="27" cy="13" r="2.3"/><circle cx="11.5" cy="23" r="2.3"/><circle cx="18.5" cy="27" r="2.6"/>`,
      frame: `<rect x="6" y="7" width="28" height="26" rx="1.5"/><rect x="11" y="12" width="18" height="16" rx="0.5"/><path d="M16 7 L20 3 L24 7"/>`,
      scale: `<path d="M20 5 V33 M12 34 H28 M7 11 H33"/><path d="M7 11 L3 22 H11 Z M33 11 L29 22 H37 Z"/><circle cx="20" cy="5" r="1.6"/>`,
      receipt: `<path d="M9 4 H31 V36 L27.5 33.5 L24 36 L20 33.5 L16 36 L12.5 33.5 L9 36 Z"/><path d="M14 12 H26 M14 18 H26 M14 24 H21"/>`,
    },
  },
});
