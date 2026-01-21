import fs from "fs";
import path from "path";
import matter from "gray-matter";

const contentDirectory = path.join(process.cwd(), "content");

export interface DocPage {
  slug: string[];
  title: string;
  content: string;
  description?: string;
}

export interface NavItem {
  title: string;
  href: string;
  items?: NavItem[];
}

// Extract title from markdown content (first h1)
function extractTitle(content: string): string {
  const match = content.match(/^#\s+(.+)$/m);
  return match && match[1] ? match[1] : "Untitled";
}

// Get a single doc page by slug
export function getDocBySlug(slug: string[]): DocPage | null {
  try {
    const filePath = path.join(contentDirectory, ...slug) + ".md";

    if (!fs.existsSync(filePath)) {
      // Try index.md in directory
      const indexPath = path.join(contentDirectory, ...slug, "index.md");
      if (fs.existsSync(indexPath)) {
        const fileContents = fs.readFileSync(indexPath, "utf8");
        const { content, data } = matter(fileContents);
        return {
          slug,
          title: data.title || extractTitle(content),
          content,
          description: data.description,
        };
      }
      return null;
    }

    const fileContents = fs.readFileSync(filePath, "utf8");
    const { content, data } = matter(fileContents);

    return {
      slug,
      title: data.title || extractTitle(content),
      content,
      description: data.description,
    };
  } catch {
    return null;
  }
}

// Get all doc slugs for static generation
export function getAllDocSlugs(): string[][] {
  const slugs: string[][] = [];

  function walkDirectory(dir: string, prefix: string[] = []) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.isDirectory()) {
        walkDirectory(path.join(dir, entry.name), [...prefix, entry.name]);
      } else if (entry.name.endsWith(".md")) {
        const name = entry.name.replace(/\.md$/, "");
        if (name === "index") {
          if (prefix.length > 0) {
            slugs.push(prefix);
          }
        } else {
          slugs.push([...prefix, name]);
        }
      }
    }
  }

  walkDirectory(contentDirectory);
  return slugs;
}
