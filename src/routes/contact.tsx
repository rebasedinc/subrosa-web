import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import release from "../../content/release.json";
import { pageHead } from "@/lib/metadata";
import { legal, site } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead({
      path: "/contact",
      title: "Contact",
      description:
        "Report a problem with subrosa, report a security issue, or contact Rebased, Inc.",
    }),
  component: ContactPage,
});

type Channel = { title: string; body: ReactNode; href: string; label: string };

const channels: Channel[] = [
  {
    title: "Report a problem",
    body: (
      <>
        Run <code>sr report</code> to print a report of the problem and the link to file it. The
        troubleshooting guide covers common problems first.
      </>
    ),
    href: release.tag
      ? `${site.repo}/issues/new?template=problem.yml`
      : "/docs/troubleshooting#report-a-problem",
    label: release.tag ? "Open an issue" : "How to report a problem",
  },
  {
    title: "Report a security issue",
    body: "Email us privately and name the affected release. Please don’t open a public issue.",
    href: `mailto:${site.securityEmail}`,
    label: site.securityEmail,
  },
  {
    title: "Everything else",
    body: "Questions about Rebased, partnerships, press, privacy, or our terms.",
    href: `mailto:${legal.email}`,
    label: legal.email,
  },
];

function ContactPage() {
  return (
    <main className="page-gutter mx-auto w-full max-w-3xl flex-1 py-16 md:py-24">
      <h1 className="type-display">Contact</h1>
      <p className="type-body mt-5 text-muted-foreground">
        subrosa is made by{" "}
        <a href={site.company} className="text-foreground underline underline-offset-4">
          Rebased, Inc.
        </a>
      </p>
      <ul className="mt-12 border-t border-border">
        {channels.map(({ title, body, href, label }) => (
          <li
            key={title}
            className="grid gap-x-10 gap-y-3 border-b border-border py-7 sm:grid-cols-[1fr_auto] sm:items-start"
          >
            <div className="flex flex-col gap-1.5">
              <h2 className="font-medium text-foreground">{title}</h2>
              <p className="max-w-[46ch] text-sm leading-relaxed text-muted-foreground [&_code]:font-mono [&_code]:text-foreground">
                {body}
              </p>
            </div>
            <a
              href={href}
              className="group inline-flex min-h-11 items-center gap-1 self-start text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground sm:min-h-0"
            >
              {label}
              {!href.startsWith("mailto:") && (
                <ArrowUpRight aria-hidden className="size-3.5 text-muted-foreground" />
              )}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
