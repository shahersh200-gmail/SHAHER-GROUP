import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/hooks/useAdmin";
import { useAuth } from "@/hooks/useAuth";
import { 
  Users, 
  Crown, 
  ShoppingCart, 
  Gift, 
  Book, 
  DollarSign,
  Activity,
  LogOut,
  Settings,
  BarChart3
} from "lucide-react";
import { Link, useLocation } from "wouter";

interface DashboardStats {
  totalUsers: number;
  totalMemberships: number;
  activeMemberships: number;
  totalOrders: number;
  pendingOrders: number;
  totalEntriesPurchases: number;
  pendingEntriesPurchases: number;
  totalRevenue: number;
}

export default function AdminDashboard() {
  const { admin, logout } = useAdmin();
  const { user, isLoading: userLoading } = useAuth();

  // Allow access if either admin context is valid OR user context indicates admin
  const userIsAdmin = !!(user && user.isAdmin && user.phoneNumber === "01044444444");
  const isAuthorized = (admin && admin.phoneNumber === "01044444444") || userIsAdmin;

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">غير مصرح لك بالوصول</h1>
          <p className="text-gray-600 mb-4">ليس لديك صلاحية للوصول إلى لوحة التحكم</p>
          <Link href="/">
            <Button>العودة للرئيسية</Button>
          </Link>
        </div>
      </div>
    );
  }

  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["admin-dashboard-stats"],
    queryFn: async () => {
      const response = await fetch("/api/admin/dashboard/stats", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json();
    },
  });

  const statsCards = [
    {
      title: "إجمالي المستخدمين",
      value: stats?.totalUsers || 0,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      link: "/admin/users",
    },
    {
      title: "العضويات النشطة",
      value: `${stats?.activeMemberships || 0} / ${stats?.totalMemberships || 0}`,
      icon: Crown,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
      link: "/admin/memberships",
    },
    {
      title: "الطلبات المعلقة",
      value: `${stats?.pendingOrders || 0} / ${stats?.totalOrders || 0}`,
      icon: ShoppingCart,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      link: "/admin/orders",
    },
    {
      title: "فرص الفوز المعلقة",
      value: `${stats?.pendingEntriesPurchases || 0} / ${stats?.totalEntriesPurchases || 0}`,
      icon: Gift,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      link: "/admin/draw-entries",
    },
    {
      title: "إجمالي الإيرادات",
      value: `${stats?.totalRevenue?.toFixed(2) || 0} ج.م`,
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-50",
      link: "#",
    },
  ];

  const quickActions = [
    {
      title: "إدارة المستخدمين",
      description: "عرض وإدارة حسابات المستخدمين",
      icon: Users,
      link: "/admin/users",
      color: "bg-blue-500",
    },
    {
      title: "إدارة العضويات",
      description: "متابعة اشتراكات نادي المعرفة",
      icon: Crown,
      link: "/admin/memberships",
      color: "bg-yellow-500",
    },
    {
      title: "إدارة الطلبات",
      description: "متابعة طلبات الشراء والدفع",
      icon: ShoppingCart,
      link: "/admin/orders",
      color: "bg-orange-500",
    },
    {
      title: "إدارة الكتب",
      description: "إضافة وتعديل الكتب والتصنيفات",
      icon: Book,
      link: "/admin/books",
      color: "bg-indigo-500",
    },
    {
      title: "فرص الفوز",
      description: "إدارة مشتريات فرص الفوز الإضافية",
      icon: Gift,
      link: "/admin/draw-entries",
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Activity className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">لوحة تحكم الإدارة</h1>
                <p className="text-sm text-gray-500">مرحباً بك، {admin?.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Link href="/">
                <Button variant="outline" size="sm">
                  الرجوع للموقع
                </Button>
              </Link>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 ml-2" />
                الإعدادات
              </Button>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4 ml-2" />
                تسجيل الخروج
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
          {statsCards.map((stat, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {isLoading ? "..." : stat.value}
                </div>
                {stat.link !== "#" && (
                  <Link href={stat.link} className="text-sm text-blue-600 hover:underline">
                    عرض التفاصيل
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <BarChart3 className="h-5 w-5 ml-2" />
            الإجراءات السريعة
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quickActions.map((action, index) => (
              <Card key={index} className="hover:shadow-lg transition-all hover:scale-105">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-lg ${action.color} text-white`}>
                      <action.icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {action.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        {action.description}
                      </p>
                      <Link href={action.link}>
                        <Button size="sm" className="w-full">
                          الانتقال
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Activity Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 ml-2" />
              النشاط الأخير
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b">
                <div>
                  <p className="font-medium">طلبات جديدة تحتاج للمراجعة</p>
                  <p className="text-sm text-gray-500">
                    {stats?.pendingOrders || 0} طلبات في انتظار التأكيد
                  </p>
                </div>
                <Link href="/admin/orders">
                  <Button variant="outline" size="sm">مراجعة</Button>
                </Link>
              </div>
              
              <div className="flex items-center justify-between py-2 border-b">
                <div>
                  <p className="font-medium">مشتريات فرص فوز جديدة</p>
                  <p className="text-sm text-gray-500">
                    {stats?.pendingEntriesPurchases || 0} مشتريات تحتاج للتأكيد
                  </p>
                </div>
                <Link href="/admin/draw-entries">
                  <Button variant="outline" size="sm">مراجعة</Button>
                </Link>
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium">إجمالي المستخدمين المسجلين</p>
                  <p className="text-sm text-gray-500">
                    {stats?.totalUsers || 0} مستخدم نشط
                  </p>
                </div>
                <Link href="/admin/users">
                  <Button variant="outline" size="sm">عرض الكل</Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}