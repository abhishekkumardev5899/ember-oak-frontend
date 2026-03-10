import { renderHook, act } from '@testing-library/react';
import { useCartStore, getCustomizationKey } from '../store/cartStore';
import { MenuItem, MenuCategory, DietaryPreference, SelectedCustomization } from '../types';

// Mock zustand persist
jest.mock('zustand/middleware', () => ({
  persist: (fn: any) => fn,
}));

const mockMenuItem: MenuItem = {
  id: 'item-1',
  name: 'Test Burger',
  description: 'Delicious burger',
  imageUrl: 'https://example.com/burger.jpg',
  price: 12.99,
  category: MenuCategory.MAIN_COURSE,
  preparationTimeMinutes: 20,
  isAvailable: true,
  stockCount: 10,
  dietaryPreferences: [],
  customizations: [],
};

const noCustomizations: SelectedCustomization[] = [];

describe('cartStore', () => {
  beforeEach(() => {
    // Reset store
    useCartStore.setState({ items: [] });
  });

  describe('addItem', () => {
    it('should add a new item to cart', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 1, noCustomizations);
      });

      expect(result.current.items).toHaveLength(1);
      expect(result.current.items[0].menuItemId).toBe('item-1');
      expect(result.current.items[0].quantity).toBe(1);
    });

    it('should increment quantity for same item with same customizations', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 1, noCustomizations);
        result.current.addItem(mockMenuItem, 2, noCustomizations);
      });

      expect(result.current.items).toHaveLength(1);
      expect(result.current.items[0].quantity).toBe(3);
    });

    it('should add as separate entry for different customizations', () => {
      const { result } = renderHook(() => useCartStore());

      const customA: SelectedCustomization[] = [
        { customizationId: 'c1', optionId: 'opt1', priceModifier: 0 },
      ];
      const customB: SelectedCustomization[] = [
        { customizationId: 'c1', optionId: 'opt2', priceModifier: 1.5 },
      ];

      act(() => {
        result.current.addItem(mockMenuItem, 1, customA);
        result.current.addItem(mockMenuItem, 1, customB);
      });

      expect(result.current.items).toHaveLength(2);
    });

    it('should lock price at time of adding', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 1, noCustomizations);
      });

      expect(result.current.items[0].unitPrice).toBe(mockMenuItem.price);
    });

    it('should include customization price modifiers in unit price', () => {
      const { result } = renderHook(() => useCartStore());

      const customizations: SelectedCustomization[] = [
        { customizationId: 'c1', optionId: 'opt1', priceModifier: 2.5 },
      ];

      act(() => {
        result.current.addItem(mockMenuItem, 1, customizations);
      });

      expect(result.current.items[0].unitPrice).toBe(mockMenuItem.price + 2.5);
    });
  });

  describe('removeItem', () => {
    it('should remove an item', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 1, noCustomizations);
      });

      const custKey = getCustomizationKey(noCustomizations);

      act(() => {
        result.current.removeItem(mockMenuItem.id, custKey);
      });

      expect(result.current.items).toHaveLength(0);
    });
  });

  describe('updateQuantity', () => {
    it('should update quantity', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 1, noCustomizations);
      });

      const custKey = getCustomizationKey(noCustomizations);

      act(() => {
        result.current.updateQuantity(mockMenuItem.id, custKey, 5);
      });

      expect(result.current.items[0].quantity).toBe(5);
    });

    it('should remove item when quantity set to 0', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 1, noCustomizations);
      });

      const custKey = getCustomizationKey(noCustomizations);

      act(() => {
        result.current.updateQuantity(mockMenuItem.id, custKey, 0);
      });

      expect(result.current.items).toHaveLength(0);
    });
  });

  describe('calculations', () => {
    it('should calculate subtotal correctly', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 2, noCustomizations);
      });

      expect(result.current.getSubtotal()).toBeCloseTo(mockMenuItem.price * 2);
    });

    it('should calculate tax as 10% of subtotal', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 1, noCustomizations);
      });

      const subtotal = result.current.getSubtotal();
      expect(result.current.getTax()).toBeCloseTo(subtotal * 0.1);
    });

    it('should calculate total as subtotal + tax', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 1, noCustomizations);
      });

      const expected = result.current.getSubtotal() * 1.1;
      expect(result.current.getTotal()).toBeCloseTo(expected);
    });

    it('should count items correctly', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 3, noCustomizations);
      });

      expect(result.current.getItemCount()).toBe(3);
    });
  });

  describe('stale price detection', () => {
    it('should detect changed prices', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 1, noCustomizations);
      });

      const updatedItem = { ...mockMenuItem, price: 15.99 };
      const warnings = result.current.checkStalePrices([updatedItem]);

      expect(warnings).toHaveLength(1);
      expect(warnings[0]).toContain(mockMenuItem.name);
    });

    it('should return no warnings when prices unchanged', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 1, noCustomizations);
      });

      const warnings = result.current.checkStalePrices([mockMenuItem]);
      expect(warnings).toHaveLength(0);
    });
  });

  describe('clearCart', () => {
    it('should remove all items', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockMenuItem, 2, noCustomizations);
        result.current.clearCart();
      });

      expect(result.current.items).toHaveLength(0);
    });
  });
});
