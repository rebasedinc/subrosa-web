import { createFileRoute, Link } from "@tanstack/react-router";
import { TextPage } from "@/components/site/page";
import { pageHead } from "@/lib/metadata";
import { legal } from "@/lib/site";

export const Route = createFileRoute("/terms")({
  head: () =>
    pageHead({
      path: "/terms",
      title: "Terms of Use",
      description:
        "The terms for using subrosa.sh. The subrosa software itself is licensed under Apache 2.0.",
      index: false,
    }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <TextPage title="Terms of Use" updated={legal.updated}>
      <p>
        These terms cover your use of subrosa.sh (the “site”), which Rebased, Inc. (“Rebased”, “we”)
        operates. By using the site, you agree to them. If you don’t agree, please don’t use the
        site.
      </p>

      <h2>The software has its own license</h2>
      <p>
        subrosa, including the <code>sr</code> command-line tool, is open-source software licensed
        under the <a href="https://www.apache.org/licenses/LICENSE-2.0">Apache License 2.0</a>. That
        license, not these terms, governs how you use, copy, change, and share the software. Nothing
        here limits your rights under it.
      </p>

      <h2>Using the site</h2>
      <p>
        You’re welcome to read the site, link to it, and share it. Please don’t disrupt or overload
        it, try to get around its security, or use it to break the law.
      </p>
      <p>
        Code examples in the documentation may be used under the Apache License 2.0, like the
        software. The rest of the site, including its text, design, and graphics, belongs to
        Rebased.
      </p>

      <h2>Names and logos</h2>
      <p>
        “subrosa”, the subrosa logos, and “Rebased” are trademarks of Rebased, Inc. You may use the
        names to refer to the project accurately. Please don’t use them, or the logos, in a way that
        suggests Rebased made, sponsors, or endorses your product.
      </p>

      <h2>Benchmarks and documentation</h2>
      <p>
        We publish benchmark results with the hosts and commands that produced them. Results depend
        on hardware, software, and the project being built, so yours may differ. We work to keep the
        documentation accurate, but it can contain mistakes, and the software may change before the
        documentation does.
      </p>

      <h2>Other websites</h2>
      <p>
        The site links to services we don’t control, such as GitHub. Their own terms and policies
        apply, and we aren’t responsible for them.
      </p>

      <h2>No warranty</h2>
      <p>
        The site and its content are provided “as is” and “as available”, without warranties of any
        kind, express or implied, including warranties of merchantability, fitness for a particular
        purpose, and non-infringement. We don’t promise that the site will always be available or
        free of errors.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the fullest extent the law allows, Rebased is not liable for any indirect, incidental,
        special, consequential, or punitive damages, or for any loss of data, profits, or revenue,
        arising from your use of the site. Our total liability for any claim about the site is
        limited to US$100. Some places don’t allow these limits, so they may not apply to you.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms. When we do, we change the date at the top of this page. If you
        keep using the site after an update, the new terms apply.
      </p>

      <h2>Governing law</h2>
      <p>{legal.governingLaw}</p>

      <h2>Contact</h2>
      <p>
        Rebased, Inc. · <a href={`mailto:${legal.email}`}>{legal.email}</a> · See also{" "}
        <Link to="/contact">Contact</Link>.
      </p>
    </TextPage>
  );
}
