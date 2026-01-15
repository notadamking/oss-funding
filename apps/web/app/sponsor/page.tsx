"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const sponsorTiers = [
  {
    name: "Supporter",
    price: 5,
    description: "Show your support for open source",
    features: [
      "Name listed as supporter",
      "1 attention token per month",
      "Basic voting rights",
    ],
    popular: false,
  },
  {
    name: "Backer",
    price: 25,
    description: "Make a meaningful impact",
    features: [
      "All Supporter benefits",
      "5 attention tokens per month",
      "Priority voting weight",
      "Monthly impact report",
    ],
    popular: true,
  },
  {
    name: "Champion",
    price: 100,
    description: "Champion open source sustainability",
    features: [
      "All Backer benefits",
      "20 attention tokens per month",
      "Enhanced voting weight",
      "Direct maintainer contact",
      "Logo on project page",
    ],
    popular: false,
  },
  {
    name: "Enterprise",
    price: null,
    description: "Custom solutions for organizations",
    features: [
      "All Champion benefits",
      "Automated dependency funding",
      "Custom allocation rules",
      "Dedicated support",
      "Compliance reports",
      "SBOM integration",
    ],
    popular: false,
  },
];

const benefits = [
  {
    title: "Support Critical Infrastructure",
    description:
      "Your contributions help maintain the open source projects your business depends on.",
    color: "text-primary",
    bgColor: "bg-primary/10",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125"
        />
      </svg>
    ),
  },
  {
    title: "Reduce Supply Chain Risk",
    description:
      "Fund dependencies before they become abandoned or security risks.",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
        />
      </svg>
    ),
  },
  {
    title: "Influence Project Direction",
    description:
      "Use attention tokens and quadratic voting to signal priorities to maintainers.",
    color: "text-primary",
    bgColor: "bg-primary/10",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
        />
      </svg>
    ),
  },
  {
    title: "Transparent Allocation",
    description:
      "See exactly where your money goes with full audit trails and reports.",
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
  },
];

export default function BecomeSponsorPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="absolute inset-0 bg-gradient-mesh" />
        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center">
            <Badge variant="outline" className="mb-4 font-mono">
              Sponsor Open Source
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Invest in the Software{" "}
              <span className="text-gradient-cyan">You Depend On</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Support the open source projects that power your applications.
              Reduce risk, influence roadmaps, and ensure long-term
              sustainability.
            </p>
            <div className="flex gap-4 justify-center">
              <Button asChild size="lg" className="cyber-button">
                <Link href="/projects">Browse Projects</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/sponsor/dependencies">Fund Dependencies</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Sponsor?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Your sponsorship does more than just fund development—it secures
              the future of the software ecosystem.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <Card key={index} className="terminal-card">
                <CardHeader>
                  <div
                    className={`w-12 h-12 rounded-lg ${benefit.bgColor} flex items-center justify-center mb-4 ${benefit.color}`}
                  >
                    {benefit.icon}
                  </div>
                  <CardTitle className="text-lg">{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {benefit.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Tiers */}
      <section className="py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Sponsorship Tiers</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Choose a tier that matches your commitment to open source
              sustainability.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto pt-4">
            {sponsorTiers.map((tier, index) => (
              <div key={index} className="relative">
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <Badge className="bg-primary text-primary-foreground whitespace-nowrap shadow-md">
                      Most Popular
                    </Badge>
                  </div>
                )}
                <Card
                  className={`h-full flex flex-col border bg-card ${tier.popular ? "border-primary" : "border-border"}`}
                >
                  <CardHeader className="flex-none">
                    <CardTitle>{tier.name}</CardTitle>
                    <CardDescription className="min-h-10">
                      {tier.description}
                    </CardDescription>
                    <div className="pt-4">
                      {tier.price ? (
                        <p className="text-3xl font-bold">
                          ${tier.price}
                          <span className="text-sm font-normal text-muted-foreground">
                            /month
                          </span>
                        </p>
                      ) : (
                        <p className="text-2xl font-bold">Contact Us</p>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-1">
                    <ul className="space-y-2 flex-1">
                      {tier.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <svg
                            className="w-4 h-4 text-primary mt-0.5 shrink-0"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                          <span className="text-muted-foreground">
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="w-full mt-6"
                      variant={tier.popular ? "default" : "outline"}
                      asChild
                    >
                      <Link href="/projects">
                        {tier.price ? "Get Started" : "Contact Sales"}
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Start supporting open source in just a few steps.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary font-mono font-bold">
                1
              </div>
              <h3 className="font-semibold mb-2">Find Projects</h3>
              <p className="text-sm text-muted-foreground">
                Browse projects or link your repo to discover dependencies that
                need support.
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-4 text-amber-500 font-mono font-bold">
                2
              </div>
              <h3 className="font-semibold mb-2">Choose Amount</h3>
              <p className="text-sm text-muted-foreground">
                Select a one-time contribution or set up recurring monthly
                support.
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary font-mono font-bold">
                3
              </div>
              <h3 className="font-semibold mb-2">Track Impact</h3>
              <p className="text-sm text-muted-foreground">
                Monitor your contributions and see the real impact on project
                health.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container">
          <Card className="terminal-card max-w-3xl mx-auto text-center p-8">
            <h2 className="text-2xl font-bold mb-4">
              Ready to Support Open Source?
            </h2>
            <p className="text-muted-foreground mb-6">
              Join thousands of sponsors who are investing in the sustainability
              of the open source ecosystem.
            </p>
            <div className="flex gap-4 justify-center">
              <Button asChild size="lg" className="cyber-button">
                <Link href="/projects">Browse Projects</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/sponsor/dashboard">View Dashboard</Link>
              </Button>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
