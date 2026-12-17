import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="wrap py-24">
      <h1 className="text-4xl">This page isn't here</h1>
      <p className="mb-8 mt-4">The car may have been taken off the site, or the link may be incomplete.</p>
      <ButtonLink href="/cars">See all cars</ButtonLink>
    </div>
  );
}
