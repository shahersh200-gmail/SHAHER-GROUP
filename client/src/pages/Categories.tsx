import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import BookCard from "@/components/BookCard";
import { useState } from "react";
import type { Category, Book } from "@/lib/types";

interface CategoriesProps {
  onAddToCart: (book: Book) => void;
}

export default function Categories({ onAddToCart }: CategoriesProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: books, isLoading: booksLoading } = useQuery<Book[]>({
    queryKey: selectedCategoryId ? ["/api/categories", selectedCategoryId, "books"] : ["/api/books"],
    enabled: true,
  });

  const isLoading = categoriesLoading || booksLoading;

  if (categoriesLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-16 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-secondary mb-2 font-arabic">
          تصنيفات الكتب
        </h2>
        <p className="text-gray-600">
          اختر التصنيف المناسب لتصفح الكتب المتاحة
        </p>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* All Books Option */}
        <Card 
          className={`cursor-pointer transition-all hover:shadow-lg ${
            selectedCategoryId === null ? "ring-2 ring-primary bg-primary/5" : ""
          }`}
          onClick={() => setSelectedCategoryId(null)}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-secondary">جميع الكتب</h3>
              <Badge className="bg-primary text-white">
                {books?.length || 0} كتاب
              </Badge>
            </div>
            <p className="text-gray-600 mb-4">
              تصفح جميع الكتب المتاحة في المتجر
            </p>
            <Button 
              variant={selectedCategoryId === null ? "default" : "outline"}
              size="sm"
            >
              تصفح الكتب
            </Button>
          </CardContent>
        </Card>

        {/* Category Cards */}
        {categories?.map((category) => (
          <Card 
            key={category.id}
            className={`cursor-pointer transition-all hover:shadow-lg ${
              selectedCategoryId === category.id ? "ring-2 ring-primary bg-primary/5" : ""
            }`}
            onClick={() => setSelectedCategoryId(category.id)}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-secondary">
                  {category.name}
                </h3>
                <Badge className="bg-primary text-white">
                  {category.bookCount || 0} كتاب
                </Badge>
              </div>
              <p className="text-gray-600 mb-4">
                {category.description || "مجموعة متنوعة من الكتب المختارة بعناية"}
              </p>
              <Button 
                variant={selectedCategoryId === category.id ? "default" : "outline"}
                size="sm"
              >
                تصفح الكتب
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Books Display */}
      {selectedCategoryId !== null && (
        <div className="space-y-6">
          <div className="flex items-center space-x-reverse space-x-4">
            <h3 className="text-2xl font-bold text-secondary">
              كتب {categories?.find(c => c.id === selectedCategoryId)?.name}
            </h3>
            <Button 
              variant="outline" 
              onClick={() => setSelectedCategoryId(null)}
            >
              عرض جميع الكتب
            </Button>
          </div>
        </div>
      )}

      {/* Books Grid */}
      {booksLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-96 rounded-xl" />
          ))}
        </div>
      ) : books && books.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {books.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">📚</div>
          <p>لا توجد كتب في هذا التصنيف حالياً</p>
        </div>
      )}
    </div>
  );
}
