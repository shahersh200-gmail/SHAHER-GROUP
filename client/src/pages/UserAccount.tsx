import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Package, Crown, Users, Calendar, Award, LogOut } from "lucide-react";
import { formatPrice, formatDate, formatPhoneNumber } from "@/lib/utils";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { Order, ClubMembership } from "@/lib/types";

interface UserAccountProps {
  user: any;
}

export default function UserAccount({ user }: UserAccountProps) {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: orders, isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const { data: membershipData, isLoading: membershipLoading } = useQuery<{
    membership: ClubMembership;
    referredMembers: any[];
    referralRewards: number;
  }>({
    queryKey: ["/api/club/membership"],
    retry: false,
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/logout");
    },
    onSuccess: () => {
      // Clear all cached data
      queryClient.clear();
      // Redirect to home page
      setLocation("/");
      toast({
        title: "تم تسجيل الخروج",
        description: "تم تسجيل خروجك بنجاح",
        duration: 3000,
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطأ في تسجيل الخروج",
        description: error.message || "حدث خطأ أثناء تسجيل الخروج",
        variant: "destructive",
        duration: 3000,
      });
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const getOrderStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary" className="bg-warning text-warning-foreground">قيد المراجعة</Badge>;
      case "confirmed":
        return <Badge variant="default" className="bg-primary text-white">مؤكد</Badge>;
      case "shipped":
        return <Badge variant="default" className="bg-blue-500 text-white">تم الشحن</Badge>;
      case "delivered":
        return <Badge variant="default" className="bg-success text-white">مكتمل</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (ordersLoading && membershipLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <Skeleton className="h-16 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
        <Skeleton className="h-48" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center relative">
        <div className="flex justify-center mb-4">
          <User className="text-primary" size={48} />
        </div>
        <h2 className="text-3xl font-bold text-secondary mb-4 font-arabic">
          حسابي
        </h2>
        <p className="text-xl text-gray-600 mb-4">
          إدارة حسابك ومعلوماتك الشخصية
        </p>
        
        {/* Logout Button - Alternative placement */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
            className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
          >
            <LogOut size={18} />
            {logoutMutation.isPending ? "جاري تسجيل الخروج..." : "تسجيل الخروج"}
          </Button>
        </div>
      </div>

      {/* User Info Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-reverse space-x-4 mb-6">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <User className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-secondary">{user.fullName}</h3>
              <p className="text-gray-600">{formatPhoneNumber(user.phoneNumber)}</p>
              <p className="text-sm text-gray-500">{user.address}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Orders */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Package className="ml-2 text-primary" size={24} />
              طلباتي
            </CardTitle>
          </CardHeader>
          <CardContent>
            {ordersLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : !orders || orders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package size={48} className="mx-auto mb-4 text-gray-300" />
                <p>لا توجد طلبات حتى الآن</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {orders.slice(0, 5).map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">طلب #{order.id}</p>
                      <p className="text-sm text-gray-600">
                        {order.orderItems.length} كتاب - {formatPrice(order.totalAmount)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    {getOrderStatusBadge(order.status)}
                  </div>
                ))}
                {orders.length > 5 && (
                  <p className="text-sm text-gray-500 text-center">
                    و {orders.length - 5} طلبات أخرى...
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Club Membership */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Crown className="ml-2 text-primary" size={24} />
              عضوية نادي المعرفة
            </CardTitle>
          </CardHeader>
          <CardContent>
            {membershipLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-6" />
                ))}
              </div>
            ) : !membershipData ? (
              <div className="text-center py-8 text-gray-500">
                <Crown size={48} className="mx-auto mb-4 text-gray-300" />
                <p className="mb-4">لست عضواً في نادي المعرفة بعد</p>
                <Button className="bg-primary hover:bg-primary/90">
                  انضم الآن
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">حالة العضوية:</span>
                  <Badge className="bg-success text-white">
                    {membershipData.membership.isActive ? "نشطة" : "غير نشطة"}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">تاريخ انتهاء العضوية:</span>
                  <span>{formatDate(membershipData.membership.expirationDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">كود العضو:</span>
                  <span className="font-mono text-primary font-bold">
                    {membershipData.membership.clubCode.code}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">مشاركات السحب الأساسية:</span>
                  <span className="font-bold">1</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">إجمالي مشاركات السحب:</span>
                  <span className="font-bold text-primary">{membershipData.totalDrawEntries || 1}</span>
                </div>
                {membershipData.drawEntriesPurchases && membershipData.drawEntriesPurchases.length > 0 && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold mb-2">مشتريات فرص الفوز:</h4>
                    <div className="space-y-2">
                      {membershipData.drawEntriesPurchases.slice(0, 3).map((purchase: any, index: number) => (
                        <div key={purchase.id} className="flex justify-between text-sm">
                          <span>{purchase.entriesCount} فرصة - {purchase.status === 'confirmed' ? 'مؤكدة' : 'في الانتظار'}</span>
                          <span className="text-gray-500">{formatDate(purchase.createdAt)}</span>
                        </div>
                      ))}
                      {membershipData.drawEntriesPurchases.length > 3 && (
                        <p className="text-sm text-gray-500 text-center">
                          و {membershipData.drawEntriesPurchases.length - 3} مشتريات أخرى...
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Referrals Section */}
      {membershipData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="ml-2 text-primary" size={24} />
              الإحالات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-primary mb-1">
                  {membershipData.referredMembers.length}
                </div>
                <p className="text-sm text-gray-600">عدد المُحالين</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-success mb-1">
                  {membershipData.referralRewards}
                </div>
                <p className="text-sm text-gray-600">المكافآت المستحقة (جنيه)</p>
              </div>
            </div>

            {membershipData.referredMembers.length > 0 ? (
              <div>
                <h5 className="font-medium mb-3">الأعضاء المُحالين:</h5>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {membershipData.referredMembers.map((member: any) => (
                    <div 
                      key={member.id} 
                      className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm"
                    >
                      <span>{member.user.fullName}</span>
                      <span className="font-mono text-gray-600">{member.clubCode.code}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500">
                <p>لم تقم بإحالة أي أعضاء بعد</p>
              </div>
            )}

            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-700">
                💡 تحتاج إلى {Math.max(0, 5 - membershipData.referredMembers.length)} إحالات إضافية للحصول على مكافأة 100 جنيه
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Account Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="text-center">
          <CardContent className="p-4">
            <Package className="mx-auto mb-2 text-primary" size={24} />
            <div className="text-xl font-bold">{orders?.length || 0}</div>
            <p className="text-sm text-gray-600">إجمالي الطلبات</p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-4">
            <Calendar className="mx-auto mb-2 text-primary" size={24} />
            <div className="text-xl font-bold">{formatDate(user.createdAt).split(' ')[2]}</div>
            <p className="text-sm text-gray-600">سنة الانضمام</p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-4">
            <Award className="mx-auto mb-2 text-primary" size={24} />
            <div className="text-xl font-bold">
              {membershipData?.membership ? membershipData.membership.drawEntries : 0}
            </div>
            <p className="text-sm text-gray-600">مشاركات السحب</p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-4">
            <Users className="mx-auto mb-2 text-primary" size={24} />
            <div className="text-xl font-bold">
              {membershipData?.referredMembers.length || 0}
            </div>
            <p className="text-sm text-gray-600">الإحالات</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
