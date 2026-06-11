import type { ReactNode } from "react";
import Link from "next/link";

export default function GuidePage() {
  return (
    <article className="space-y-8 pb-12 text-gray-800">
      <header className="space-y-2">
        <h1 className="font-serif text-4xl font-bold text-gray-900">How to Write Commentary</h1>
        <p className="text-gray-500">A short guide to the move this app is training. Read it once. Drill it forever.</p>
      </header>

      <Section title="The basic shape">
        <p>Every paragraph of literary analysis has two kinds of sentences. You have to know which is which.</p>
        <ul className="space-y-2">
          <li><span className="font-bold text-blue-700">CD (Concrete Detail):</span> the evidence. A quote, a fact, a moment from the text. It's what happened.</li>
          <li><span className="font-bold text-green-700">CM (Commentary):</span> your thought about why the CD matters. It's what it means.</li>
        </ul>
        <p>The Jane Schaffer rule: for every 1 sentence of CD, write 2 sentences of CM. Most students do the opposite. They keep stacking quotes and forget to think.</p>
      </Section>

      <Section title="The jump that commentary makes">
        <p>Commentary is a movement from one place to another. You start at what the quote says, and you end at why it matters.</p>
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-5">
          <p className="font-serif text-lg italic text-gray-800">
            "The woods are lovely, dark and deep, / But I have promises to keep."
          </p>
          <p className="mt-2 text-sm text-gray-500">— Robert Frost</p>
        </div>
        <Compare
          bad="The narrator likes the woods but he has things to do, so he keeps going."
          badLabel="Restating (not commentary)"
          good={`The word "lovely" turns the woods into a temptation, not a threat. Frost makes giving up sound beautiful, which is why the speaker has to push past it.`}
          goodLabel="Commentary"
        />
        <p>The bad version just translates the quote into other words. The good one picks a specific word ("lovely") and uses it to make a claim about what the poem is doing.</p>
      </Section>

      <Section title="The three things you're being graded on">
        <Rubric name="Distinction" short="Did you analyze, or did you restate?" long="A paraphrase is not commentary, even an elegant one. Commentary makes a claim the quote does not literally make. If your sentence is just the quote in different words, you fail Distinction." />
        <Rubric name="Insight Level" short="Surface or thematic?" long={`Level 1 stays on the surface: "He is tired and has work to do." Level 2 connects the quote to a bigger human idea: mortality, duty, the pull of giving up, the cost of ambition. Level 2 is what real essays need.`} />
        <Rubric name="Connectivity" short="Did you grab onto specific words?" long={`Strong commentary points at the language. "The word lovely is doing the work here" is a connectivity move. Vague commentary floats. It could be about any quote.`} />
      </Section>

      <Section title="How the coach actually grades you">
        <p>You should know what is happening behind the score. The point is not to game the rubric. It is to see whether the coach is responding to your thinking or just matching surface patterns.</p>

        <h3 className="font-serif text-xl font-semibold text-gray-900">The interpretive baseline</h3>
        <p>Before you ever write anything, every quote in the bank has been read closely on its own terms. Each one carries four notes:</p>
        <ul className="space-y-1.5 text-sm">
          <li><span className="font-semibold">Obvious reading</span> — the paraphrase most students will land on.</li>
          <li><span className="font-semibold">Subtle reading</span> — the move the quote actually rewards.</li>
          <li><span className="font-semibold">Key language</span> — 2 to 4 specific words or phrases that matter.</li>
          <li><span className="font-semibold">Common traps</span> — named misreadings to watch for on this specific quote.</li>
        </ul>
        <p>The coach grades you <em>against this baseline</em>, not against a generic rubric. If your commentary tracks the subtle reading, that is real analysis. If it sits on the obvious reading or falls into one of the named traps, that is pattern matching. You can see the exact baseline the coach used under "How this was graded" on any result.</p>

        <h3 className="font-serif text-xl font-semibold text-gray-900">Where you landed on the gradient</h3>
        <p>Every grade comes with a gradient placement: <Mono>obvious</Mono>, <Mono>between</Mono>, or <Mono>subtle</Mono>. This is the single most useful field. A perfect Distinction can still land at "obvious" — that means you wrote a clean non-paraphrase that still misses the move. The goal is to push from "between" to "subtle."</p>

        <h3 className="font-serif text-xl font-semibold text-gray-900">Telling the coach your intent</h3>
        <p>Under the commentary box is an optional "tell the coach what you were trying to argue" field. Use it. With no intent, the coach has to reverse-engineer your point from phrasing — which is the literal pattern-matching failure mode. With intent, it can say "you tried to argue X, you landed on Y, here is the gap."</p>
        <p>You will not be graded down for being wrong about your own intent. The grade is on whether the commentary executes it.</p>

        <h3 className="font-serif text-xl font-semibold text-gray-900">Two feedback modes</h3>
        <p>When the coach hands back a score, you get one of two shapes — not both. This is deliberate. The thing you needed when your commentary was weak is not the thing you need when it was strong.</p>
        <ModeBlock name="Critique mode" when="Distinction fails, OR insight is L1, OR connectivity is 0–1." shows="What didn't work (quoting your own phrases back), a model exemplar that echoes the subtle reading, and one specific move to try next time." />
        <ModeBlock name="Push mode" when="Distinction passes AND insight is L2 AND connectivity is 2 or 3." shows='A single "next move" sentence that extends your own insight one level further. No exemplar. You already did real analysis — the coach will not pretend you need a model.' />

        <h3 className="font-serif text-xl font-semibold text-gray-900">The follow-up exchange</h3>
        <p>After any grade you get one reply. Use it if the coach missed your intent, misread your claim, or assigned a trap that does not actually fit. The coach will either concede specifically — naming what it got wrong — or push back specifically, citing the baseline. One exchange only. The goal is honesty about its limits, not a chat loop.</p>

        <h3 className="font-serif text-xl font-semibold text-gray-900">What the scores actually mean</h3>
        <ul className="space-y-1.5 text-sm">
          <li><span className="font-semibold">Distinction</span> is pass or fail. It only passes if your claim is not a literal restatement AND it points at evidence in the quote.</li>
          <li><span className="font-semibold">Insight Level</span> is 1 (surface, plot, paraphrase) or 2 (a larger human idea: mortality, ambition, identity, power, language, perception, etc.).</li>
          <li><span className="font-semibold">Connectivity</span> is 0–3. 0 ignores the quote; 1 is vague; 2 is anchored in a general image; 3 names a specific word and uses it.</li>
        </ul>
        <p>A score of <Mono>pass / L2 / 3</Mono> earns push mode. Anything else lands you in critique mode. Pitfall tags (summary, circular, ungrounded, moralizing, absolute_claim) are content judgments. The <Mono>this_shows_that</Mono> tag is a style flag only — it never changes your score.</p>

        <h3 className="font-serif text-xl font-semibold text-gray-900">Pattern matching vs. real analysis</h3>
        <Compare
          bad={`"The author is saying that bad things happen but people get stronger." — Lands at "obvious," fails distinction, tags as summary. Could be about almost any resilience quote.`}
          badLabel="Pattern matching"
          good={`"By saying strong AT the broken places, Hemingway makes the wound the load-bearing part. Strength is not recovery but scar tissue replacing original tissue." — Lands at "subtle," names a specific phrase, makes a claim the quote does not literally state.`}
          goodLabel="Real analysis"
        />
      </Section>

      <Section title="A simple template that works">
        <p>Use this when you're stuck. It's not the only way, but it's a reliable way to get to Level 2:</p>
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-5 font-mono text-sm leading-relaxed text-gray-700">
          <p>The word "____" makes [X] sound like [Y].</p>
          <p>This means the author is doing [Z], which matters because [bigger idea].</p>
        </div>
        <p>The first sentence forces you to pick a specific word. The second forces you to climb from that word to a thematic claim. You can throw the template away once it becomes a habit.</p>
      </Section>

      <Section title="Phrases to avoid">
        <p>These phrases make graders flinch. They almost always signal that you're about to write filler.</p>
        <ul className="space-y-2">
          <li><Bad phrase="This shows that..." /> Replace with a real verb. The author <em>equates</em>, <em>undercuts</em>, <em>dramatizes</em>, <em>refuses</em>, <em>warns</em>, <em>mocks</em>.</li>
          <li><Bad phrase="The author is trying to say..." /> Cut the hedge. The author IS saying something. State it.</li>
          <li><Bad phrase="In conclusion, this proves that..." /> You don't need to announce that you're concluding. Just conclude.</li>
          <li><Bad phrase="This quote is important because..." /> Importance isn't a property of quotes. Say what the quote does instead.</li>
        </ul>
      </Section>

      <Section title="The bigger picture">
        <p>Most students fail writing not because they can't think, but because they can't tell the difference between summary and analysis. Once you can hear the difference, you can write the difference. That's the whole point of this drill.</p>
        <p>Read a quote. Write a claim about what it means. Anchor that claim in a specific word. Connect it to something bigger than the quote itself. Do that 50 times and you will write a different kind of essay.</p>
      </Section>

      <div className="flex gap-3 pt-2">
        <Link href="/" className="inline-flex items-center rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700">
          Start drilling
        </Link>
        <Link href="/review" className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
          See your trend
        </Link>
      </div>
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="font-serif text-2xl font-semibold text-gray-900">{title}</h2>
      <div className="space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

function Mono({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-sm text-gray-700">{children}</code>
  );
}

function Compare({ bad, badLabel, good, goodLabel }: { bad: string; badLabel: string; good: string; goodLabel: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-md border border-red-200 bg-red-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-red-700">{badLabel}</p>
        <p className="mt-2 text-sm text-gray-800">{bad}</p>
      </div>
      <div className="rounded-md border border-green-200 bg-green-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-green-700">{goodLabel}</p>
        <p className="mt-2 text-sm text-gray-800">{good}</p>
      </div>
    </div>
  );
}

function Rubric({ name, short, long }: { name: string; short: string; long: string }) {
  return (
    <div className="rounded-md border border-gray-200 bg-white p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-serif text-lg font-semibold text-gray-900">{name}</h3>
        <span className="text-sm text-gray-500">{short}</span>
      </div>
      <p className="mt-1 text-sm text-gray-700">{long}</p>
    </div>
  );
}

function ModeBlock({ name, when, shows }: { name: string; when: string; shows: string }) {
  return (
    <div className="rounded-md border border-gray-200 bg-white p-4">
      <h4 className="font-serif text-lg font-semibold text-gray-900">{name}</h4>
      <p className="mt-1 text-sm text-gray-700"><span className="font-semibold">When:</span> {when}</p>
      <p className="text-sm text-gray-700"><span className="font-semibold">You see:</span> {shows}</p>
    </div>
  );
}

function Bad({ phrase }: { phrase: string }) {
  return (
    <code className="rounded bg-red-100 px-1.5 py-0.5 font-mono text-sm text-red-700">"{phrase}"</code>
  );
}
