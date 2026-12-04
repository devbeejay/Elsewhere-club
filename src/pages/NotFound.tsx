import { ButtonLink } from "../components/Button.tsx";
import { Shell } from "../components/Shell.tsx";
import { usePage } from "../lib/router.tsx";

export function NotFound() {
  usePage("Page not found");
  return (
    <Shell>
      <div
        className="container stack"
        style={{ paddingBlock: "var(--section)", alignItems: "flex-start" }}
      >
        <h1 className="h1">This isn’t the elsewhere you wanted</h1>
        <p className="lead">
          We can’t find that page. It may have moved, or the address may be wrong.
        </p>
        <ButtonLink to="/trips">Discover trips</ButtonLink>
      </div>
    </Shell>
  );
}
