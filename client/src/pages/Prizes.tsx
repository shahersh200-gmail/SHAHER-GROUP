import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPhoneNumber, formatDate } from "@/lib/utils";
import { Trophy, DollarSign, MapPin, Gift } from "lucide-react";
import type { DrawWinner } from "@/lib/types";

export default function Prizes() {
  const { data: winners, isLoading } = useQuery<DrawWinner[]>({
    queryKey: ["/api/draws/winners"],
  });

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-16 w-64 mx-auto" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  const getPrizeIcon = (prizeType: string) => {
    switch (prizeType) {
      case "monthly_cash":
        return <DollarSign size={32} />;
      case "umrah_trip":
        return <MapPin size={32} />;
      default:
        return <Gift size={32} />;
    }
  };

  const getPrizeName = (prizeType: string, prizeAmount?: string) => {
    switch (prizeType) {
      case "monthly_cash":
        return prizeAmount ? `${prizeAmount} جنيه` : "جائزة نقدية";
      case "umrah_trip":
        return "رحلة عمرة";
      default:
        return "جائزة";
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <Trophy className="text-primary" size={48} />
        </div>
        <h2 className="text-3xl font-bold text-secondary mb-4 font-arabic">
          السحوبات والجوائز
        </h2>
        <p className="text-xl text-gray-600">
          تابع نتائج السحوبات والجوائز المتاحة
        </p>
      </div>

      {/* Current Prizes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-primary to-orange-400 text-white">
          <CardContent className="p-6 text-center">
            <DollarSign size={48} className="mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">السحب الشهري</h3>
            <div className="text-2xl font-bold mb-2">5000 جنيه</div>
            <p className="text-sm opacity-90">السحب القادم: 15/9/2025</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary to-gray-600 text-white">
          <CardContent className="p-6 text-center">
            <MapPin size={48} className="mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">رحلة العمرة</h3>
            <div className="text-lg font-bold mb-2">مدفوعة التكاليف</div>
            <p className="text-sm opacity-90">سحب سنوي</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-success to-green-600 text-white">
          <CardContent className="p-6 text-center">
            <Gift size={48} className="mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">خصم دائم</h3>
            <div className="text-2xl font-bold mb-2">20%</div>
            <p className="text-sm opacity-90">لأعضاء النادي</p>
          </CardContent>
        </Card>
      </div>

      {/* Previous Winners */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-2xl font-bold text-secondary mb-6">
            الفائزون السابقون
          </h3>
          
          {!winners || winners.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Trophy size={48} className="mx-auto mb-4 text-gray-300" />
              <p>لا توجد نتائج سحوبات حتى الآن</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-right py-3 px-4 font-semibold">اسم الفائز</th>
                    <th className="text-right py-3 px-4 font-semibold">رقم الهاتف</th>
                    <th className="text-right py-3 px-4 font-semibold">كود الفائز</th>
                    <th className="text-right py-3 px-4 font-semibold">كود المُحيل</th>
                    <th className="text-right py-3 px-4 font-semibold">الجائزة</th>
                    <th className="text-right py-3 px-4 font-semibold">التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {winners.map((winner) => (
                    <tr key={winner.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">{winner.user.fullName}</td>
                      <td className="py-3 px-4 font-mono">
                        {formatPhoneNumber(winner.user.phoneNumber)}
                      </td>
                      <td className="py-3 px-4 font-mono text-primary font-bold">
                        {winner.clubCode.code}
                      </td>
                      <td className="py-3 px-4 font-mono">
                        {winner.referrerCode?.code || "-"}
                      </td>
                      <td className="py-3 px-4">
                        <Badge 
                          variant={winner.prizeType === "umrah_trip" ? "secondary" : "default"}
                          className={winner.prizeType === "umrah_trip" ? "bg-secondary text-white" : "bg-primary text-white"}
                        >
                          {getPrizeName(winner.prizeType, winner.prizeAmount)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-gray-500">
                        {formatDate(winner.drawDate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Next Draw Info */}
      <Card className="bg-gradient-to-r from-primary/10 to-orange-100">
        <CardContent className="p-6 text-center">
          <h4 className="text-xl font-bold text-secondary mb-2">
            السحب القادم
          </h4>
          <p className="text-lg mb-2">
            📅 <strong>15 سبتمبر 2025</strong>
          </p>
          <p className="text-primary font-bold text-xl">
            🎁 الجائزة: 5000 جنيه مصري
          </p>
          <p className="text-sm text-gray-600 mt-2">
            اشترك في نادي المعرفة للمشاركة في السحب
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
