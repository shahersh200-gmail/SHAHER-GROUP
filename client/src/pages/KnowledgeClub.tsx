import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Gift, 
  Trophy, 
  Users, 
  Star, 
  Crown,
  Plus,
  Minus
} from "lucide-react";

interface KnowledgeClubProps {
  user?: any;
}

export default function KnowledgeClub({ user }: KnowledgeClubProps) {
  const [referrerCode, setReferrerCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [extraEntries, setExtraEntries] = useState(1);
  const [showPurchaseEntries, setShowPurchaseEntries] = useState(false);
  const [purchasePaymentMethod, setPurchasePaymentMethod] = useState("");
  const [purchaseReceiptFile, setPurchaseReceiptFile] = useState<File | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check user's membership status
  const { data: membershipData } = useQuery({
    queryKey: ["membership", user?.id],
    queryFn: async () => {
      if (!user) return null;
      const response = await fetch("/api/club/membership", {
        credentials: "include",
      });
      if (!response.ok) {
        if (response.status === 404) return null; // No membership
        throw new Error("فشل في جلب بيانات العضوية");
      }
      return response.json();
    },
    enabled: !!user,
  });

  const subscribeMutation = useMutation({
    mutationFn: async (data: { referrerCode?: string; receipt: File }) => {
      const formData = new FormData();
      if (data.referrerCode) {
        formData.append("referrerCode", data.referrerCode);
      }
      formData.append("receipt", data.receipt);

      // Use centralized API helper to ensure base URL and cookies are consistent
      const response = await apiRequest("POST", "/api/club/subscribe", formData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "تم الاشتراك بنجاح!",
        description: data.message,
        duration: 5000,
      });
      // Reset form
      setReferrerCode("");
      setPaymentMethod("");
      setReceiptFile(null);
      setShowPurchaseEntries(true); // Show purchase entries section after subscription
      // Refresh membership data
      if (user) {
        queryClient.invalidateQueries({ queryKey: ["membership", user.id] });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في الاشتراك",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const purchaseEntriesMutation = useMutation({
    mutationFn: async (data: { entriesCount: number; paymentMethod: string; receipt: File }) => {
      try {
        console.log("بدء عملية شراء فرص الفوز:", data);
        
        const formData = new FormData();
        formData.append("entriesCount", data.entriesCount.toString());
        formData.append("paymentMethod", data.paymentMethod);
        formData.append("receipt", data.receipt);

        console.log("إرسال الطلب إلى السيرفر...");
          const response = await apiRequest("POST", "/api/club/purchase-entries", formData);

        console.log("استجابة السيرفر:", response.status, response.statusText);

        const result = await response.json();
        console.log("نجحت العملية:", result);
        return result;
      } catch (error) {
        console.error("خطأ في شراء فرص الفوز:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      toast({
        title: "تم شراء فرص الفوز بنجاح!",
        description: data.message,
        duration: 5000,
      });
      // Reset form
      setExtraEntries(1);
      setPurchasePaymentMethod("");
      setPurchaseReceiptFile(null);
      // Refresh membership data to show updated total entries
      if (user) {
        queryClient.invalidateQueries({ queryKey: ["membership", user.id] });
      }
    },
    onError: (error: Error) => {
      console.error("خطأ في mutation:", error);
      toast({
        title: "خطأ في شراء فرص الفوز",
        description: error.message || "حدث خطأ غير معروف",
        variant: "destructive",
      });
    },
  });

  const handleSubscribe = () => {
    if (!user) {
      toast({
        title: "يجب تسجيل الدخول",
        description: "يرجى تسجيل الدخول أولاً للاشتراك في نادي المعرفة",
        variant: "destructive",
      });
      return;
    }

    if (!paymentMethod || !receiptFile) {
      toast({
        title: "بيانات ناقصة",
        description: "يرجى اختيار طريقة الدفع ورفع إيصال الدفع",
        variant: "destructive",
      });
      return;
    }

    subscribeMutation.mutate({
      referrerCode: referrerCode || undefined,
      receipt: receiptFile,
    });
  };

  const handlePurchaseEntries = () => {
    console.log("بدء handlePurchaseEntries");
    console.log("المستخدم:", user);
    console.log("طريقة الدفع:", purchasePaymentMethod);
    console.log("ملف الإيصال:", purchaseReceiptFile);
    console.log("عدد الفرص:", extraEntries);

    if (!user) {
      toast({
        title: "يجب تسجيل الدخول",
        description: "يرجى تسجيل الدخول أولاً",
        variant: "destructive",
      });
      return;
    }

    if (!purchasePaymentMethod) {
      toast({
        title: "بيانات ناقصة",
        description: "يرجى اختيار طريقة الدفع",
        variant: "destructive",
      });
      return;
    }

    if (!purchaseReceiptFile) {
      toast({
        title: "بيانات ناقصة",
        description: "يرجى رفع إيصال الدفع",
        variant: "destructive",
      });
      return;
    }

    if (extraEntries <= 0) {
      toast({
        title: "بيانات غير صحيحة",
        description: "عدد الفرص يجب أن يكون أكبر من صفر",
        variant: "destructive",
      });
      return;
    }

    console.log("جميع التحققات نجحت، بدء العملية...");
    purchaseEntriesMutation.mutate({
      entriesCount: extraEntries,
      paymentMethod: purchasePaymentMethod,
      receipt: purchaseReceiptFile,
    });
  };

  const entriesPrice = extraEntries * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <Crown className="text-primary" size={48} />
        </div>
        <h2 className="text-3xl font-bold text-secondary mb-4 font-arabic">
          نادي المعرفة
        </h2>
        <p className="text-xl text-gray-600">
          انضم إلى نادي المعرفة واستمتع بالمزايا الحصرية
        </p>
      </div>

      {/* Benefits */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-secondary">
            مزايا العضوية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-reverse space-x-3">
              <Gift className="text-primary mt-1" size={24} />
              <div>
                <h4 className="font-bold mb-2">خصم 20% على جميع الكتب</h4>
                <p className="text-gray-600">استمتع بخصم دائم على جميع مشترياتك</p>
              </div>
            </div>
            <div className="flex items-start space-x-reverse space-x-3">
              <Trophy className="text-primary mt-1" size={24} />
              <div>
                <h4 className="font-bold mb-2">مشاركة في السحوبات الشهرية</h4>
                <p className="text-gray-600">فرصة للفوز بجوائز مالية ورحلة عمرة</p>
              </div>
            </div>
            <div className="flex items-start space-x-reverse space-x-3">
              <Users className="text-primary mt-1" size={24} />
              <div>
                <h4 className="font-bold mb-2">مكافآت الإحالة</h4>
                <p className="text-gray-600">احصل على 100 جنيه عن كل 5 أعضاء جدد</p>
              </div>
            </div>
            <div className="flex items-start space-x-reverse space-x-3">
              <Star className="text-primary mt-1" size={24} />
              <div>
                <h4 className="font-bold mb-2">خدمات حصرية</h4>
                <p className="text-gray-600">أولوية في الحصول على الإصدارات الجديدة</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subscription Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-secondary">
            اشتراك نادي المعرفة
          </CardTitle>
          <div className="text-center">
            <span className="text-3xl font-bold text-primary">100 جنيه</span>
            <span className="text-gray-600 mr-2">لمدة سنتين (مشاركة واحدة في السحب)</span>
          </div>
        </CardHeader>
        <CardContent className="max-w-lg mx-auto space-y-4">
          <div>
            <Label htmlFor="referrerCode">كود الإحالة (اختياري)</Label>
            <Input
              id="referrerCode"
              placeholder="ROEIA1234"
              value={referrerCode}
              onChange={(e) => setReferrerCode(e.target.value)}
            />
          </div>

          <div>
            <Label className="text-base font-medium">اختر طريقة الدفع</Label>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="mt-2">
              <div className="flex items-center space-x-reverse space-x-3">
                <RadioGroupItem value="vodafone" id="vodafone" />
                <Label htmlFor="vodafone" className="cursor-pointer">
                  <div>
                    <span className="font-medium">فودافون كاش</span>
                    <p className="text-sm text-gray-600">حول على: 01026217597 واحتفظ بالإيصال</p>
                  </div>
                </Label>
              </div>
              <div className="flex items-center space-x-reverse space-x-3">
                <RadioGroupItem value="instapay" id="instapay" />
                <Label htmlFor="instapay" className="cursor-pointer">
                  <div>
                    <span className="font-medium">إنستا باي</span>
                    <p className="text-sm text-gray-600">حول على: 01270439417 واحتفظ بالإيصال</p>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {paymentMethod && (
            <div>
              <Label htmlFor="receipt">رفع إيصال الدفع</Label>
              <Input
                id="receipt"
                type="file"
                accept="image/*"
                onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                className="mt-2"
              />
              {receiptFile && (
                <p className="text-sm text-success mt-1">
                  تم اختيار: {receiptFile.name}
                </p>
              )}
            </div>
          )}

          <Button
            onClick={handleSubscribe}
            disabled={subscribeMutation.isPending}
            className="w-full bg-primary hover:bg-primary/90"
          >
            {subscribeMutation.isPending ? "جاري المعالجة..." : "تأكيد الاشتراك"}
          </Button>
        </CardContent>
      </Card>

      {/* Purchase Additional Entries Section - Always show if user is logged in */}
      {user && (
        <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-2 border-primary/20">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-secondary flex items-center gap-2">
              <Trophy className="text-primary" />
              زيادة فرص الفوز
            </CardTitle>
            {membershipData ? (
              <div className="space-y-2">
                <p className="text-green-600 flex items-center gap-2">
                  ✅ أنت عضو نشط في النادي
                </p>
                <p className="text-gray-600">
                  اشترِ فرص إضافية للمشاركة في السحب - فرصك الحالية: <span className="font-bold text-primary">{membershipData.totalDrawEntries || 1}</span>
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-amber-600 flex items-center gap-2">
                  ⚠️ يجب الاشتراك في النادي أولاً
                </p>
                <p className="text-gray-600">
                  اشترِ فرص إضافية للمشاركة في السحب (متاح للأعضاء فقط)
                </p>
              </div>
            )}
          </CardHeader>
          <CardContent className="max-w-lg mx-auto space-y-4">
            <div className="text-center mb-4">
              <span className="text-2xl font-bold text-primary">100 جنيه</span>
              <span className="text-gray-600 mr-2">لكل فرصة فوز إضافية</span>
            </div>

            <div className="flex items-center justify-between">
              <Label>عدد الفرص الإضافية:</Label>
              <div className="flex items-center space-x-reverse space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setExtraEntries(Math.max(1, extraEntries - 1))}
                  disabled={extraEntries <= 1}
                >
                  <Minus size={16} />
                </Button>
                <span className="w-12 text-center font-bold">{extraEntries}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setExtraEntries(extraEntries + 1)}
                >
                  <Plus size={16} />
                </Button>
              </div>
            </div>

            <div className="text-lg font-bold text-primary text-center bg-white/50 p-3 rounded-lg">
              المجموع: {entriesPrice} جنيه
            </div>

            <div>
              <Label className="text-base font-medium">اختر طريقة الدفع</Label>
              <RadioGroup value={purchasePaymentMethod} onValueChange={setPurchasePaymentMethod} className="mt-2">
                <div className="flex items-center space-x-reverse space-x-3">
                  <RadioGroupItem value="vodafone" id="purchase-vodafone" />
                  <Label htmlFor="purchase-vodafone" className="cursor-pointer">
                    <div>
                      <span className="font-medium">فودافون كاش</span>
                      <p className="text-sm text-gray-600">حول على: 01026217597 واحتفظ بالإيصال</p>
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-reverse space-x-3">
                  <RadioGroupItem value="instapay" id="purchase-instapay" />
                  <Label htmlFor="purchase-instapay" className="cursor-pointer">
                    <div>
                      <span className="font-medium">إنستا باي</span>
                      <p className="text-sm text-gray-600">حول على: 01270439417 واحتفظ بالإيصال</p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {purchasePaymentMethod && (
              <div>
                <Label htmlFor="purchaseReceipt">رفع إيصال الدفع</Label>
                <Input
                  id="purchaseReceipt"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPurchaseReceiptFile(e.target.files?.[0] || null)}
                  className="mt-2"
                />
                {purchaseReceiptFile && (
                  <p className="text-sm text-success mt-1">
                    تم اختيار: {purchaseReceiptFile.name}
                  </p>
                )}
              </div>
            )}

            <Button
              onClick={handlePurchaseEntries}
              disabled={purchaseEntriesMutation.isPending || !membershipData}
              className="w-full bg-secondary hover:bg-secondary/90 disabled:opacity-50"
            >
              {purchaseEntriesMutation.isPending ? "جاري المعالجة..." : 
               !membershipData ? "يجب الاشتراك في النادي أولاً" : 
               "شراء فرص الفوز"}
            </Button>

            <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
              <p className="font-medium mb-1">ملاحظة هامة:</p>
              <p>• يجب أن تكون عضواً نشطاً في النادي لشراء فرص إضافية</p>
              <p>• يمكنك شراء أي عدد من الفرص الإضافية</p>
              <p>• كل فرصة إضافية تزيد من احتمالية فوزك في السحب</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Terms and Conditions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold text-secondary">
            الشروط والأحكام
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-gray-600 space-y-2 text-sm">
            <p>• العضوية صالحة لمدة سنتين من تاريخ التأكيد</p>
            <p>• الخصم 20% ساري على جميع الكتب المتاحة في المتجر</p>
            <p>• السحب الشهري يتم في منتصف كل شهر</p>
            <p>• يحق للعضو المشاركة في جميع السحوبات خلال فترة العضوية</p>
            <p>• مكافأة الإحالة تُستحق عند وصول المُحال إليهم لـ 5 أعضاء فعليين</p>
            <p>• جميع المدفوعات غير قابلة للاسترداد</p>
            <p>• يجب تأكيد الدفع خلال 24 ساعة من الإرسال</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
