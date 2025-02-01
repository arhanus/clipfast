import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

const Navbar = () => {
  return (
    <div className="py-3 border-b">
      <div className="flex items-center justify-between md:w-4/6 px-4 md:px-0 mx-auto">
        <span className="text-primary font-bold text-xl">ClipFast.ai</span>
        <div className="flex gap-3 items-center justify-center">
          <Link href={"/dashboard"} className={`${buttonVariants()} font-semibold`}>
              Get started
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
