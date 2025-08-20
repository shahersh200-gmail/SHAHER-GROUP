import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Gift, 
  Search, 
  ArrowLeft, 
  Check, 
  X, 
  Eye, 
  Trophy,
  Clock,
  DollarSign,
  Users
} from "lucide-react";
import { Link } from "wouter";
import { useAdmin } from "@/hooks/useAdmin";
import { useAuth } from "@/hooks/useAuth";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface DrawEntriesPurchase {
  id: number;
  userId: number;
  clubMembershipId: number;
  entriesCount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentReceiptUrl: string;
  status: string;
  createdAt: string;
  user: {
    id: number;
    fullName: string;
    phoneNumber: string;
  };
  clubMembership: {
    id: number;
    drawEntries: number;
  };
}

export default function AdminDrawEntries() {
  const { admin } = useAdmin();
  const { user } = useAuth();
  const userIsAdmin = !!(user && user.isAdmin && user.phoneNumber === "01044444444");
  const isAuthorized = (admin && admin.phoneNumber === "01044444444") || userIsAdmin;
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPurchase, setSelectedPurchase] = useState<DrawEntriesPurchase | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Security check: Only allow access for specific admin phone number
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

  const { data: purchases, isLoading } = useQuery<DrawEntriesPurchase[]>({
    queryKey: ["admin-draw-entries-purchases"],
    queryFn: async () => {
      const response = await fetch("/api/admin/draw-entries-purchases", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch draw entries purchases");
      return response.json();
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ purchaseId, status }: { purchaseId: number; status: string }) => {
      const response = await fetch(`/api/admin/draw-entries-purchases/${purchaseId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
    },
    onSuccess: () => {
      toast({ title: "تم تحديث حالة الشراء بنجاح" });
      queryClient.invalidateQueries({ queryKey: ["admin-draw-entries-purchases"] });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في التحديث",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredPurchases = purchases?.filter(purchase => {
    const matchesSearch = 
      purchase.user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      purchase.id.toString().includes(searchTerm);
    
    const matchesStatus = statusFilter === "all" || purchase.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }) || [];

  const pendingPurchases = purchases?.filter(p => p.status === 'pending').length || 0;
  const confirmedPurchases = purchases?.filter(p => p.status === 'confirmed').length || 0;
  const totalEntries = purchases?.reduce((sum, p) => p.status === 'confirmed' ? sum + p.entriesCount : sum, 0) || 0;
  const totalRevenue = purchases?.reduce((sum, p) => p.status === 'confirmed' ? sum + parseFloat(p.totalAmount) : sum, 0) || 0;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: "في الانتظار", variant: "secondary" as const, color: "bg-yellow-500" },
      confirmed: { label: "مؤكد", variant: "default" as const, color: "bg-green-500" },
      rejected: { label: "مرفوض", variant: "destructive" as const, color: "bg-red-500" },
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <Badge variant={config.variant} className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const handleUpdateStatus = (purchaseId: number, status: string) => {
    updateStatusMutation.mutate({ purchaseId, status });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-4">
              <Link href="/admin/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 ml-2" />
                  العودة للوحة التحكم
                </Button>
              </Link>
              <div className="flex items-center">
                <Gift className="h-6 w-6 text-primary ml-2" />
                <h1 className="text-2xl font-bold text-gray-900">إدارة مشتريات فرص الفوز</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي المشتريات</CardTitle>
              <Gift className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{purchases?.length || 0}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">في الانتظار</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{pendingPurchases}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">فرص الفوز المؤكدة</CardTitle>
              <Trophy className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{totalEntries}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي الإيرادات</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{totalRevenue.toFixed(2)} ج.م</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex items-center space-x-2 flex-1">
                <Search className="h-4 w-4 text-gray-400" />
                <Input
                  placeholder="البحث برقم الشراء، اسم العضو أو الإيميل..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1"
                />
              </div>
              <div className="min-w-[200px]">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="تصفية حسب الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الحالات</SelectItem>
                    <SelectItem value="pending">في الانتظار</SelectItem>
                    <SelectItem value="confirmed">مؤكد</SelectItem>
                    <SelectItem value="rejected">مرفوض</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Purchases Table */}
        <Card>
          <CardHeader>
            <CardTitle>قائمة مشتريات فرص الفوز ({filteredPurchases.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">جاري التحميل...</div>
            ) : filteredPurchases.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchTerm || statusFilter !== "all" ? "لا توجد نتائج للبحث" : "لا توجد مشتريات"}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>رقم الشراء</TableHead>
                      <TableHead>العضو</TableHead>
                      <TableHead>عدد الفرص</TableHead>
                      <TableHead>المبلغ</TableHead>
                      <TableHead>طريقة الدفع</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>التاريخ</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPurchases.map((purchase) => (
                      <TableRow key={purchase.id}>
                        <TableCell className="font-medium">#{purchase.id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{purchase.user.fullName}</div>
                            <div className="text-sm text-gray-500">{purchase.user.phoneNumber}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="flex items-center w-fit">
                            <Trophy className="h-3 w-3 ml-1" />
                            {purchase.entriesCount} فرصة
                          </Badge>
                        </TableCell>
                        <TableCell className="font-bold text-green-600">
                          {parseFloat(purchase.totalAmount).toFixed(2)} ج.م
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {purchase.paymentMethod === 'vodafone' ? 'فودافون كاش' : 'إنستا باي'}
                          </Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(purchase.status)}</TableCell>
                        <TableCell>{formatDate(purchase.createdAt)}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => setSelectedPurchase(purchase)}
                                >
                                  <Eye className="h-3 w-3" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-lg">
                                <DialogHeader>
                                  <DialogTitle>تفاصيل شراء فرص الفوز #{selectedPurchase?.id}</DialogTitle>
                                </DialogHeader>
                                {selectedPurchase && (
                                  <div className="space-y-4">
                                    {/* Customer Info */}
                                    <div>
                                      <h4 className="font-semibold mb-2">بيانات العضو:</h4>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <label className="text-sm font-medium text-gray-500">الاسم</label>
                                          <p>{selectedPurchase.user.fullName}</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-500">رقم الهاتف</label>
                                          <p>{selectedPurchase.user.phoneNumber}</p>
                                        </div>

                                      </div>
                                    </div>

                                    {/* Purchase Details */}
                                    <div>
                                      <h4 className="font-semibold mb-2">تفاصيل الشراء:</h4>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <label className="text-sm font-medium text-gray-500">عدد فرص الفوز</label>
                                          <p className="text-lg font-bold text-primary">{selectedPurchase.entriesCount} فرصة</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-500">المبلغ الإجمالي</label>
                                          <p className="text-lg font-bold text-green-600">{parseFloat(selectedPurchase.totalAmount).toFixed(2)} ج.م</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-500">فرص السحب الحالية</label>
                                          <p className="font-medium">{selectedPurchase.clubMembership.drawEntries}</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-500">طريقة الدفع</label>
                                          <p>{selectedPurchase.paymentMethod === 'vodafone' ? 'فودافون كاش' : 'إنستا باي'}</p>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Payment Receipt */}
                                    <div>
                                      <h4 className="font-semibold mb-2">إيصال الدفع:</h4>
                                      <div>
                                        <a 
                                          href={`/${selectedPurchase.paymentReceiptUrl}`} 
                                          target="_blank" 
                                          rel="noopener noreferrer"
                                          className="text-blue-600 hover:underline inline-flex items-center"
                                        >
                                          <Eye className="h-4 w-4 ml-1" />
                                          عرض الإيصال
                                        </a>
                                      </div>
                                    </div>

                                    {/* Status Actions */}
                                    {selectedPurchase.status === 'pending' && (
                                      <div className="pt-4 border-t">
                                        <h4 className="font-semibold mb-2">إجراءات الموافقة:</h4>
                                        <div className="flex gap-2">
                                          <Button
                                            size="sm"
                                            onClick={() => handleUpdateStatus(selectedPurchase.id, 'confirmed')}
                                            className="bg-green-600 hover:bg-green-700"
                                          >
                                            <Check className="h-4 w-4 ml-1" />
                                            موافقة
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="destructive"
                                            onClick={() => handleUpdateStatus(selectedPurchase.id, 'rejected')}
                                          >
                                            <X className="h-4 w-4 ml-1" />
                                            رفض
                                          </Button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>

                            <Select 
                              value={purchase.status} 
                              onValueChange={(value) => handleUpdateStatus(purchase.id, value)}
                            >
                              <SelectTrigger className="w-[120px] h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">في الانتظار</SelectItem>
                                <SelectItem value="confirmed">مؤكد</SelectItem>
                                <SelectItem value="rejected">مرفوض</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}