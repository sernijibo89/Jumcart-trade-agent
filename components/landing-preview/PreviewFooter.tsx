import Link from "next/link";

export default function PreviewFooter() {
  return (
    <footer className="bg-[#060B14] text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Col 1: Brand */}
        <div>
          <Link
            href="/preview-home"
            className="inline-flex h-12 w-[172px] items-center overflow-hidden rounded-xl bg-[#0A1120] ring-1 ring-white/15"
          >
            <img
              src="/images/jumcart-logo.jpg"
              alt="Jumcart Trade — Paperwork, checked."
              className="h-full w-full object-cover object-[50%_45%]"
            />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Paperwork compliance checks for African exporters and licensed
            customs brokers.
          </p>
          <p className="mt-4 text-xs text-slate-500">
            Part of P. Gonze Consultancy · © 2027 Jumcart Trade
          </p>
        </div>

        {/* Col 2: Checks & Tools */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Checks & Tools
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/check" className="hover:text-white">Run 7-Point Check</Link></li>
            <li><Link href="/bulk" className="hover:text-white">Bulk Check for Brokers</Link></li>
            <li><Link href="/hs-lookup" className="hover:text-white">HS Code Lookup</Link></li>
            <li><Link href="/proof" className="hover:text-white">Sample Proof & Report</Link></li>
            <li><Link href="/docs" className="hover:text-white">API & Docs</Link></li>
          </ul>
        </div>

        {/* Col 3: Corridors */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Corridors
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/check?corridor=ng-gh" className="hover:text-white">Nigeria → Ghana</Link></li>
            <li><Link href="/check?corridor=ng-ke" className="hover:text-white">Nigeria → Kenya</Link></li>
            <li><Link href="/check?corridor=ng-za" className="hover:text-white">Nigeria → South Africa</Link></li>
            <li><Link href="/check?corridor=gh-ng" className="hover:text-white">Ghana → Nigeria</Link></li>
            <li><Link href="/check?corridor=ke-ug" className="hover:text-white">Kenya → Uganda</Link></li>
            <li><Link href="/request-corridor" className="text-[#E5A93C] hover:underline">Request a route →</Link></li>
          </ul>
        </div>

        {/* Col 4: Company & Legal */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Company & Legal
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/broker" className="hover:text-white">Broker Workspace</Link></li>
            <li><Link href="/qi-payments" className="hover:text-white">QI & Partner Payment</Link></li>
            <li><Link href="/pricing" className="hover:text-white">Pricing</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><a href="mailto:enquiry@jumcart.com" className="hover:text-white">enquiry@jumcart.com</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
