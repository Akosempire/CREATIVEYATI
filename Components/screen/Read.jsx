// text that lights up line by line as it is scrolled through. an inline
// gradient runs along wrapped lines as if they were one, so nothing is split
// into pieces: it copies, translates and reads aloud as normal text.
// ScreenMotion moves --p from 0 to 1; without it the text is simply lit.
// for text on black only: the resting grey is #767676, which passes there.
// timed: plays once when the page opens, for text that is on screen from the start.
export default function Read({ children, timed = false }) {
  return <span data-read={timed ? "timed" : ""}>{children}</span>;
}
