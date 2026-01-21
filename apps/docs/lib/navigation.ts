export interface NavItem {
  title: string;
  href: string;
  items?: NavItem[];
}

// Navigation structure - static data that can be used in client components
export const navigation: NavItem[] = [
  {
    title: "Getting Started",
    href: "/getting-started",
    items: [
      { title: "Claiming Projects", href: "/getting-started/claiming-projects" },
      { title: "For Sponsors", href: "/getting-started/sponsors" },
    ],
  },
  {
    title: "Guides",
    href: "/guides",
    items: [
      { title: "Sponsorship Tiers", href: "/guides/sponsorship-tiers" },
      { title: "Governance Voting", href: "/guides/governance" },
      { title: "PR Bounties", href: "/guides/bounties" },
      { title: "Dependency Funding", href: "/guides/dependency-funding" },
      { title: "Package Management", href: "/guides/packages" },
    ],
  },
  {
    title: "Concepts",
    href: "/concepts",
    items: [
      { title: "Attention Tokens", href: "/concepts/attention-tokens" },
      { title: "Funding Flow", href: "/concepts/funding-flow" },
    ],
  },
  {
    title: "API Reference",
    href: "/api",
    items: [
      { title: "Database Schema", href: "/api/schema" },
      { title: "Backend Functions", href: "/api/functions" },
      { title: "API Routes", href: "/api/routes" },
    ],
  },
];
