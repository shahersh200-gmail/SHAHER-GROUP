import { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";

// Pages
import Home from "@/pages/Home";
import Categories from "@/pages/Categories";
import KnowledgeClub from "@/pages/KnowledgeClub";
import Prizes from "@/pages/Prizes";
import About from "@/pages/About";
import UserAccount from "@/pages/UserAccount";
import NotFound from "@/pages/not-found";

// Admin Pages
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminUsers from "@/pages/AdminUsers";
import AdminMemberships from "@/pages/AdminMemberships";

// Components
import Layout from "@/components/Layout";
import CartModal from "@/components/CartModal";
import AuthModal from "@/components/AuthModal";

// Hooks
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

function Router() {
  const { user, isLoading: authLoading } = useAuth();
  const {
    cartItems,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    getTotalItems,
    placeOrder,
    isPlacingOrder
  } = useCart();
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const { toast } = useToast();

  const handleAddToCart = (book: any) => {
    addToCart(book);
    toast({
      title: "تم إضافة الكتاب",
      description: `تم إضافة "${book.title}" إلى السلة`,
      duration: 2000,
    });
  };

  const handleCartClick = () => {
    setIsCartOpen(true);
  };

  const handleLoginClick = () => {
    setIsAuthOpen(true);
  };

  const handleClubClick = () => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    // Navigate to club page will be handled by the button in Layout
  };

  const handleCheckout = async (paymentMethod: string, receiptFile: File) => {
    if (!user) {
      toast({
        title: "يجب تسجيل الدخول",
        description: "يرجى تسجيل الدخول أولاً لإتمام الشراء",
        variant: "destructive",
      });
      setIsAuthOpen(true);
      return;
    }

    try {
      await placeOrder(paymentMethod, receiptFile);
      setIsCartOpen(false);
      clearCart();
      toast({
        title: "تم إنشاء الطلب بنجاح",
        description: "شكراً لتسوقك مع روائع للنشر والتوزيع. سيتم التواصل معك خلال 24 ساعة لتأكيد الطلب وشحن الكتب.",
        duration: 5000,
      });
    } catch (error: any) {
      toast({
        title: "خطأ في إنشاء الطلب",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-white text-xl">📚</span>
          </div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <Layout
      user={user}
      cartItemsCount={getTotalItems()}
      onCartClick={handleCartClick}
      onLoginClick={handleLoginClick}
      onClubClick={handleClubClick}
    >
      <Switch>
        <Route path="/" component={() => <Home onAddToCart={handleAddToCart} />} />
        <Route path="/categories" component={() => <Categories onAddToCart={handleAddToCart} />} />
        <Route path="/club" component={() => <KnowledgeClub user={user} />} />
        <Route path="/prizes" component={Prizes} />
        <Route path="/about" component={About} />
        <Route path="/account" component={() => user ? <UserAccount user={user} /> : <NotFound />} />
        <Route component={NotFound} />
      </Switch>

      {/* Cart Modal */}
      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
        onCheckout={handleCheckout}
        isLoading={isPlacingOrder}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
