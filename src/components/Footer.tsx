import Link from "next/link"
import { FaInstagram, FaTiktok, FaYoutube, FaTwitter } from "react-icons/fa"
import Image from "next/image"

const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="mt-32 border-t mx-auto w-full xl:w-10/12 bg-background">
      <div className="px-6 py-8 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="flex-col gap-4 mr-auto hidden md:flex">
            <Image src="/logo.png" alt="ClipFast.AI" width={130} height={130} />
            <p className="text-sm max-w-48">Your all-in-one AI tool for creating short-form content.</p>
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
                <Link href="#features" className="text-sm hover:text-primary transition-colors">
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
              <li>
                <Link href="/terms" className="text-sm hover:text-primary transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
          <div className="flex flex-col items-end">
            <h4 className="font-semibold mb-4 text-primary">Follow Us</h4>
            <span className="flex space-x-4">
              <Link href="https://www.tiktok.com/@clipfastai" className="hover:text-primary transition-colors">
                <FaTiktok size={18} />
              </Link>
              <Link href="https://www.instagram.com/clipfastai" className=" hover:text-primary transition-colors">
                <FaInstagram size={20} />
              </Link>
              <Link href="https://www.youtube.com/@clipfastai" className=" hover:text-primary transition-colors">
                <FaYoutube size={20} />
              </Link>
              <Link href="https://x.com/clipfastai" className=" hover:text-primary transition-colors">
                <FaTwitter size={20} />
              </Link>
            </span>
          </div>
        </div>
        <div className="mt-8 pt-8 flex flex-col md:flex-row items-center justify-between">
          <p className="text-xs">© {currentYear} ClipFast.AI. All rights reserved.</p>
          <div className="flex flex-col items-end">
          <p className="text-xs">ClipFast.AI is a product of <span className="font-bold">weezygo LLC</span></p>
          <p className="text-xs">Made with 💚 by <span className="font-bold">Arhan</span></p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer

