import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Crown, 
  Search, 
  ArrowLeft, 
  Check, 
  X, 
  Edit, 
  Trash2, 
  Eye,
  Calendar,
  Users,
  Trophy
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

interface Membership {
  id: number;
  userId: number;
  clubCodeId: number;
  expirationDate: string;
  drawEntries: number;
  referrerCodeId: number | null;
  paymentReceiptUrl: string;
  isActive: boolean;
  createdAt: string;
  user: {
    id: number;
    fullName: string;
    phoneNumber: string;
  };
  clubCode: {
    id: number;
    code: string;
    isUsed: boolean;
  };
}

export default function AdminMemberships() {
  const { admin } = useAdmin();
  const { user } = useAuth();
  const userIsAdmin = !!(user && user.isAdmin && user.phoneNumber === "01044444444");
  const isAuthorized = (admin && admin.phoneNumber === "01044444444") || userIsAdmin;
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMembership, setSelectedMembership] = useState<Membership | null>(null);
  const [editDrawEntries, setEditDrawEntries] = useState<number>(1);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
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

  const { data: memberships, isLoading } = useQuery<Membership[]>({
    queryKey: ["admin-memberships"],
    queryFn: async () => {
      const response = await fetch("/api/admin/memberships", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch memberships");
      return response.json();
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ membershipId, isActive }: { membershipId: number; isActive: boolean }) => {
      const response = await fetch(`/api/admin/memberships/${membershipId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isActive }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
    },
    onSuccess: () => {
      toast({ title: "تم تحديث الحالة بنجاح" });
      queryClient.invalidateQueries({ queryKey: ["admin-memberships"] });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في التحديث",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateDrawEntriesMutation = useMutation({
    mutationFn: async ({ membershipId, drawEntries }: { membershipId: number; drawEntries: number }) => {
      const response = await fetch(`/api/admin/memberships/${membershipId}/entries`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ drawEntries }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
    },
    onSuccess: () => {
      toast({ title: "تم تحديث فرص السحب بنجاح" });
      queryClient.invalidateQueries({ queryKey: ["admin-memberships"] });
      setIsEditDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في التحديث",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMembershipMutation = useMutation({
    mutationFn: async (membershipId: number) => {
      const response = await fetch(`/api/admin/memberships/${membershipId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
    },
    onSuccess: () => {
      toast({ title: "تم حذف العضوية بنجاح" });
      queryClient.invalidateQueries({ queryKey: ["admin-memberships"] });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في الحذف",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredMemberships = memberships?.filter(membership =>
    membership.user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    membership.clubCode.code.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const activeMemberships = memberships?.filter(m => m.isActive).length || 0;
  const expiredMemberships = memberships?.filter(m => 
    new Date(m.expirationDate) <= new Date()
  ).length || 0;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isExpired = (dateString: string) => {
    return new Date(dateString) <= new Date();
  };

  const handleUpdateStatus = (membershipId: number, isActive: boolean) => {
    updateStatusMutation.mutate({ membershipId, isActive });
  };

  const handleEditDrawEntries = (membership: Membership) => {
    setSelectedMembership(membership);
    setEditDrawEntries(membership.drawEntries);
    setIsEditDialogOpen(true);
  };

  const handleSaveDrawEntries = () => {
    if (selectedMembership) {
      updateDrawEntriesMutation.mutate({
        membershipId: selectedMembership.id,
        drawEntries: editDrawEntries,
      });
    }
  };

  const handleDeleteMembership = (membershipId: number) => {
    if (confirm("هل أنت متأكد من حذف هذه العضوية؟")) {
      deleteMembershipMutation.mutate(membershipId);
    }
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
                <Crown className="h-6 w-6 text-primary ml-2" />
                <h1 className="text-2xl font-bold text-gray-900">إدارة عضويات النادي</h1>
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
              <CardTitle className="text-sm font-medium">إجمالي العضويات</CardTitle>
              <Crown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{memberships?.length || 0}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">العضويات النشطة</CardTitle>
              <Check className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{activeMemberships}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">العضويات المنتهية</CardTitle>
              <X className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{expiredMemberships}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">نتائج البحث</CardTitle>
              <Search className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredMemberships.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4 text-gray-400" />
              <Input
                placeholder="البحث بالاسم، الإيميل أو كود العضوية..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
            </div>
          </CardContent>
        </Card>

        {/* Memberships Table */}
        <Card>
          <CardHeader>
            <CardTitle>قائمة العضويات ({filteredMemberships.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">جاري التحميل...</div>
            ) : filteredMemberships.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchTerm ? "لا توجد نتائج للبحث" : "لا توجد عضويات"}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>كود العضوية</TableHead>
                      <TableHead>العضو</TableHead>
                      <TableHead>تاريخ الانتهاء</TableHead>
                      <TableHead>فرص السحب</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>تاريخ الانضمام</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMemberships.map((membership) => (
                      <TableRow key={membership.id}>
                        <TableCell className="font-mono font-bold text-primary">
                          {membership.clubCode.code}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{membership.user.fullName}</div>
                            <div className="text-sm text-gray-500">{membership.user.phoneNumber}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={isExpired(membership.expirationDate) ? "text-red-600" : "text-green-600"}>
                            {formatDate(membership.expirationDate)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="flex items-center w-fit">
                            <Trophy className="h-3 w-3 ml-1" />
                            {membership.drawEntries + 1}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={membership.isActive ? "default" : "destructive"}
                            className={membership.isActive ? "bg-green-500" : ""}
                          >
                            {membership.isActive ? "نشطة" : "معطلة"}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(membership.createdAt)}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => setSelectedMembership(membership)}
                                >
                                  <Eye className="h-3 w-3" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>تفاصيل العضوية</DialogTitle>
                                </DialogHeader>
                                {selectedMembership && (
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <label className="text-sm font-medium text-gray-500">كود العضوية</label>
                                        <p className="text-lg font-mono font-bold text-primary">{selectedMembership.clubCode.code}</p>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium text-gray-500">العضو</label>
                                        <p className="text-lg">{selectedMembership.user.fullName}</p>
                                      </div>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-500">رقم الهاتف</label>
                                      <p>{selectedMembership.user.phoneNumber}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <label className="text-sm font-medium text-gray-500">تاريخ الانتهاء</label>
                                        <p className={isExpired(selectedMembership.expirationDate) ? "text-red-600" : "text-green-600"}>
                                          {formatDate(selectedMembership.expirationDate)}
                                        </p>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium text-gray-500">فرص السحب</label>
                                        <p className="text-lg font-bold">{selectedMembership.drawEntries + 1}</p>
                                        <p className="text-xs text-gray-500">({selectedMembership.drawEntries} مشتراة + 1 اشتراك)</p>
                                      </div>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-500">إيصال الدفع</label>
                                      <div className="mt-2">
                                        <a 
                                          href={`/${selectedMembership.paymentReceiptUrl}`} 
                                          target="_blank" 
                                          rel="noopener noreferrer"
                                          className="text-blue-600 hover:underline"
                                        >
                                          عرض الإيصال
                                        </a>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>

                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleEditDrawEntries(membership)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>

                            <Button 
                              variant={membership.isActive ? "destructive" : "default"}
                              size="sm"
                              onClick={() => handleUpdateStatus(membership.id, !membership.isActive)}
                            >
                              {membership.isActive ? <X className="h-3 w-3" /> : <Check className="h-3 w-3" />}
                            </Button>

                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={() => handleDeleteMembership(membership.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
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

      {/* Edit Draw Entries Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل فرص السحب المشتراة</DialogTitle>
            <DialogDescription>
              تعديل عدد فرص السحب المشتراة للعضو: {selectedMembership?.user.fullName}
              <br />
              <span className="text-xs text-gray-500">ملاحظة: سيتم إضافة فرصة الاشتراك الأساسية (1) تلقائياً</span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">عدد فرص السحب المشتراة</label>
              <Input
                type="number"
                value={editDrawEntries}
                onChange={(e) => setEditDrawEntries(parseInt(e.target.value) || 0)}
                min="0"
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">
                إجمالي فرص السحب: {editDrawEntries + 1} ({editDrawEntries} مشتراة + 1 اشتراك)
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button 
              onClick={handleSaveDrawEntries}
              disabled={updateDrawEntriesMutation.isPending}
            >
              {updateDrawEntriesMutation.isPending ? "جاري الحفظ..." : "حفظ التغييرات"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}