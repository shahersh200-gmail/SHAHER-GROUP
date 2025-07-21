import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { CartItem, Book } from "@/lib/types";

export function useCart() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const addToCart = (book: Book) => {
    setCartItems(prev => {
      const existingItem = prev.find(item => item.bookId === book.id);
      if (existingItem) {
        return prev.map(item =>
          item.bookId === book.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [...prev, {
          bookId: book.id,
          title: book.title,
          author: book.author,
          price: book.price,
          quantity: 1,
          coverImageUrl: book.coverImageUrl,
        }];
      }
    });
  };

  const updateQuantity = (bookId: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(bookId);
      return;
    }
    
    setCartItems(prev =>
      prev.map(item =>
        item.bookId === bookId ? { ...item, quantity } : item
      )
    );
  };

  const removeItem = (bookId: number) => {
    setCartItems(prev => prev.filter(item => item.bookId !== bookId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getTotalItems = () => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getTotalAmount = () => {
    return cartItems.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
  };

  const placeOrderMutation = useMutation({
    mutationFn: async ({ paymentMethod, receiptFile }: { paymentMethod: string; receiptFile: File }) => {
      const formData = new FormData();
      formData.append("items", JSON.stringify(cartItems.map(item => ({
        bookId: item.bookId,
        quantity: item.quantity,
      }))));
      formData.append("paymentMethod", paymentMethod);
      formData.append("receipt", receiptFile);

      const response = await fetch("/api/orders", {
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
  });

  const placeOrder = async (paymentMethod: string, receiptFile: File) => {
    return placeOrderMutation.mutateAsync({ paymentMethod, receiptFile });
  };

  return {
    cartItems,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    getTotalItems,
    getTotalAmount,
    placeOrder,
    isPlacingOrder: placeOrderMutation.isPending,
  };
}
