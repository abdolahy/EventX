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
