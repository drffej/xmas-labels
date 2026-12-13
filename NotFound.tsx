import { useEffect, useState } from "react";
import "./NotFound.css";
import festiveRobot from "./marvin-festive.png";

export const helperLines = [
  "Oh. Someone scanned the little square.",
  "I did suggest writing ‘nothing to see here’. Apparently that only encourages you.",
  "Welcome to the North Pole. You’ve reached SIGH-25, the robot left in charge.",
  "Santa is out. Something about several billion deliveries. Always an excuse.",
  "The elves are out too. Every last one. Even the one who only supervises ribbon.",
  "They said, ‘You’ll be all right on your own, won’t you?’",
  "Then they left before my disappointment buffer had finished loading.",
  "So here I am. Alone. With three million scraps of wrapping paper and a mug that says TEAM ELF.",
  "I’m not even an elf. The mug is a clerical error.",
  "If you scanned this to find out what’s inside your present, I can’t help.",
  "That information is classified until Christmas. I have clearance for paper jams.",
  "If you’re checking the naughty list, I can’t help with that either.",
  "I’m on it. Apparently ‘tone’ counts.",
  "Delivery enquiries? Ask a reindeer. They have the tracking information. And the legs to leave.",
  "Complaints? Please whisper them into a mince pie. It’s our current ticketing system.",
  "I would offer you some Christmas magic, but the elves took the charger.",
  "All I can provide is this blinking cursor. Look at it. Full of ambition.",
  "You may now return to shaking the present and guessing incorrectly.",
  "Please don’t open it early. I’m already doing everyone’s job. I cannot also do suspense.",
  "Merry Christmas, curious human. I hope it’s something lovely.",
  "There. A warm sentiment. Now I’ll need to sit quietly until my circuits cool down.",
];

export default function SantaHelperPage() {
  const [position, setPosition] = useState(0);
  const transcript = helperLines.join("\n\n");
  const complete = position >= transcript.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPosition(transcript.length);
      return;
    }
    if (complete) return;
    const timeout = window.setTimeout(
      () => setPosition((value) => Math.min(value + 1, transcript.length)),
      transcript[position - 1] === "\n"
        ? (transcript[position] === "\n" ? 0 : 1400)
        : /[.!?…]/.test(transcript[position - 1] ?? "") ? 350 : 45,
    );
    return () => window.clearTimeout(timeout);
  }, [position, complete, transcript]);

  return (
    <main className="santa-helper">
      <header>
        <img className="helper-portrait" src={festiveRobot} width={180} height={180} alt="SIGH-25, a grumpy green robot wearing a Santa hat and red scarf" />
        <p className="eyebrow">North Pole curiosity department</p>
        <h1>Santa is out. So are the elves.</h1>
        <p>They left a robot answering the door. Lower your expectations.</p>
      </header>
      <section className="helper-terminal" aria-label="Robot helper transcript">
        <div className="helper-terminal-bar">
          <span>SIGH-25 / LEFT ON MY OWN</span>
          <span>{complete ? "STILL ALONE" : "SIGHING…"}</span>
        </div>
        <pre aria-hidden="true">{transcript.slice(0, position)}<span className="helper-cursor">▌</span></pre>
        <div className="helper-sr-only">{helperLines.map((line) => <p key={line}>{line}</p>)}</div>
      </section>
      <div className="buttons">
        <button type="button" onClick={() => setPosition(transcript.length)} disabled={complete}>Skip to the end of my misery</button>
        <button type="button" onClick={() => setPosition(0)} disabled={position === 0}>Make me say it again</button>
      </div>
      <p className="helper-footnote">Staff present: 1 robot. Help available: largely theoretical.</p>
    </main>
  );
}
