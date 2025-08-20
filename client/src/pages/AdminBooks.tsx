import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { 
  Book, 
  Search, 
  ArrowLeft, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  Package,
  Folder,
  Image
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

interface Book {
  id: number;
  title: string;
  author: string;
  price: number;
  yearOfPublication: number;
  stockQuantity: number;
  coverImageUrl: string | null;
  categoryId: number;
  createdAt: string;
  category: {
    id: number;
    name: string;
    description: string;
  };
}

interface Category {
  id: number;
  name: string;
  description: string;
  booksCount: number;
  totalStock?: number;
  createdAt: string;
}

export default function AdminBooks() {
  const { admin } = useAdmin();
  const { user } = useAuth();
  const userIsAdmin = !!(user && user.isAdmin && user.phoneNumber === "01044444444");
  const isAuthorized = (admin && admin.phoneNumber === "01044444444") || userIsAdmin;
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [isEditBookOpen, setIsEditBookOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("books");

  // Security check: Only allow access for specific admin phone number
  if (!admin || admin.phoneNumber !== "01044444444") {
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

  // Category form state
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: "",
  });

  // Add/Edit Book form local state
  const [bookForm, setBookForm] = useState({
    title: "",
    author: "",
    price: "",
    yearOfPublication: "",
    stockQuantity: "",
    categoryId: "",
    coverImage: null as File | null,
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: books, isLoading: booksLoading } = useQuery<Book[]>({
    queryKey: ["admin-books"],
    queryFn: async () => {
      const response = await fetch("/api/admin/books", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch books");
      return response.json();
    },
  });

  // Mutations: Books
  const addBookMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch("/api/admin/books", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "فشل في إضافة الكتاب");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "تم إضافة الكتاب بنجاح" });
      queryClient.invalidateQueries({ queryKey: ["admin-books"] });
      setIsAddBookOpen(false);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const updateBookMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: number; formData: FormData }) => {
      const response = await fetch(`/api/admin/books/${id}`, {
        method: "PUT",
        credentials: "include",
        body: formData,
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "فشل في تحديث الكتاب");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "تم تحديث الكتاب بنجاح" });
      queryClient.invalidateQueries({ queryKey: ["admin-books"] });
      setIsEditBookOpen(false);
      setSelectedBook(null);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const deleteBookMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/admin/books/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "فشل في حذف الكتاب");
      }
    },
    onSuccess: () => {
      toast({ title: "تم حذف الكتاب بنجاح" });
      queryClient.invalidateQueries({ queryKey: ["admin-books"] });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  // Mutations: Categories
  const addCategoryMutation = useMutation({
    mutationFn: async (payload: { name: string; description?: string }) => {
      const response = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "فشل في إضافة التصنيف");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "تم إضافة التصنيف بنجاح" });
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      setIsAddCategoryOpen(false);
    },
    onError: (error: Error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: { name: string; description?: string } }) => {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "فشل في تحديث التصنيف");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "تم تحديث التصنيف بنجاح" });
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "فشل في حذف التصنيف");
      }
    },
    onSuccess: () => {
      toast({ title: "تم حذف التصنيف بنجاح" });
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const response = await fetch("/api/admin/categories", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch categories");
      return response.json();
    },
  });

  const filteredBooks = books?.filter(book => {
    const matchesSearch = 
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === "all" || book.categoryId.toString() === categoryFilter;
    
    return matchesSearch && matchesCategory;
  }) || [];

  const totalBooks = books?.length || 0;
  const lowStockBooks = books?.filter(b => b.stockQuantity < 5).length || 0;
  const outOfStockBooks = books?.filter(b => b.stockQuantity === 0).length || 0;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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
                <Book className="h-6 w-6 text-primary ml-2" />
                <h1 className="text-2xl font-bold text-gray-900">إدارة الكتب والتصنيفات</h1>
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
              <CardTitle className="text-sm font-medium">إجمالي الكتب</CardTitle>
              <Book className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalBooks}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">مخزون منخفض</CardTitle>
              <Package className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{lowStockBooks}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">نفد من المخزون</CardTitle>
              <Package className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{outOfStockBooks}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">التصنيفات</CardTitle>
              <Folder className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{categories?.length || 0}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="books">إدارة الكتب</TabsTrigger>
            <TabsTrigger value="categories">إدارة التصنيفات</TabsTrigger>
          </TabsList>

          <TabsContent value="books" className="space-y-6">
            {/* Books Filters and Actions */}
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-4 items-end">
                  <div className="flex items-center space-x-2 flex-1">
                    <Search className="h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="البحث بعنوان الكتاب أو اسم المؤلف..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                  <div className="min-w-[200px]">
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="تصفية حسب التصنيف" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع التصنيفات</SelectItem>
                        {categories?.map((category) => (
                          <SelectItem key={category.id} value={category.id.toString()}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Dialog open={isAddBookOpen} onOpenChange={setIsAddBookOpen}>
                    <DialogTrigger asChild>
                      <Button onClick={() => setIsAddBookOpen(true)}>
                        <Plus className="h-4 w-4 ml-2" />
                        إضافة كتاب جديد
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>إضافة كتاب جديد</DialogTitle>
                        <DialogDescription>أدخل بيانات الكتاب الجديد</DialogDescription>
                      </DialogHeader>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="title">العنوان</Label>
                          <Input id="title" value={bookForm.title} onChange={(e) => setBookForm(v => ({...v, title: e.target.value}))} />
                        </div>
                        <div>
                          <Label htmlFor="author">المؤلف</Label>
                          <Input id="author" value={bookForm.author} onChange={(e) => setBookForm(v => ({...v, author: e.target.value}))} />
                        </div>
                        <div>
                          <Label htmlFor="price">السعر</Label>
                          <Input id="price" type="number" value={bookForm.price} onChange={(e) => setBookForm(v => ({...v, price: e.target.value}))} />
                        </div>
                        <div>
                          <Label htmlFor="year">سنة النشر</Label>
                          <Input id="year" type="number" value={bookForm.yearOfPublication} onChange={(e) => setBookForm(v => ({...v, yearOfPublication: e.target.value}))} />
                        </div>
                        <div>
                          <Label htmlFor="stock">المخزون</Label>
                          <Input id="stock" type="number" value={bookForm.stockQuantity} onChange={(e) => setBookForm(v => ({...v, stockQuantity: e.target.value}))} />
                        </div>
                        <div>
                          <Label htmlFor="category">التصنيف</Label>
                          <Select value={bookForm.categoryId} onValueChange={(val) => setBookForm(v => ({...v, categoryId: val}))}>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر التصنيف" />
                            </SelectTrigger>
                            <SelectContent>
                              {categories?.map(c => (
                                <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="md:col-span-2">
                          <Label htmlFor="cover">غلاف الكتاب</Label>
                          <Input id="cover" type="file" accept="image/*" onChange={(e) => setBookForm(v => ({...v, coverImage: e.target.files?.[0] || null}))} />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button onClick={() => {
                          const fd = new FormData();
                          fd.append("title", bookForm.title);
                          fd.append("author", bookForm.author);
                          fd.append("price", bookForm.price);
                          fd.append("yearOfPublication", bookForm.yearOfPublication);
                          fd.append("stockQuantity", bookForm.stockQuantity);
                          fd.append("categoryId", bookForm.categoryId);
                          if (bookForm.coverImage) fd.append("coverImage", bookForm.coverImage);
                          addBookMutation.mutate(fd);
                        }}>حفظ</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>

            {/* Books Table */}
            <Card>
              <CardHeader>
                <CardTitle>قائمة الكتب ({filteredBooks.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {booksLoading ? (
                  <div className="text-center py-8">جاري التحميل...</div>
                ) : filteredBooks.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    {searchTerm || categoryFilter !== "all" ? "لا توجد نتائج للبحث" : "لا توجد كتب"}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>الغلاف</TableHead>
                          <TableHead>عنوان الكتاب</TableHead>
                          <TableHead>المؤلف</TableHead>
                          <TableHead>السعر</TableHead>
                          <TableHead>المخزون</TableHead>
                          <TableHead>التصنيف</TableHead>
                          <TableHead>الإجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredBooks.map((book) => (
                          <TableRow key={book.id}>
                            <TableCell>
                              {book.coverImageUrl ? (
                                <img 
                                  src={`/${book.coverImageUrl}`} 
                                  alt={book.title}
                                  className="w-12 h-16 object-cover rounded"
                                />
                              ) : (
                                <div className="w-12 h-16 bg-gray-200 rounded flex items-center justify-center">
                                  <Image className="h-6 w-6 text-gray-400" />
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{book.title}</div>
                                <div className="text-sm text-gray-500">سنة النشر: {book.yearOfPublication}</div>
                              </div>
                            </TableCell>
                            <TableCell>{book.author}</TableCell>
                            <TableCell className="font-bold text-green-600">
                              {book.price.toFixed(2)} ج.م
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={book.stockQuantity === 0 ? "destructive" : book.stockQuantity < 5 ? "secondary" : "default"}
                                className={
                                  book.stockQuantity === 0 ? "bg-red-500" : 
                                  book.stockQuantity < 5 ? "bg-yellow-500" : "bg-green-500"
                                }
                              >
                                {book.stockQuantity} نسخة
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{book.category.name}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-1">
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => setSelectedBook(book)}
                                    >
                                      <Eye className="h-3 w-3" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-lg">
                                    <DialogHeader>
                                      <DialogTitle>تفاصيل الكتاب</DialogTitle>
                                    </DialogHeader>
                                    {selectedBook && (
                                      <div className="space-y-4">
                                        <div className="flex items-start gap-4">
                                          {selectedBook.coverImageUrl ? (
                                            <img 
                                              src={`/${selectedBook.coverImageUrl}`} 
                                              alt={selectedBook.title}
                                              className="w-24 h-32 object-cover rounded"
                                            />
                                          ) : (
                                            <div className="w-24 h-32 bg-gray-200 rounded flex items-center justify-center">
                                              <Image className="h-8 w-8 text-gray-400" />
                                            </div>
                                          )}
                                          <div className="flex-1 space-y-2">
                                            <h3 className="font-bold text-lg">{selectedBook.title}</h3>
                                            <p className="text-gray-600">بواسطة {selectedBook.author}</p>
                                            <div className="space-y-1 text-sm">
                                              <p><span className="font-medium">السعر:</span> {selectedBook.price.toFixed(2)} ج.م</p>
                                              <p><span className="font-medium">المخزون:</span> {selectedBook.stockQuantity} نسخة</p>
                                              <p><span className="font-medium">سنة النشر:</span> {selectedBook.yearOfPublication}</p>
                                              <p><span className="font-medium">التصنيف:</span> {selectedBook.category.name}</p>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </DialogContent>
                                </Dialog>

                                <Dialog open={isEditBookOpen} onOpenChange={setIsEditBookOpen}>
                                  <DialogTrigger asChild>
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => {
                                        setSelectedBook(book);
                                        setBookForm({
                                          title: book.title,
                                          author: book.author,
                                          price: String(book.price),
                                          yearOfPublication: String(book.yearOfPublication),
                                          stockQuantity: String(book.stockQuantity),
                                          categoryId: String(book.categoryId),
                                          coverImage: null,
                                        });
                                        setIsEditBookOpen(true);
                                      }}
                                    >
                                      <Edit className="h-3 w-3" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>تعديل الكتاب</DialogTitle>
                                      <DialogDescription>قم بتحديث بيانات الكتاب</DialogDescription>
                                    </DialogHeader>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div>
                                        <Label htmlFor="title">العنوان</Label>
                                        <Input id="title" value={bookForm.title} onChange={(e) => setBookForm(v => ({...v, title: e.target.value}))} />
                                      </div>
                                      <div>
                                        <Label htmlFor="author">المؤلف</Label>
                                        <Input id="author" value={bookForm.author} onChange={(e) => setBookForm(v => ({...v, author: e.target.value}))} />
                                      </div>
                                      <div>
                                        <Label htmlFor="price">السعر</Label>
                                        <Input id="price" type="number" value={bookForm.price} onChange={(e) => setBookForm(v => ({...v, price: e.target.value}))} />
                                      </div>
                                      <div>
                                        <Label htmlFor="year">سنة النشر</Label>
                                        <Input id="year" type="number" value={bookForm.yearOfPublication} onChange={(e) => setBookForm(v => ({...v, yearOfPublication: e.target.value}))} />
                                      </div>
                                      <div>
                                        <Label htmlFor="stock">المخزون</Label>
                                        <Input id="stock" type="number" value={bookForm.stockQuantity} onChange={(e) => setBookForm(v => ({...v, stockQuantity: e.target.value}))} />
                                      </div>
                                      <div>
                                        <Label htmlFor="category">التصنيف</Label>
                                        <Select value={bookForm.categoryId} onValueChange={(val) => setBookForm(v => ({...v, categoryId: val}))}>
                                          <SelectTrigger>
                                            <SelectValue placeholder="اختر التصنيف" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            {categories?.map(c => (
                                              <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      <div className="md:col-span-2">
                                        <Label htmlFor="cover">غلاف الكتاب (اختياري)</Label>
                                        <Input id="cover" type="file" accept="image/*" onChange={(e) => setBookForm(v => ({...v, coverImage: e.target.files?.[0] || null}))} />
                                      </div>
                                    </div>
                                    <DialogFooter>
                                      <Button onClick={() => {
                                        if (!selectedBook) return;
                                        const fd = new FormData();
                                        fd.append("title", bookForm.title);
                                        fd.append("author", bookForm.author);
                                        fd.append("price", bookForm.price);
                                        fd.append("yearOfPublication", bookForm.yearOfPublication);
                                        fd.append("stockQuantity", bookForm.stockQuantity);
                                        fd.append("categoryId", bookForm.categoryId);
                                        if (bookForm.coverImage) fd.append("coverImage", bookForm.coverImage);
                                        updateBookMutation.mutate({ id: selectedBook.id, formData: fd });
                                      }}>حفظ التغييرات</Button>
                                    </DialogFooter>
                                  </DialogContent>
                                </Dialog>

                                <Button 
                                  variant="destructive" 
                                  size="sm"
                                  onClick={() => {
                                    if (confirm("هل أنت متأكد من حذف هذا الكتاب؟")) {
                                      deleteBookMutation.mutate(book.id);
                                    }
                                  }}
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
          </TabsContent>

          <TabsContent value="categories" className="space-y-6">
            {/* Categories Actions */}
            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">إدارة التصنيفات</h3>
                  <Button onClick={() => setIsAddCategoryOpen(true)}>
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة تصنيف جديد
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Categories Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categoriesLoading ? (
                <div className="col-span-full text-center py-8">جاري التحميل...</div>
              ) : categories?.length === 0 ? (
                <div className="col-span-full text-center py-8 text-gray-500">لا توجد تصنيفات</div>
              ) : (
                categories?.map((category) => (
                  <Card key={category.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span className="flex items-center">
                          <Folder className="h-5 w-5 ml-2 text-blue-500" />
                          {category.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">{category.booksCount || 0} كتاب</Badge>
                          <Badge variant="outline" className="text-xs">المخزون: {category.totalStock ?? 0}</Badge>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 mb-4">{category.description}</p>
                      <div className="text-sm text-gray-500 mb-4">
                        أُنشئ في {formatDate(category.createdAt)}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1">
                          <Edit className="h-3 w-3 ml-1" />
                          تعديل
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => {
                            if (confirm("هل أنت متأكد من حذف هذا التصنيف؟")) {
                              deleteCategoryMutation.mutate(category.id);
                            }
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Category Dialog */}
      <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>إضافة تصنيف جديد</DialogTitle>
            <DialogDescription>
              أضف تصنيف جديد لتنظيم الكتب
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="categoryName">اسم التصنيف</Label>
              <Input id="categoryName" placeholder="مثال: الروايات" value={categoryForm.name} onChange={(e) => setCategoryForm(v => ({...v, name: e.target.value}))} />
            </div>
            <div>
              <Label htmlFor="categoryDescription">الوصف</Label>
              <Textarea id="categoryDescription" placeholder="وصف التصنيف..." value={categoryForm.description} onChange={(e) => setCategoryForm(v => ({...v, description: e.target.value}))} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => {
              addCategoryMutation.mutate({ name: categoryForm.name, description: categoryForm.description });
            }}>
              إضافة التصنيف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}