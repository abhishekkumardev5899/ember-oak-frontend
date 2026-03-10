// Re-export all shared types from the shared types file
// In a monorepo setup these would be imported from a shared package

export enum OrderStatus {
  RECEIVED = 'RECEIVED',
  PREPARING = 'PREPARING',
  READY = 'READY',
  COMPLETED = 'COMPLETED',
}

export enum DietaryPreference {
  VEGETARIAN = 'VEGETARIAN',
  VEGAN = 'VEGAN',
  GLUTEN_FREE = 'GLUTEN_FREE',
  NONE = 'NONE',
}

export enum MenuCategory {
  APPETIZERS = 'APPETIZERS',
  MAIN_COURSE = 'MAIN_COURSE',
  DESSERTS = 'DESSERTS',
  BEVERAGES = 'BEVERAGES',
  SIDES = 'SIDES',
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  price: number;
  category: MenuCategory;
  preparationTimeMinutes: number;
  isAvailable: boolean;
  stockCount: number;
  dietaryPreferences: DietaryPreference[];
  customizations: MenuItemCustomization[];
}

export interface MenuItemCustomization {
  id: string;
  name: string;
  options: CustomizationOption[];
}

export interface CustomizationOption {
  id: string;
  label: string;
  priceModifier: number;
}

export interface CartItem {
  menuItemId: string;
  menuItem: MenuItem;
  quantity: number;
  selectedCustomizations: SelectedCustomization[];
  specialInstructions?: string;
  unitPrice: number;
}

export interface SelectedCustomization {
  customizationId: string;
  optionId: string;
  priceModifier: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  subtotal: number;
  tax: number;
  total: number;
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
  specialInstructions?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  selectedCustomizations: SelectedCustomization[];
  specialInstructions?: string;
  subtotal: number;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'CUSTOMER' | 'ADMIN';
}

export enum WsEvent {
  ORDER_CREATED = 'order:created',
  ORDER_STATUS_UPDATED = 'order:status_updated',
  MENU_ITEM_UPDATED = 'menu:item_updated',
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}

export interface CreateOrderItem {
  menuItemId: string;
  quantity: number;
  selectedCustomizations: SelectedCustomization[];
  specialInstructions?: string;
}

export interface MenuFilters {
  category?: MenuCategory;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  dietaryPreferences?: DietaryPreference[];
}
