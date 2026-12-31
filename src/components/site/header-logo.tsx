import { Logo } from "./brand";

/** The header stays still; only the explicit homepage click opens the artwork. */
export function HeaderLogo() {
  return (
    <span className="header-mark">
      <Logo />
    </span>
  );
}
