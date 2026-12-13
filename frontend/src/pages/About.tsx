
import { Card } from "../components/ui";

const engine = [
  ["Text normalization", "Text is Unicode-normalized, lowercased, stripped of zero-width characters and whitespace-collapsed so tricks like odd spacing do not hide phrases."],
  ["URL extraction", "Links are pulled out and inspected for shorteners, raw IP hosts, high-abuse domain endings, long subdomain chains, '@' tricks, punycode and brand look-alikes."],
  ["Suspicious phrase detection", "Regular expressions match known patterns such as account verification, prize claims, payment demands and requests for passwords or banking details."],
  ["Weighted keyword analysis", "Each phrase category has its own weight, with diminishing returns so a single category cannot dominate the score."],
  ["Urgency and formatting heuristics", "Deadlines, excessive capitals, repeated exclamation marks, uppercase subjects and money amounts add to the score."],
  ["Probability and explanation", "The total score maps to a 0–100 spam probability (50 or above is SPAM). Each triggered rule is returned as a readable reason."],
];

const stack = [
  ["Frontend", "React 19, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Recharts, Lucide"],
  ["Backend", "Python FastAPI, Pydantic, JWT authentication, bcrypt password hashing"],
  ["Database", "SQLite (users and email analysis history)"],
  ["Classifier", "backend/classifier.py: local, rule-based and explainable detection engine"],
];

export default function About() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-14 space-y-10">
      <header>
        <h1 className="text-4xl font-bold">About SpamShield AI</h1>
        <p className="mt-4 text-slate-400 text-lg">
          SpamShield AI is an email spam detection workspace. You paste an
          email and it returns a classification, a spam probability, a
          risk level and a plain-language explanation.
        </p>
      </header>

      <section>
        <h2 className="text-2xl font-bold mb-3">
          Why spam detection matters
        </h2>
        <p className="text-slate-400">
          Spam is more than clutter. Phishing messages impersonate banks
          and services to steal credentials, and scams demand payments.
          Explaining why a message looks risky helps people learn to
          recognize these threats themselves.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4">
          How the classification engine works
        </h2>

        <Card className="mb-4 border-amber-400/30 text-sm text-amber-100/90">
          <strong className="text-amber-200">Honest note:</strong>{" "}
          The current engine is rule-based, not a trained machine-learning
          model. It can miss novel spam and can flag unusual legitimate
          mail. Its modular design allows a trained machine-learning
          model to replace the scoring step in the future.
        </Card>

        <div className="grid md:grid-cols-2 gap-4">
          {engine.map(([t, d]) => (
            <Card key={t}>
              <h3 className="font-semibold">{t}</h3>
              <p className="text-sm text-slate-400 mt-1.5">{d}</p>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-3">
          Project objectives
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
          <li>
            Build a complete full-stack application with authentication
            and persistent storage.
          </li>
          <li>
            Make every classification explainable and auditable.
          </li>
          <li>
            Keep the classifier modular and replaceable.
          </li>
          <li>
            Provide analytics computed from real stored records.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4">
          Architecture overview
        </h2>

        <Card>
          <div className="flex flex-col md:flex-row md:items-center gap-3 text-sm text-center">
            {[
              "React App (Browser)",
              "FastAPI REST API",
              "Classifier Module",
              "SQLite Database",
            ].map((n, i, a) => (
              <div key={n} className="contents">
                <div className="flex-1 rounded-xl border border-white/10 bg-ink-900/60 px-4 py-4 font-semibold text-white">
                  {n}
                </div>
                {i < a.length - 1 && (
                  <span className="text-cyanx text-lg md:rotate-0 rotate-90">
                    ⇄
                  </span>
                )}
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-500 mt-4">
            The browser communicates with the FastAPI backend using
            authenticated API requests. The API validates input with
            Pydantic, processes emails through classifier.py and stores
            user accounts and analysis results in SQLite. Each user's
            analysis history is associated with their account.
          </p>
        </Card>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4">
          Technology stack
        </h2>

        <div className="grid gap-3">
          {stack.map(([k, v]) => (
            <Card
              key={k}
              className="!py-4 flex flex-col sm:flex-row sm:gap-6"
            >
              <span className="font-semibold text-white sm:w-28 shrink-0">
                {k}
              </span>
              <span className="text-slate-400 text-sm">{v}</span>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
