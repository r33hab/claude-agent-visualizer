// Silhouettes and accessories match the eight seats in the 3D scene.
export function Portrait({ seat: i }: { seat: number }) {
  const skin = [
    "#eda373",
    "#a65b3d",
    "#ffc598",
    "#d48754",
    "#ffce9a",
    "#884531",
    "#eda678",
    "#ba6745",
  ][i];
  const hair = [
    "#362435",
    "#311d24",
    "#943819",
    "#241c2b",
    "#dc8a2e",
    "#301c24",
    "#492820",
    "#242238",
  ][i];
  const shirt = [
    "#7952ce",
    "#237cc5",
    "#d9513c",
    "#218365",
    "#d87d1b",
    "#c9386a",
    "#276369",
    "#535ecb",
  ][i];
  const glasses = [0, 2, 5, 7].includes(i);
  return (
    <svg viewBox="0 0 48 48" className="portrait" aria-hidden="true">
      <path d="M7 48Q8 35 24 35T41 48" fill={shirt} />
      <rect x="19" y="31" width="10" height="10" rx="5" fill={skin} />
      {(i === 0 || i === 5) && <circle cx="21" cy="9" r="9" fill={hair} />}
      <rect
        x="8"
        y="6"
        width="32"
        height={i === 2 || i === 4 ? 34 : 26}
        rx={i === 2 || i === 4 ? 9 : 14}
        fill={hair}
      />
      <rect x="11" y="11" width="26" height="26" rx="12" fill={skin} />
      <path
        d="M9 22Q9 6 24 6T39 22L34 19L31 13Q26 19 13 20L11 24Z"
        fill={hair}
      />
      {(i === 1 || i === 5) &&
        [0, 1, 2, 3, 4].map((j) => (
          <circle
            key={j}
            cx={11 + j * 6.3}
            cy={13 - Math.sin(j * 0.8) * 3}
            r="5.4"
            fill={hair}
          />
        ))}
      {i === 7 && (
        <g fill={shirt}>
          <circle cx="24" cy="5" r="5" />
          <path d="M7 16Q8 5 24 5T41 16V19H7Z" />
          <rect x="6" y="15" width="36" height="5" rx="2" fill="#686fea" />
        </g>
      )}
      {!glasses && (
        <path
          d="M6 24C5 0 43 0 42 24"
          stroke="#22232b"
          strokeWidth="2.5"
          fill="none"
        />
      )}
      {[0, 1].map((s) => (
        <g key={s} transform={s ? "translate(48 0) scale(-1 1)" : ""}>
          <circle cx="11" cy="26" r="3" fill={skin} />
          <ellipse cx="18.4" cy="25" rx="1.4" ry="2" fill="#211d20" />
          {glasses ? (
            <circle
              cx="18"
              cy="25"
              r="5.4"
              fill="none"
              stroke={i === 2 ? "#99531b" : "#252333"}
              strokeWidth="1.8"
            />
          ) : (
            <rect
              x="4"
              y="20"
              width="8"
              height="12"
              rx="4"
              stroke="#272832"
              strokeWidth="1.5"
              fill={shirt}
            />
          )}
        </g>
      ))}
      {glasses && <path d="M22 24h4" stroke="#28242c" strokeWidth="1.8" />}
      <path
        d="M21 31q3 2 6 0"
        fill="none"
        stroke="#783d33"
        strokeLinecap="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}
