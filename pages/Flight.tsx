// Original block lettering. The cut corners repeat the diagonal on the deck markings.
const letters = [
  "M0 0H52Q88 0 88 34V66Q88 100 52 100H0ZM31 25V75H45Q57 75 57 63V37Q57 25 45 25Z",
  "M0 0H77V24H30V38H70V61H30V76H77V100H0Z",
  "M0 0H34L50 68L67 0H99L70 100H29Z",
  "M85 32H54Q54 21 42 21Q31 21 31 28Q31 34 45 37L60 40Q87 45 87 68Q87 102 43 102Q0 102 0 67H31Q31 80 45 80Q56 80 56 73Q56 67 42 64L27 61Q1 55 1 32Q1 -2 44 -2Q85 -2 85 32Z",
  "M0 0H87V27H59V100H28V27H0Z",
  "M0 100L31 0H72L103 100H70L66 84H36L32 100ZM41 62H61L51 24Z",
  "M92 35H60Q59 23 47 23Q31 23 31 44V57Q31 79 48 79Q62 79 63 65H46V45H93V100H73L70 91Q61 102 41 102Q0 102 0 53V46Q0 -2 48 -2Q89 -2 92 35Z",
  "M0 0H77V24H30V38H70V61H30V76H77V100H0Z",
];
const offsets = [0, 94, 173, 273, 365, 436, 540, 640];
export function Title() {
  return (
    <svg
      className="title"
      viewBox="-4 -5 750 124"
      role="img"
      aria-label="DevStage"
    >
      <defs>
        <g id="type" fillRule="evenodd">
          {letters.map((d, i) => (
            <path d={d} key={i} transform={"translate(" + offsets[i] + " 0)"} />
          ))}
        </g>
      </defs>
      <g transform="translate(23 0) skewX(-11)">
        {[12, 10, 8, 6, 4, 2, 0].map((y) => (
          <use
            key={y}
            href="#type"
            y={y}
            x={y * 0.23}
            fill={y === 0 ? "#fffdf0" : y > 8 ? "#112f69" : "#81bdfa"}
            stroke={y ? "#153773" : "none"}
            strokeWidth={y > 8 ? 4 : 1}
          />
        ))}
      </g>
    </svg>
  );
}
export function Plane({ reverse = false }: { reverse?: boolean }) {
  return (
    <svg
      className={"plane " + (reverse ? "right" : "left")}
      viewBox="0 0 366 168"
      aria-hidden
    >
      <path
        d="M-10 138C57 172 165 125 135 87C108 52 77 128 163 114C221 104 222 74 279 58"
        stroke="#fff"
        strokeWidth="2.3"
        strokeDasharray="8 9"
        strokeLinecap="round"
        opacity=".85"
        fill="none"
      />
      <g transform="translate(264 25) rotate(-13 42 31)">
        <path d="M0 5L98 0L17 28Z" fill="#fff4d9" />
        <path d="M17 28L98 0L24 50Z" fill="#9ab3d4" />
        <path d="M24 50L29 31L98 0Z" fill="#506293" />
        <path d="M29 31L98 0L63 62Z" fill="#fffdf7" />
      </g>
    </svg>
  );
}
