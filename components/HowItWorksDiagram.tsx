"use client";

// Animated journey diagram: how Jumcart Trade works.
// One picture, not a list: a shipment (the gold package) travels along
// a gold path through 5 steps. It stops at each step for 3 seconds —
// the step lights up and its short info shows under the diagram —
// then it moves to the next. One full run takes 19 seconds, then it
// loops. Mobile: a compact vertical zigzag, about half the height of
// the old stacked list. Desktop: a horizontal zigzag.
// Pure CSS animation — no JavaScript, no video, and it stops moving
// for visitors who ask for less motion.

function DocumentIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M9 13h6" />
      <path d="M9 17h6" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z" />
      <path d="M9 11.5l2 2 4-4" />
    </svg>
  );
}

function ReportIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
      <path d="M10 9H8" />
    </svg>
  );
}

function WrenchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  );
}

function TruckIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M1 3h15v13H1z" />
      <path d="M16 8h4l3 3v5h-7V8z" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  );
}

function PackageIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
      <path d="M3 8l9 5 9-5" />
      <path d="M12 13v8" />
    </svg>
  );
}

const STEPS = [
  {
    label: "Paste the details",
    line: "Invoice + packing list, 2 minutes.",
    icon: <DocumentIcon />,
  },
  {
    label: "7 checks run",
    line: "Codes, rules and names checked.",
    icon: <ShieldIcon />,
  },
  {
    label: "Plain-word report",
    line: "Pass, flag or fix for each check.",
    icon: <ReportIcon />,
  },
  {
    label: "Fix what is wrong",
    line: "The report says exactly what to fix.",
    icon: <WrenchIcon />,
  },
  {
    label: "Broker files it",
    line: "Your broker files the clean pack.",
    icon: <TruckIcon />,
  },
];

// One full run: 5 stops of 3 seconds, with 1 second of travel
// between them — 19 seconds, then it loops. Each step's pause starts
// 4 seconds after the one before it.
const CYCLE_SECONDS = 19;
const STEP_GAP_SECONDS = 4;

export default function HowItWorksDiagram() {
  return (
    <div className="rounded-3xl bg-navy-950 px-4 py-6 shadow-lift sm:px-8">
      <div className="journey">
        <div aria-hidden className="path-line" />
        <div aria-hidden className="travel-dot">
          <PackageIcon />
        </div>
        <div className="steps">
          {STEPS.map((step, i) => (
            <div
              key={step.label}
              className="step"
              style={{ animationDelay: `${i * STEP_GAP_SECONDS}s` }}
            >
              <span
                className="step-icon"
                style={{ animationDelay: `${i * STEP_GAP_SECONDS}s` }}
              >
                {step.icon}
              </span>
              <p className="mt-2 font-display text-sm font-bold leading-snug text-white md:text-base">
                {step.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300 md:text-sm">
                {step.line}
              </p>
            </div>
          ))}
        </div>
      </div>
      {/* The short info for the step the package is stopped at. */}
      <div className="caption">
        {STEPS.map((step, i) => (
          <p
            key={step.label}
            className="caption-line"
            style={{ animationDelay: `${i * STEP_GAP_SECONDS}s` }}
          >
            <span className="font-bold text-gold-400">
              Step {i + 1} — {step.label}:
            </span>{" "}
            <span className="text-white">{step.line}</span>
          </p>
        ))}
      </div>
      {/* What the finished run gives you — and what it saves. */}
      <div className="mt-5 rounded-2xl border border-gold-500/40 bg-gold-500/10 p-5 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-400">
          What you get at the end
        </p>
        <div className="mt-3 flex flex-col items-center gap-2">
          <span className="rounded-full border border-gold-500/40 bg-white/5 px-4 py-1.5 text-sm text-white">
            ✓ A clean pack your broker can file
          </span>
          <span className="rounded-full border border-gold-500/40 bg-white/5 px-4 py-1.5 text-sm text-white">
            ✓ Fewer avoidable paperwork errors
          </span>
          <span className="rounded-full border border-gold-500/40 bg-white/5 px-4 py-1.5 text-sm text-white">
            ✓ About $375 saved per 3 stuck days
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          What it saves: about $375 for every 3 days your goods are not
          stuck at Apapa — plus the days lost waiting and the cost of a
          rejected pack.
        </p>
      </div>
      <p className="mt-5 text-center text-sm text-slate-400">
        Nothing is filed by us. Your licensed broker files every pack.
      </p>
      <style jsx>{`
        .journey {
          position: relative;
        }
        .steps {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .step {
          position: relative;
          width: 46%;
          border-radius: 1rem;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: rgba(255, 255, 255, 0.05);
          padding: 0.75rem;
          text-align: center;
          animation: stepGlow 19s ease-in-out infinite;
        }
        /* Cards overlap on the phone so the whole diagram is about
           half as tall — left and right cards never touch, so the
           overlap is safe. */
        .step + .step {
          margin-top: -2.5rem;
        }
        .step:nth-child(odd) {
          align-self: flex-start;
        }
        .step:nth-child(even) {
          align-self: flex-end;
        }
        .step-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 2.25rem;
          width: 2.25rem;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.08);
          color: #c9a227;
          animation: iconGlow 19s ease-in-out infinite;
        }
        .path-line {
          position: absolute;
          left: 50%;
          top: 2rem;
          bottom: 2rem;
          width: 3px;
          transform: translateX(-50%);
          border-radius: 9999px;
          background: linear-gradient(
            to bottom,
            rgba(201, 162, 39, 0.15),
            #c9a227,
            rgba(201, 162, 39, 0.15)
          );
        }
        .travel-dot {
          position: absolute;
          left: 50%;
          top: calc(10% - 17px);
          z-index: 2;
          display: flex;
          height: 34px;
          width: 34px;
          margin-left: -17px;
          align-items: center;
          justify-content: center;
          border-radius: 9999px;
          background: #c9a227;
          color: #0b1f3a;
          box-shadow:
            0 0 0 4px rgba(201, 162, 39, 0.25),
            0 0 18px rgba(201, 162, 39, 0.6);
          animation: travelY 19s linear infinite;
        }
        /* The package holds 3 seconds at each node (10/30/50/70/90%
           of the path), takes 1 second to travel to the next, and
           fades out at the end so the jump back to the top is hidden. */
        @keyframes travelY {
          0% {
            top: calc(10% - 17px);
            opacity: 0;
          }
          2% {
            top: calc(10% - 17px);
            opacity: 1;
          }
          15.79% {
            top: calc(10% - 17px);
            opacity: 1;
          }
          21.05% {
            top: calc(30% - 17px);
            opacity: 1;
          }
          36.84% {
            top: calc(30% - 17px);
            opacity: 1;
          }
          42.11% {
            top: calc(50% - 17px);
            opacity: 1;
          }
          57.89% {
            top: calc(50% - 17px);
            opacity: 1;
          }
          63.16% {
            top: calc(70% - 17px);
            opacity: 1;
          }
          78.95% {
            top: calc(70% - 17px);
            opacity: 1;
          }
          84.21% {
            top: calc(90% - 17px);
            opacity: 1;
          }
          94% {
            top: calc(90% - 17px);
            opacity: 1;
          }
          97%,
          100% {
            top: calc(90% - 17px);
            opacity: 0;
          }
        }
        /* Each step glows for its 3-second pause: on for the first
           15.8% of the 19-second cycle, off the rest. The delay
           (4 seconds per step) moves the window to that step. */
        @keyframes stepGlow {
          0% {
            border-color: rgba(255, 255, 255, 0.12);
            box-shadow: none;
            transform: scale(1);
          }
          2% {
            border-color: #c9a227;
            box-shadow: 0 0 24px rgba(201, 162, 39, 0.45);
            transform: scale(1.04);
          }
          14% {
            border-color: #c9a227;
            box-shadow: 0 0 24px rgba(201, 162, 39, 0.45);
            transform: scale(1.04);
          }
          15.8% {
            border-color: rgba(255, 255, 255, 0.12);
            box-shadow: none;
            transform: scale(1);
          }
          100% {
            border-color: rgba(255, 255, 255, 0.12);
            box-shadow: none;
            transform: scale(1);
          }
        }
        @keyframes iconGlow {
          0% {
            background: rgba(255, 255, 255, 0.08);
            color: #c9a227;
          }
          2% {
            background: #c9a227;
            color: #0b1f3a;
          }
          14% {
            background: #c9a227;
            color: #0b1f3a;
          }
          15.8% {
            background: rgba(255, 255, 255, 0.08);
            color: #c9a227;
          }
          100% {
            background: rgba(255, 255, 255, 0.08);
            color: #c9a227;
          }
        }
        .caption {
          position: relative;
          height: 3.5rem;
          margin-top: 1.25rem;
          text-align: center;
        }
        .caption-line {
          position: absolute;
          inset: 0;
          font-size: 0.95rem;
          line-height: 1.5;
          opacity: 0;
          animation: captionShow 19s linear infinite;
        }
        @keyframes captionShow {
          0% {
            opacity: 0;
          }
          2% {
            opacity: 1;
          }
          14% {
            opacity: 1;
          }
          15.8% {
            opacity: 0;
          }
          100% {
            opacity: 0;
          }
        }
        @media (min-width: 1024px) {
          .steps {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            grid-template-rows: auto auto;
            gap: 1.5rem 0.75rem;
          }
          .step {
            width: auto;
            padding: 1rem;
          }
          .step + .step {
            margin-top: 0;
          }
          .step:nth-child(odd) {
            grid-row: 1;
            align-self: end;
          }
          .step:nth-child(even) {
            grid-row: 2;
            align-self: start;
          }
          .step-icon {
            height: 2.75rem;
            width: 2.75rem;
          }
          .path-line {
            left: 2rem;
            right: 2rem;
            top: 50%;
            bottom: auto;
            width: auto;
            height: 3px;
            transform: translateY(-50%);
            background: linear-gradient(
              to right,
              rgba(201, 162, 39, 0.15),
              #c9a227,
              rgba(201, 162, 39, 0.15)
            );
          }
          .travel-dot {
            left: calc(10% - 17px);
            top: 50%;
            margin-left: 0;
            margin-top: -17px;
            animation-name: travelX;
          }
          @keyframes travelX {
            0% {
              left: calc(10% - 17px);
              opacity: 0;
            }
            2% {
              left: calc(10% - 17px);
              opacity: 1;
            }
            15.79% {
              left: calc(10% - 17px);
              opacity: 1;
            }
            21.05% {
              left: calc(30% - 17px);
              opacity: 1;
            }
            36.84% {
              left: calc(30% - 17px);
              opacity: 1;
            }
            42.11% {
              left: calc(50% - 17px);
              opacity: 1;
            }
            57.89% {
              left: calc(50% - 17px);
              opacity: 1;
            }
            63.16% {
              left: calc(70% - 17px);
              opacity: 1;
            }
            78.95% {
              left: calc(70% - 17px);
              opacity: 1;
            }
            84.21% {
              left: calc(90% - 17px);
              opacity: 1;
            }
            94% {
              left: calc(90% - 17px);
              opacity: 1;
            }
            97%,
            100% {
              left: calc(90% - 17px);
              opacity: 0;
            }
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .travel-dot,
          .step,
          .step-icon,
          .caption-line {
            animation: none;
          }
          .caption-line:first-child {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
