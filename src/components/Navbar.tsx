import { ToggleTheme } from "./ToggleTheme";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "./ui/button";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

const Navbar = () => {
  return (
    <div className="py-3 border-b">
      <div className="flex items-center justify-between md:w-4/6 px-4 md:px-0 mx-auto">
        <span className="text-primary font-bold text-xl">ShortsFast.Ai</span>
        <div className="flex gap-3 items-center justify-center">
          <SignedOut>
            <Button className="p-0" variant={"link"} asChild>
              <SignInButton />
            </Button>
          </SignedOut>
          <SignedIn>
            <UserButton />
          </SignedIn>
          <Link href={"/dashboard"} className={`${buttonVariants()} font-semibold`}>
              Get started
          </Link>
          <ToggleTheme />
        </div>
      </div>
    </div>
  );
};

export default Navbar;
