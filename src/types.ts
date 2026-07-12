/**
 * Types Definitions for FoodFast Lushi
 */

export type OrderStatus =
  | 'PENDING'          // En attente de confirmation par le restaurant
  | 'PREPARING'        // En préparation en cuisine
  | 'READY_FOR_PICKUP' // Prêt pour récupération par le livreur
  | 'DELIVERING'       // En cours de livraison (le livreur est en route)
  | 'DELIVERED'        // Commande livrée avec succès
  | 'CANCELLED';       // Commande annulée

export type PaymentMethod =
  | 'M-PESA'
  | 'ORANGE_MONEY'
  | 'AIRTEL_MONEY'
  | 'CASH_ON_DELIVERY';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  priceUSD: number; // DRC primary dual-currency pricing
  priceCDF: number; // Congolese Franc (calculated or entered)
  category: string;
  image: string;
  isAvailable: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  specialty: string;
  description: string;
  bannerImage: string;
  logoImage: string;
  rating: number;
  deliveryTime: number; // in minutes
  deliveryFeeUSD: number;
  city: 'Lubumbashi';
  neighborhoods: string[];
  menu: MenuItem[];
  featured?: boolean;
  password?: string;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Order {
  id: string;
  restaurantId: string;
  restaurantName: string;
  restaurantLogo: string;
  items: CartItem[];
  status: OrderStatus;
  totalUSD: number;
  totalCDF: number;
  clientName: string;
  clientPhone: string;
  city: 'Lubumbashi';
  neighborhood: string;
  addressDetails: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
  createdAt: string; // ISO string
  riderId?: string;
  riderName?: string;
  notes?: string;
  riderRating?: number; // Congolese rating given by the customer
}

export interface Rider {
  id: string;
  name: string;
  phone: string;
  vehicle: 'Moto' | 'Vélo' | 'Trottinette';
  status: 'AVAILABLE' | 'DELIVERING' | 'OFFLINE';
  rating: number;
  ratingsCount?: number; // Number of ratings to calculate running average
  currentOrderId?: string;
  password?: string;
}

export type ActiveRole = 'CLIENT' | 'RESTAURANT' | 'LIVREUR' | 'ADMIN';
