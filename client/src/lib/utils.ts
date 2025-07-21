import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: string | number): string {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  return `${numPrice.toLocaleString('ar-EG')} جنيه`;
}

export function formatPhoneNumber(phone: string): string {
  // Mask middle digits for privacy: 01234567890 -> 0123***7890
  if (phone.length === 11) {
    return phone.slice(0, 4) + '***' + phone.slice(-4);
  }
  return phone;
}

export function validateEgyptianPhone(phone: string): boolean {
  return /^01[0-9]{9}$/.test(phone);
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export function isValidFullName(name: string): boolean {
  const trimmedName = name.trim();
  const words = trimmedName.split(/\s+/);
  return words.length === 3 && words.every(word => word.length > 0);
}

export function generateClubCode(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `ROEIA${randomDigits}`;
}
