import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, MenuItem, SelectedCustomization } from '@/types';

interface CartStore {
  items: CartItem[];
  addItem: (
    menuItem: MenuItem,
    quantity: number,
    selectedCustomizations: SelectedCustomization[],
    specialInstructions?: string,
  ) => void;
  removeItem: (menuItemId: string, customizationKey: string) => void;
  updateQuantity: (menuItemId: string, customizationKey: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getSubtotal: () => number;
  getTax: () => number;
  getItemCount: () => number;
  checkStalePrices: (currentMenuItems: MenuItem[]) => string[];
}

const getCustomizationKey = (customizations: SelectedCustomization[]) =>
  customizations.map((c) => `${c.customizationId}:${c.optionId}`).sort().join('|');

const calculateUnitPrice = (
  basePrice: number,
  customizations: SelectedCustomization[],
) => basePrice + customizations.reduce((sum, c) => sum + c.priceModifier, 0);

const TAX_RATE = 0.1;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (menuItem, quantity, selectedCustomizations, specialInstructions) => {
        const unitPrice = calculateUnitPrice(menuItem.price, selectedCustomizations);
        const custKey = getCustomizationKey(selectedCustomizations);

        set((state) => {
          const existing = state.items.find(
            (i) =>
              i.menuItemId === menuItem.id &&
              getCustomizationKey(i.selectedCustomizations) === custKey,
          );

          if (existing) {
            return {
              items: state.items.map((i) =>
                i.menuItemId === menuItem.id &&
                getCustomizationKey(i.selectedCustomizations) === custKey
                  ? { ...i, quantity: i.quantity + quantity }
                  : i,
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                menuItemId: menuItem.id,
                menuItem,
                quantity,
                selectedCustomizations,
                specialInstructions,
                unitPrice, // locked at time of adding
              },
            ],
          };
        });
      },

      removeItem: (menuItemId, custKey) => {
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(
                i.menuItemId === menuItemId &&
                getCustomizationKey(i.selectedCustomizations) === custKey
              ),
          ),
        }));
      },

      updateQuantity: (menuItemId, custKey, quantity) => {
        if (quantity <= 0) {
          get().removeItem(menuItemId, custKey);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.menuItemId === menuItemId &&
            getCustomizationKey(i.selectedCustomizations) === custKey
              ? { ...i, quantity }
              : i,
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      getSubtotal: () =>
        get().items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),

      getTax: () => get().getSubtotal() * TAX_RATE,

      getTotal: () => {
        const subtotal = get().getSubtotal();
        return subtotal + subtotal * TAX_RATE;
      },

      getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      // Stale price detection: compare cart prices vs current menu prices
      checkStalePrices: (currentMenuItems) => {
        const warnings: string[] = [];
        get().items.forEach((cartItem) => {
          const current = currentMenuItems.find((m) => m.id === cartItem.menuItemId);
          if (current && current.price !== cartItem.menuItem.price) {
            warnings.push(
              `Price for ${cartItem.menuItem.name} changed from $${cartItem.menuItem.price.toFixed(2)} to $${current.price.toFixed(2)}`,
            );
          }
        });
        return warnings;
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export { getCustomizationKey };
