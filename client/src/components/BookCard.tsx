import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { Book } from "@/lib/types";

interface BookCardProps {
  book: Book;
  onAddToCart: (book: Book) => void;
}

export default function BookCard({ book, onAddToCart }: BookCardProps) {
  const getStockStatus = () => {
    if (book.stockQuantity === 0) {
      return { text: "نفدت الكمية", variant: "destructive" as const };
    }
    if (book.stockQuantity <= 3) {
      return { text: `${book.stockQuantity} نسخة متبقية`, variant: "secondary" as const };
    }
    return { text: `متوفر (${book.stockQuantity} نسخة)`, variant: "default" as const };
  };

  const stockStatus = getStockStatus();

  return (
    <Card className="book-card bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300">
      <div className="relative">
        <img
          src={book.coverImageUrl || "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500"}
          alt={book.title}
          className="w-full h-48 object-cover"
        />
        {book.stockQuantity <= 3 && book.stockQuantity > 0 && (
          <Badge className="absolute top-2 right-2 bg-warning text-warning-foreground">
            كمية محدودة
          </Badge>
        )}
      </div>
      
      <CardContent className="p-4">
        <h4 className="font-bold text-lg mb-2 line-clamp-2">{book.title}</h4>
        <p className="text-gray-600 mb-2">{book.author}</p>
        
        <div className="flex items-center justify-between mb-2">
          <span className="text-primary font-bold">{formatPrice(book.price)}</span>
          <span className="text-sm text-gray-500">{book.yearOfPublication}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <Badge 
            variant={stockStatus.variant}
            className={`text-xs ${
              stockStatus.variant === "destructive" 
                ? "bg-destructive text-destructive-foreground" 
                : stockStatus.variant === "secondary"
                ? "bg-warning text-warning-foreground"
                : "bg-success text-success-foreground"
            }`}
          >
            {stockStatus.text}
          </Badge>
          
          <Button
            size="sm"
            onClick={() => onAddToCart(book)}
            disabled={book.stockQuantity === 0}
            className="bg-primary hover:bg-primary/90 text-white"
          >
            <ShoppingCart size={16} className="ml-1" />
            إضافة للسلة
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
