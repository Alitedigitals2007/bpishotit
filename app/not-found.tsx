import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <span className="eyebrow">404 / Frame not found</span>
      <h1>This story seems<br />to be missing.</h1>
      <Link className="button button--dark" href="/">Return home</Link>
    </main>
  );
}
