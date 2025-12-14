import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import Image from "next/image";
import { ModeToggle } from "@/components/ToggleTheme";

const Navbar = () => {
  return (
    <div className="py-4 px-1 sm:px-6 fixed top-0 left-0 right-0 z-50 bg-background/70 w-full xl:w-10/12 mx-auto backdrop-blur-sm rounded-b-xl">
      <div className="flex items-center justify-between mx-auto">
        <Link href="/">
          <Image src="/logo.png" alt="ClipFast.ai" width={150} height={150} />
        </Link>
        <div className="flex gap-3 items-center justify-center">
          <Link href={"/pricing"} className={`${buttonVariants({variant: "ghost"})} font-semibold hidden sm:flex `}>
            Pricing
          </Link>
          <Link href={"/dashboard"} className={`${buttonVariants()} font-semibold`}>
              Get started
          </Link>
          <span className="sm:block hidden">
          <ModeToggle size={1.2} />
          </span>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
