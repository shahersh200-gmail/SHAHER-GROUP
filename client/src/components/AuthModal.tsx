import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { validateEgyptianPhone, isValidFullName } from "@/lib/utils";
import { LogIn, UserPlus } from "lucide-react";
import { useLocation } from "wouter";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState("login");
  const [loginData, setLoginData] = useState({
    phoneNumber: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState({
    fullName: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    address: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [location, setLocation] = useLocation();

  const loginMutation = useMutation({
    mutationFn: async (data: typeof loginData) => {
      const response = await apiRequest("POST", "/api/login", data);
      return response.json();
    },
    onSuccess: async (data: any) => {
      toast({
        title: "تم تسجيل الدخول بنجاح",
        description: "مرحباً بك مرة أخرى",
      });
      // Refresh both user and admin queries so UI picks up admin state immediately
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/api/user"] }),
        queryClient.invalidateQueries({ queryKey: ["/api/admin/me"] }),
      ]);
      // لا تحويل تلقائي نحو لوحة الإدارة - دائماً أعد التوجيه للتطبيق
      setLocation("/");
      onClose();
      resetForms();
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في تسجيل الدخول",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: typeof registerData) => {
      // Eliminar confirmPassword antes de enviar los datos
      const { confirmPassword, ...registerDataToSend } = data;
      const response = await apiRequest("POST", "/api/register", registerDataToSend);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "تم التسجيل بنجاح",
        description: "مرحباً بكم في مؤسسة رؤية للطباعة والنشر والتوزيع",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      onClose();
      resetForms();
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في التسجيل",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForms = () => {
    setLoginData({ phoneNumber: "", password: "" });
    setRegisterData({
      fullName: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
      address: "",
    });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateEgyptianPhone(loginData.phoneNumber)) {
      toast({
        title: "رقم هاتف غير صحيح",
        description: "يجب أن يكون رقم هاتف مصري صحيح (01xxxxxxxxx)",
        variant: "destructive",
      });
      return;
    }

    if (!/^[0-9]{6}$/.test(loginData.password)) {
      toast({
        title: "كلمة مرور غير صحيحة",
        description: "كلمة المرور يجب أن تكون 6 أرقام فقط",
        variant: "destructive",
      });
      return;
    }

    loginMutation.mutate(loginData);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isValidFullName(registerData.fullName)) {
      toast({
        title: "اسم غير صحيح",
        description: "يجب أن يكون الاسم ثلاثي (ثلاث كلمات فقط)",
        variant: "destructive",
      });
      return;
    }

    if (!validateEgyptianPhone(registerData.phoneNumber)) {
      toast({
        title: "رقم هاتف غير صحيح",
        description: "يجب أن يكون رقم هاتف مصري صحيح (01xxxxxxxxx)",
        variant: "destructive",
      });
      return;
    }

    if (!/^[0-9]{6}$/.test(registerData.password)) {
      toast({
        title: "كلمة مرور غير صحيحة",
        description: "كلمة المرور يجب أن تكون 6 أرقام فقط",
        variant: "destructive",
      });
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      toast({
        title: "كلمات المرور غير متطابقة",
        description: "يجب أن تكون كلمة المرور وتأكيد كلمة المرور متطابقتين",
        variant: "destructive",
      });
      return;
    }

    if (registerData.address.trim().length < 10) {
      toast({
        title: "عنوان غير مكتمل",
        description: "يجب إدخال عنوان مفصل (أكثر من 10 أحرف)",
        variant: "destructive",
      });
      return;
    }

    registerMutation.mutate(registerData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-secondary text-center font-arabic">
            دخول / تسجيل جديد
          </DialogTitle>
          <DialogDescription className="text-center">
            تسجيل دخول أو إنشاء حساب جديد
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login" className="flex items-center space-x-reverse space-x-2">
              <LogIn size={16} />
              <span>دخول</span>
            </TabsTrigger>
            <TabsTrigger value="register" className="flex items-center space-x-reverse space-x-2">
              <UserPlus size={16} />
              <span>تسجيل جديد</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="loginPhone">رقم الهاتف</Label>
                <Input
                  id="loginPhone"
                  type="tel"
                  placeholder="01xxxxxxxxx"
                  value={loginData.phoneNumber}
                  onChange={(e) => setLoginData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="loginPassword">كلمة المرور (6 أرقام)</Label>
                <Input
                  id="loginPassword"
                  type="password"
                  placeholder="••••••"
                  maxLength={6}
                  value={loginData.password}
                  onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                  required
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "جاري تسجيل الدخول..." : "دخول"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register">
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <Label htmlFor="fullName">الاسم الثلاثي</Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="الاسم الأول الأوسط الأخير"
                  value={registerData.fullName}
                  onChange={(e) => setRegisterData(prev => ({ ...prev, fullName: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="registerPhone">رقم الهاتف المصري</Label>
                <Input
                  id="registerPhone"
                  type="tel"
                  placeholder="01xxxxxxxxx"
                  value={registerData.phoneNumber}
                  onChange={(e) => setRegisterData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="registerPassword">كلمة المرور (6 أرقام فقط)</Label>
                <Input
                  id="registerPassword"
                  type="password"
                  placeholder="••••••"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={registerData.password}
                  onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="confirmPassword">تأكيد كلمة المرور</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••"
                  maxLength={6}
                  value={registerData.confirmPassword}
                  onChange={(e) => setRegisterData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="address">العنوان</Label>
                <Textarea
                  id="address"
                  placeholder="العنوان التفصيلي"
                  rows={3}
                  value={registerData.address}
                  onChange={(e) => setRegisterData(prev => ({ ...prev, address: e.target.value }))}
                  required
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90"
                disabled={registerMutation.isPending}
              >
                {registerMutation.isPending ? "جاري التسجيل..." : "تسجيل جديد"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
