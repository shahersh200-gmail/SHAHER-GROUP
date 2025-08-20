import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface Admin {
  id: number;
  name: string;
  phoneNumber: string;
  role: string;
}

interface AdminContextType {
  admin: Admin | null;
  isLoading: boolean;
  logout: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const queryClient = useQueryClient();

  const { data: adminData, isLoading } = useQuery({
    queryKey: ["/api/admin/me"],
    queryFn: async () => {
      try {
        const response = await apiRequest("GET", "/api/admin/me");
        return response.json();
      } catch (error) {
        // 401 or any failure means not admin/not logged in
        return null;
      }
    },
    retry: false,
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      try {
        await apiRequest("POST", "/api/logout");
      } catch (error) {
        console.error('Logout failed:', error);
      }
      
      // Clear all admin and user data
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminData');
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
    },
    onSuccess: () => {
      setAdmin(null);
      queryClient.clear();
      window.location.href = "/admin/login";
    },
  });

  useEffect(() => {
    if (adminData) {
      console.log('📊 Admin data received:', adminData);
      // Security check: Only allow admin access for specific phone number
      if (adminData.phoneNumber === "01044444444" && adminData.isAdmin) {
        console.log('✅ Admin access granted');
        setAdmin(adminData);
      } else {
        console.log('❌ Admin access denied - Invalid credentials or not admin');
        setAdmin(null);
        // Clear invalid admin data
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminData');
      }
    } else {
      console.log('📊 No admin data found');
      setAdmin(null);
    }
  }, [adminData]);

  const logout = () => {
    logoutMutation.mutate();
  };

  return (
    <AdminContext.Provider value={{ admin, isLoading, logout }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}