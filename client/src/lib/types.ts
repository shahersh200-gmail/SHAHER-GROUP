export interface CartItem {
  bookId: number;
  title: string;
  author: string;
  price: string;
  quantity: number;
  coverImageUrl?: string;
}

export interface User {
  id: number;
  fullName: string;
  phoneNumber: string;
  address: string;
  createdAt: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  price: string;
  yearOfPublication: number;
  stockQuantity: number;
  coverImageUrl?: string;
  categoryId?: number;
  category?: Category;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  bookCount?: number;
}

export interface Order {
  id: number;
  totalAmount: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
  orderItems: OrderItem[];
}

export interface OrderItem {
  id: number;
  quantity: number;
  price: string;
  book: Book;
}

export interface ClubMembership {
  id: number;
  expirationDate: string;
  drawEntries: number;
  isActive: boolean;
  clubCode: {
    code: string;
  };
}

export interface DrawWinner {
  id: number;
  prizeType: string;
  prizeAmount?: string;
  drawDate: string;
  user: {
    fullName: string;
    phoneNumber: string;
  };
  clubCode: {
    code: string;
  };
  referrerCode?: {
    code: string;
  };
}
