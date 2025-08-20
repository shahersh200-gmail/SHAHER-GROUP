import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import BookCard from "@/components/BookCard";
import { Link } from "wouter";
import type { Book } from "@/lib/types";

interface HomeProps {
  onAddToCart: (book: Book) => void;
}

export default function Home({ onAddToCart }: HomeProps) {
  const { data: books, isLoading } = useQuery<Book[]>({
    queryKey: ["/api/books"],
  });

  const featuredBooks = books?.slice(0, 8) || [];

  if (isLoading) {
    return (
      <div className="space-y-8">
        {/* Hero Section Skeleton */}
        <Skeleton className="h-48 w-full rounded-xl" />
        
        {/* Books Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-96 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <Card className="bg-gradient-to-l from-primary to-orange-400 text-white rounded-xl overflow-hidden">
        <CardContent className="p-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold mb-4 font-arabic">
              مرحباً بكم في مؤسسة رؤية للطباعة والنشر والتوزيع
            </h2>
            <p className="text-xl mb-6">
              اكتشف مجموعتنا الواسعة من الكتب في جميع المجالات واستمتع بتجربة شراء فريدة
            </p>
            <Link href="/categories">
              <Button variant="secondary" size="lg" className="bg-white text-primary hover:bg-gray-100">
                تصفح الكتب
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Featured Books */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-secondary font-arabic">
            الكتب المميزة
          </h3>
          <Link href="/categories">
            <Button variant="link" className="text-primary hover:underline">
              عرض الكل
            </Button>
          </Link>
        </div>

        {featuredBooks.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <div className="text-4xl mb-4">📚</div>
            <p>لا توجد كتب متاحة حالياً</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </section>

      {/* Additional Info */}
      <Card className="bg-gray-50">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-primary text-3xl mb-2">📚</div>
              <h4 className="font-bold mb-2">مجموعة واسعة</h4>
              <p className="text-gray-600">آلاف الكتب في مختلف المجالات</p>
            </div>
            <div>
              <div className="text-primary text-3xl mb-2">🚚</div>
              <h4 className="font-bold mb-2">توصيل سريع</h4>
              <p className="text-gray-600">توصيل آمن وسريع لجميع المحافظات</p>
            </div>
            <div>
              <div className="text-primary text-3xl mb-2">🎁</div>
              <h4 className="font-bold mb-2">عروض حصرية</h4>
              <p className="text-gray-600">خصومات وجوائز حصرية للعملاء</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
