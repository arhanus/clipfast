import Link from "next/link"
import { FaInstagram, FaTiktok, FaYoutube } from "react-icons/fa"
import Image from "next/image"

const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="mt-32 border-t w-full lg:w-8/12 mx-auto bg-background">
      <div className="mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="flex-col gap-4 mx-auto hidden md:flex">
            <Image src="/logo.png" alt="ClipFast.AI" width={130} height={130} />
            <p className="text-sm max-w-48">Your all-in-one AI tool for creating faceless short-form content.</p>
          </div>
          <div className="mx-auto">
            <h4 className="font-semibold text-primary mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/dashboard" className="text-sm hover:text-primary transition-colors">
                  Get Started
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-sm hover:text-primary transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/features" className="text-sm hover:text-primary transition-colors">
                  Features
                </Link>
              </li>
            </ul>
          </div>
          <div className="mx-auto">
            <h4 className="font-semibold text-primary mb-4">Support</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/contact" className="text-sm hover:text-primary transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                  <Link href="/privacy" className="text-sm hover:text-primary transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
          <div className="mx-auto">
            <h4 className="font-semibold mb-4 text-primary">Follow Us</h4>
            <div className="flex space-x-4">
              <Link href="#" className="hover:text-primary transition-colors">
                <FaTiktok size={18} />
              </Link>
              <Link href="#" className=" hover:text-primary transition-colors">
                <FaInstagram size={20} />
              </Link>
              <Link href="#" className=" hover:text-primary transition-colors">
                <FaYoutube size={20} />
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm">© {currentYear} ShortsFast.AI. All rights reserved.</p>
          <div className="mt-4 md:mt-0">
            <Link href="/terms" className="text-sm hover:text-primary transition-colors mr-4">
              Terms of Service
            </Link>
            <Link href="/privacy" className="text-sm hover:text-primary transition-colors">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer

