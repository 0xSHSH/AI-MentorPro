import "./globals.css";
export const metadata = {
  title: "AI MentorPro · Learning studio",
  description:
    "Build a personal study roadmap with lessons, knowledge checks and revision notes.",
  authors: [{ name: "Shanmukh Sharma" }],
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
