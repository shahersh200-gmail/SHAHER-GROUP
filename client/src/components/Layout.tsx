import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  BookOpen, 
  Menu, 
  ShoppingCart, 
  User, 
  Crown,
  Phone,
  MessageCircle
} from "lucide-react";
import { FaWhatsapp, FaTelegram, FaFacebook } from "react-icons/fa";
import NewsTickerBar from "@/components/NewsTickerBar";

interface LayoutProps {
  children: React.ReactNode;
  user?: any;
  cartItemsCount?: number;
  onCartClick?: () => void;
  onLoginClick?: () => void;
  onClubClick?: () => void;
}

export default function Layout({ 
  children, 
  user, 
  cartItemsCount = 0, 
  onCartClick,
  onLoginClick,
  onClubClick 
}: LayoutProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigationItems = [
    { href: "/", label: "الرئيسية", active: location === "/" },
    { href: "/categories", label: "التصنيفات", active: location === "/categories" },
    { href: "/club", label: "نادي المعرفة", active: location === "/club" },
    { href: "/prizes", label: "السحوبات والجوائز", active: location === "/prizes" },
    { href: "/about", label: "من نحن", active: location === "/about" },
  ];

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      {navigationItems.map((item) => (
        <Link 
          key={item.href} 
          href={item.href}
          onClick={() => mobile && setMobileMenuOpen(false)}
        >
          <Button
            variant={item.active ? "default" : "ghost"}
            className={`${mobile ? "w-full justify-start" : ""} ${
              item.active ? "bg-primary text-primary-foreground" : "text-secondary hover:text-primary"
            }`}
          >
            {item.label}
          </Button>
        </Link>
      ))}
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50 rtl">
      {/* Header */}
      <header className="bg-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            {/* Logo and Title */}
            <div className="flex items-center space-x-reverse space-x-4">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                <BookOpen className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-secondary font-arabic">
                  روائع للنشر والتوزيع
                </h1>
                <p className="text-sm text-gray-600">Roeia Publishing</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-reverse space-x-6">
              <NavLinks />
            </nav>

            {/* User Actions */}
            <div className="flex items-center space-x-reverse space-x-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={onCartClick}
                className="relative text-secondary hover:text-primary"
              >
                <ShoppingCart size={20} />
                {cartItemsCount > 0 && (
                  <Badge className="absolute -top-2 -left-2 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center p-0">
                    {cartItemsCount}
                  </Badge>
                )}
              </Button>

              {user ? (
                <Link href="/account">
                  <Button variant="ghost" size="icon" className="text-secondary hover:text-primary">
                    <User size={20} />
                  </Button>
                </Link>
              ) : (
                <Button onClick={onLoginClick} className="bg-primary hover:bg-primary/90">
                  دخول
                </Button>
              )}

              {/* Mobile Menu */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu size={20} />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                  <div className="flex flex-col space-y-4 mt-6">
                    <NavLinks mobile />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* News Ticker */}
      <NewsTickerBar />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Fixed Club Button */}
      <div className="fixed bottom-20 left-4 z-40">
        <Button
          onClick={onClubClick}
          className="bg-primary text-white px-6 py-3 rounded-full shadow-lg hover:bg-primary/90 transition-all duration-300 hover:scale-105"
        >
          <Crown className="ml-2" size={20} />
          اشترك في نادي المعرفة
        </Button>
      </div>

      {/* Social Media Icons */}
      <div className="fixed bottom-4 left-4 z-40 flex space-x-2">
        <a
          href="https://wa.me/201270439417"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-green-500 text-white w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
        >
          <FaWhatsapp size={20} />
        </a>
        <a
          href="https://t.me/201270439417"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-blue-500 text-white w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
        >
          <FaTelegram size={20} />
        </a>
        <a
          href="https://www.facebook.com/roeia.est"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
        >
          <FaFacebook size={20} />
        </a>
      </div>
    </div>
  );
}
