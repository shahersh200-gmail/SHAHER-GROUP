import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { AdminProvider } from "@/hooks/useAdmin";

// Pages
import Home from "@/pages/Home";
import Categories from "@/pages/Categories";
import KnowledgeClub from "@/pages/KnowledgeClub";
import Prizes from "@/pages/Prizes";
import About from "@/pages/About";
import UserAccount from "@/pages/UserAccount";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";

// Admin Pages
// import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminUsers from "@/pages/AdminUsers";
import AdminMemberships from "@/pages/AdminMemberships";
import AdminOrders from "@/pages/AdminOrders";
import AdminDrawEntries from "@/pages/AdminDrawEntries";
import AdminBooks from "@/pages/AdminBooks";

// Components
import Layout from "@/components/Layout";
import CartModal from "@/components/CartModal";
import AuthModal from "@/components/AuthModal";
import AdminProtectedRoute from "@/components/AdminProtectedRoute";

// Hooks
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

function AdminRouter() {
  return (
    <Switch>
      <Route path="/admin/dashboard">
        <AdminProtectedRoute>
          <AdminDashboard />
        </AdminProtectedRoute>
      </Route>
      <Route path="/admin/users">
        <AdminProtectedRoute>
          <AdminUsers />
        </AdminProtectedRoute>
      </Route>
      <Route path="/admin/memberships">
        <AdminProtectedRoute>
          <AdminMemberships />
        </AdminProtectedRoute>
      </Route>
      <Route path="/admin/orders">
        <AdminProtectedRoute>
          <AdminOrders />
        </AdminProtectedRoute>
      </Route>
      <Route path="/admin/draw-entries">
        <AdminProtectedRoute>
          <AdminDrawEntries />
        </AdminProtectedRoute>
      </Route>
      <Route path="/admin/books">
        <AdminProtectedRoute>
          <AdminBooks />
        </AdminProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function PublicRouter() {
  const { user, isLoading: authLoading } = useAuth();
  const [location, setLocation] = useLocation();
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
  
  // إلغاء تحويل الأدمن تلقائياً إلى لوحة التحكم - سيستخدم زر الهيدر للدخول يدوياً
  // سابقاً كان هنا useEffect يقوم بتحويل الأدمن إلى /admin/dashboard، تم إزالته حسب المطلوب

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
        <Route path="/login" component={Login} />
        <Route path="/" component={() => user ? <Home onAddToCart={handleAddToCart} /> : <Login />} />
        <Route path="/categories" component={() => user ? <Categories onAddToCart={handleAddToCart} /> : <Login />} />
        <Route path="/club" component={() => user ? <KnowledgeClub user={user} /> : <Login />} />
        <Route path="/prizes" component={() => user ? <Prizes /> : <Login />} />
        <Route path="/about" component={() => user ? <About /> : <Login />} />
        <Route path="/account" component={() => user ? <UserAccount user={user} /> : <Login />} />
        <Route component={() => <Login />} />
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

function MainRouter() {
  return (
    <Switch>
      {/* Admin Routes - Must come first to match /admin paths */}
      {/* Removed dedicated admin login route: admin login happens via normal Login/Auth */}
      <Route path="/admin/:rest*">
        <AdminRouter />
      </Route>
      
      {/* Public Routes */}
      <Route>
        <PublicRouter />
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AdminProvider>
          <MainRouter />
        </AdminProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;