import { useLocation } from "wouter";
import { useEffect } from "react";
import { Activity } from "lucide-react";
import { useAdmin } from "@/hooks/useAdmin";
import { useAuth } from "@/hooks/useAuth";

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

export default function AdminProtectedRoute({ children }: AdminProtectedRouteProps) {
  const { admin, isLoading } = useAdmin();
  const { user, isLoading: userLoading } = useAuth();
  const [location, setLocation] = useLocation();

  const userIsAdmin = !!(user && user.isAdmin && user.phoneNumber === "01044444444");

  useEffect(() => {
    if (!isLoading && !userLoading && !admin && !userIsAdmin) {
      setLocation("/");
    }
  }, [admin, userIsAdmin, isLoading, userLoading, setLocation]);

  if (isLoading || userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <p className="text-gray-600">جاري التحقق من صلاحيات الإدارة...</p>
        </div>
      </div>
    );
  }

  if (!admin && !userIsAdmin) {
    return null; // Will redirect to / via useEffect
  }

  return <>{children}</>;
}