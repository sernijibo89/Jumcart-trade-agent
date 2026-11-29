"use client";

// Animated journey diagram: how Jumcart Trade works.
// One picture, not a list: a shipment (the gold package) travels along
// a gold path through 5 steps, and each step lights up as it passes.
// Mobile: a vertical zigzag. Desktop: a horizontal zigzag.
// Pure CSS animation — no JavaScript, no video, and it stops moving
// for visitors who ask for less motion.

function DocumentIcon() {
  return (
    <svg
      width="22"
      height="22"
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
      width="22"
      height="22"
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
      width="22"
      height="22"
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
      width="22"
      height="22"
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
      width="22"
      height="22"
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

// The package takes 12 seconds to travel the whole path. Each step
// lights up in turn, 2.4 seconds apart, so the glow follows the package.
const TRAVEL_SECONDS = 12;
const STEP_SECONDS = TRAVEL_SECONDS / STEPS.length;

export default function HowItWorksDiagram() {
  return (
    <div className="rounded-3xl bg-navy-950 px-4 py-8 shadow-lift sm:px-8">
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
              style={{ animationDelay: `${i * STEP_SECONDS}s` }}
            >
              <span
                className="step-icon"
                style={{ animationDelay: `${i * STEP_SECONDS}s` }}
              >
                {step.icon}
              </span>
              <p className="mt-3 font-display text-base font-bold leading-snug text-white">
                {step.label}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">
                {step.line}
              </p>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-8 text-center text-sm text-slate-400">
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
          gap: 1.75rem;
        }
        .step {
          position: relative;
          width: 46%;
          border-radius: 1rem;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: rgba(255, 255, 255, 0.05);
          padding: 1rem 0.75rem;
          text-align: center;
          animation: stepGlow 12s ease-in-out infinite;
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
          height: 2.75rem;
          width: 2.75rem;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.08);
          color: #c9a227;
          animation: iconGlow 12s ease-in-out infinite;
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
          top: 2rem;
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
          animation: travelY 12s linear infinite;
        }
        @keyframes travelY {
          from {
            top: 2rem;
          }
          to {
            top: calc(100% - 4.125rem);
          }
        }
        @keyframes stepGlow {
          0%,
          16% {
            border-color: rgba(255, 255, 255, 0.12);
            box-shadow: none;
          }
          20%,
          34% {
            border-color: #c9a227;
            box-shadow: 0 0 24px rgba(201, 162, 39, 0.45);
          }
          40%,
          100% {
            border-color: rgba(255, 255, 255, 0.12);
            box-shadow: none;
          }
        }
        @keyframes iconGlow {
          0%,
          16% {
            background: rgba(255, 255, 255, 0.08);
            color: #c9a227;
          }
          20%,
          34% {
            background: #c9a227;
            color: #0b1f3a;
          }
          40%,
          100% {
            background: rgba(255, 255, 255, 0.08);
            color: #c9a227;
          }
        }
        @media (min-width: 768px) {
          .steps {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            grid-template-rows: auto auto;
            gap: 1.5rem 0.75rem;
          }
          .step {
            width: auto;
          }
          .step:nth-child(odd) {
            grid-row: 1;
            align-self: end;
          }
          .step:nth-child(even) {
            grid-row: 2;
            align-self: start;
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
            left: 2rem;
            top: 50%;
            margin-left: 0;
            margin-top: -17px;
            animation-name: travelX;
          }
          @keyframes travelX {
            from {
              left: 2rem;
            }
            to {
              left: calc(100% - 4.125rem);
            }
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .travel-dot,
          .step,
          .step-icon {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
