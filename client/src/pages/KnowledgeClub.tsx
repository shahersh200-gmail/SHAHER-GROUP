import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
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
  const [extraEntries, setExtraEntries] = useState(0);
  const { toast } = useToast();

  const subscribeMutation = useMutation({
    mutationFn: async (data: { referrerCode?: string; extraEntries: number; receipt: File }) => {
      const formData = new FormData();
      if (data.referrerCode) {
        formData.append("referrerCode", data.referrerCode);
      }
      formData.append("extraEntries", data.extraEntries.toString());
      formData.append("receipt", data.receipt);

      const response = await fetch("/api/club/subscribe", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }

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
      setExtraEntries(0);
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في الاشتراك",
        description: error.message,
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
      extraEntries,
      receipt: receiptFile,
    });
  };

  const totalPrice = 100 + (extraEntries * 100);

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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-secondary">
              اشتراك نادي المعرفة
            </CardTitle>
            <div className="text-center">
              <span className="text-3xl font-bold text-primary">100 جنيه</span>
              <span className="text-gray-600 mr-2">لمدة سنتين</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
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

        {/* Extra Entries */}
        <Card className="bg-gray-50">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-secondary">
              زيادة فرص الفوز
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">
              اشترِ مشاركات إضافية في السحب مقابل 100 جنيه لكل مشاركة
            </p>

            <div className="flex items-center justify-between">
              <Label>عدد المشاركات الإضافية:</Label>
              <div className="flex items-center space-x-reverse space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setExtraEntries(Math.max(0, extraEntries - 1))}
                  disabled={extraEntries <= 0}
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

            <div className="text-lg font-bold text-primary text-center">
              المجموع: {totalPrice} جنيه
            </div>

            <div className="text-sm text-gray-600">
              <p>• العضوية الأساسية: 100 جنيه (مشاركة واحدة)</p>
              {extraEntries > 0 && (
                <p>• مشاركات إضافية: {extraEntries} × 100 = {extraEntries * 100} جنيه</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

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
