import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Trash2, Minus, Plus } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { CartItem } from "@/lib/types";

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (bookId: number, quantity: number) => void;
  onRemoveItem: (bookId: number) => void;
  onCheckout: (paymentMethod: string, receiptFile: File) => void;
  isLoading?: boolean;
}

export default function CartModal({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  isLoading = false
}: CartModalProps) {
  const [paymentMethod, setPaymentMethod] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);

  const totalAmount = cartItems.reduce((sum, item) => {
    return sum + (parseFloat(item.price) * item.quantity);
  }, 0);

  const handleCheckout = () => {
    if (!paymentMethod || !receiptFile) {
      alert("يرجى اختيار طريقة الدفع ورفع إيصال الدفع");
      return;
    }
    onCheckout(paymentMethod, receiptFile);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceiptFile(file);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-secondary">
            سلة التسوق
          </DialogTitle>
          <DialogDescription>
            مراجعة وإتمام عملية الشراء
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {cartItems.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-4">🛒</div>
              <p>سلة التسوق فارغة</p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <Card key={item.bookId} className="p-4">
                    <div className="flex items-center space-x-reverse space-x-4">
                      <img
                        src={item.coverImageUrl || "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=120"}
                        alt={item.title}
                        className="w-16 h-20 object-cover rounded"
                      />
                      
                      <div className="flex-1">
                        <h4 className="font-bold">{item.title}</h4>
                        <p className="text-sm text-gray-600">{item.author}</p>
                        <p className="text-primary font-bold">{formatPrice(item.price)}</p>
                      </div>

                      <div className="flex items-center space-x-reverse space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onUpdateQuantity(item.bookId, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          <Minus size={16} />
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onUpdateQuantity(item.bookId, item.quantity + 1)}
                        >
                          <Plus size={16} />
                        </Button>
                      </div>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onRemoveItem(item.bookId)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Payment Section */}
              <Card className="p-6">
                <div className="space-y-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>المجموع:</span>
                    <span>{formatPrice(totalAmount)}</span>
                  </div>

                  <div>
                    <Label className="text-base font-medium">طريقة الدفع:</Label>
                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="mt-2">
                      <div className="flex items-center space-x-reverse space-x-3">
                        <RadioGroupItem value="vodafone" id="vodafone" />
                        <Label htmlFor="vodafone" className="cursor-pointer">
                          فودافون كاش - 01026217597
                        </Label>
                      </div>
                      <div className="flex items-center space-x-reverse space-x-3">
                        <RadioGroupItem value="instapay" id="instapay" />
                        <Label htmlFor="instapay" className="cursor-pointer">
                          إنستا باي - 01270439417
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {paymentMethod && (
                    <div>
                      <Label htmlFor="receipt" className="text-base font-medium">
                        رفع إيصال الدفع:
                      </Label>
                      <Input
                        id="receipt"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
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
                    onClick={handleCheckout}
                    disabled={!paymentMethod || !receiptFile || isLoading}
                    className="w-full bg-primary hover:bg-primary/90"
                  >
                    {isLoading ? "جاري المعالجة..." : "إتمام الشراء"}
                  </Button>
                </div>
              </Card>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
