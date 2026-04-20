// Inline 42 Network logo, used on the login / signup screens next to
// the "Sign in with 42" button. It's a named export so it can be dropped
// into any layout without bringing in the whole auth module.

import Image from "next/image";

export const Logo42 = ({ className = "w-5 h-5" }: { className?: string }) => (
  <Image
    src="https://www.42network.org/wp-content/uploads/2024/04/42.svg"
    alt="42 Network"
    width={20}
    height={20}
    className={className}
  />
);
