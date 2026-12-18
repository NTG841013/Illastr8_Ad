import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Unbounded, Recursive } from "next/font/google";
import "./globals.css";

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
});

const recursive = Recursive({
  variable: "--font-recursive",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Illastr8Ad",
  description: "AI product ad studio",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${unbounded.variable} ${recursive.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-body bg-chalk text-ink">
        <ClerkProvider
          localization={{
            formFieldInputPlaceholder__emailAddress: "Email Address",
            formFieldInputPlaceholder__password: "Password",
            formFieldInputPlaceholder__firstName: "First Name",
            formFieldInputPlaceholder__lastName: "Last Name",
          }}
        >
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
