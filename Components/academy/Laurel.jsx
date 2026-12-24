// one half of a laurel wreath, drawn from a short list of leaves. mirrored in css.
const LEAVES = [[17, 6, -20], [10, 13, -62], [17, 17, 18], [6, 25, -48], [14, 28, 34], [5, 38, -30], [13, 40, 52], [8, 51, -8], [16, 51, 68], [15, 61, 20]];

export default function Laurel({ flip = false }) {
  return <svg className={`ac-laurel${flip ? " is-flipped" : ""}`} viewBox="0 0 26 68" width="26" height="68" aria-hidden="true">
    <path d="M19 3C9 16 5 36 20 65" fill="none" stroke="currentColor" strokeWidth="1" />
    {LEAVES.map(([x, y, turn]) => <path key={`${x}-${y}`} d="M0-5.6C3-2.6 3 2.6 0 5.6C-3 2.6-3-2.6 0-5.6Z" transform={`translate(${x} ${y}) rotate(${turn})`} fill="currentColor" />)}
  </svg>;
}
