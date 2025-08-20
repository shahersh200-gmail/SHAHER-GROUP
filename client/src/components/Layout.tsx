import { useState, useEffect } from "react";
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
  MessageCircle,
  Shield
} from "lucide-react";
import { FaWhatsapp, FaTelegram, FaFacebook } from "react-icons/fa";
import NewsTickerBar from "@/components/NewsTickerBar";
import Logo from "@/components/Logo";
import { useAdmin } from "@/hooks/useAdmin";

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
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { admin, isLoading } = useAdmin();

  // Security check: Only show admin panel for specific phone number
  const isAuthorizedAdmin = !isLoading && admin && admin.phoneNumber === "01044444444";
  
  // Also check if current user is admin (dual check)
  const isUserAdmin = user && user.isAdmin && user.phoneNumber === "01044444444";
  
  // Show admin panel if either check passes
  const showAdminPanel = isAuthorizedAdmin || isUserAdmin;

  // إلغاء أي تحويل تلقائي لصفحات الأدمن - الدخول للوحة التحكم يتم فقط عبر زر الهيدر
  // تم تعطيل التحويل من /admin/login تلقائياً وفقاً للمطلوب
  // useEffect(() => {
  //   if (showAdminPanel && window.location.pathname === "/admin/login") {
  //     setLocation("/admin/dashboard");
  //   }
  // }, [showAdminPanel, setLocation]);
  
  // Debug logging
  console.log('🔍 Layout Debug:', {
    user: user ? { phoneNumber: user.phoneNumber, isAdmin: user.isAdmin } : null,
    admin: admin ? { phoneNumber: admin.phoneNumber } : null,
    isLoading,
    isAuthorizedAdmin,
    isUserAdmin,
    showAdminPanel
  });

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
            {/* Logo and Company Name */}
            <Link href="/" className="flex items-center space-x-reverse space-x-3">
              <div className="flex items-center">
                <img 
                  src="/images/logos/logo.png" 
                  alt="مؤسسة رؤية" 
                  className="h-12 w-12 object-contain ml-3"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const fallback = document.createElement('div');
                    fallback.className = 'logo-fallback h-12 w-12 ml-3 flex items-center justify-center text-white font-bold rounded-lg';
                    fallback.textContent = 'رؤية';
                    target.parentNode?.insertBefore(fallback, target);
                  }}
                />
                <div className="flex flex-col">
                  <h1 className="text-xl font-bold text-primary font-arabic leading-tight">
                    مؤسسة رؤية
                  </h1>
                  <p className="text-sm text-secondary font-arabic opacity-90 leading-tight">
                    للطباعة والنشر
                  </p>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-reverse space-x-6">
              <NavLinks />
              
              {/* Admin Panel Button - Next to navigation tabs - Only for specific admin */}
              {showAdminPanel && (
                <Link href="/admin/dashboard">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex items-center gap-2 text-primary border-primary hover:bg-primary hover:text-white"
                  >
                    <Shield size={16} />
                    لوحة الإدارة
                  </Button>
                </Link>
              )}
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
                    
                    {/* Admin Panel Button for Mobile - Only visible to specific admin account */}
                    {showAdminPanel && (
                      <Link href="/admin/dashboard" onClick={() => setMobileMenuOpen(false)}>
                        <Button 
                          variant="outline" 
                          className="w-full justify-start text-primary border-primary hover:bg-primary hover:text-white"
                        >
                          <Shield className="ml-2" size={16} />
                          لوحة الإدارة
                        </Button>
                      </Link>
                    )}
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
