/**
 * Shared TypeScript types — matches backend DTOs exactly.
 * Keep in sync with Java DTO classes.
 */

// ==================== Auth ====================
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserProfile;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  roles: string[];
  createdAt?: string;
}

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

// ==================== Product ====================
export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  category: string;
  brand?: string;
  images: string[];
  thumbnailUrl?: string;
  rating?: number;
  reviewCount?: number;
  active: boolean;
  featured: boolean;
  createdAt?: string;
}

// ==================== Order ====================
export interface OrderResponse {
  id: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  shippingAddress: string;
  customerEmail: string;
  customerName: string;
  paymentId?: string;
  createdAt?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface CreateOrderRequest {
  items: { productId: string; quantity: number }[];
  shippingAddress: string;
  customerEmail: string;
  customerName: string;
}

// ==================== Cart ====================
export interface CartItem {
  product: Product;
  quantity: number;
}

// ==================== Pagination ====================
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
