import { getDocBySlug, getAllDocSlugs } from "@/lib/docs";
import { MarkdownContent } from "@/components/markdown-content";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PageProps {
  params: Promise<{ slug?: string[] }>;
}

// Generate static paths for all documentation pages
export async function generateStaticParams() {
  const slugs = getAllDocSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function DocPage({ params }: PageProps) {
  const { slug } = await params;

  // If no slug, show homepage
  if (!slug || slug.length === 0) {
    const doc = getDocBySlug(["index"]);
    if (!doc) {
      notFound();
    }
    return (
      <article className="prose dark:prose-invert">
        <MarkdownContent content={doc.content} />
      </article>
    );
  }

  const doc = getDocBySlug(slug);

  if (!doc) {
    notFound();
  }

  // Simple breadcrumb
  const breadcrumbs = slug.map((part, index) => ({
    name: part.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
    href: "/" + slug.slice(0, index + 1).join("/"),
  }));

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        {breadcrumbs.map((crumb, index) => (
          <span key={crumb.href} className="flex items-center gap-2">
            <ChevronRight className="h-4 w-4" />
            {index === breadcrumbs.length - 1 ? (
              <span className="text-foreground">{crumb.name}</span>
            ) : (
              <Link href={crumb.href} className="hover:text-foreground transition-colors">
                {crumb.name}
              </Link>
            )}
          </span>
        ))}
      </nav>

      {/* Content */}
      <article className="prose dark:prose-invert">
        <MarkdownContent content={doc.content} />
      </article>

      {/* Back to home link */}
      <div className="mt-12 pt-6 border-t border-border">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Documentation Home
        </Link>
      </div>
    </div>
  );
}
