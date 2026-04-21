import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const CartContext = createContext();

export const useCart = () => {
    return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState([]);
    const [cartCount, setCartCount] = useState(0);
    const [cartTotal, setCartTotal] = useState(0);

    const calculateTotals = useCallback(() => {
        const count = cart.reduce((total, item) => total + item.quantity, 0);
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        setCartCount(count);
        setCartTotal(total);
    }, [cart]);

    useEffect(() => {
        calculateTotals();
    }, [cart, calculateTotals]);

    const fetchCart = async () => {
        try {
            const response = await axios.get('/api/cart');
            setCart(response.data.items || []);
        } catch (error) {
            console.error('Failed to fetch cart:', error);
        }
    };

    useEffect(() => {
        if (localStorage.getItem('token')) {
            fetchCart();
        }
    }, []);

    const addToCart = async (productId, quantity = 1) => {
        try {
            const response = await axios.post('/api/cart/add', {
                product_id: productId,
                quantity: quantity
            });
            
            setCart(response.data.items);
            toast.success('Added to cart!');
            return { success: true };
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add to cart');
            return { success: false, error: error.response?.data?.message };
        }
    };

    const removeFromCart = async (productId) => {
        try {
            const response = await axios.delete(`/api/cart/remove/${productId}`);
            setCart(response.data.items);
            toast.success('Removed from cart');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to remove from cart');
        }
    };

    const updateQuantity = async (productId, quantity) => {
        try {
            const response = await axios.put(`/api/cart/update/${productId}`, { quantity });
            setCart(response.data.items);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update quantity');
        }
    };

    const clearCart = async () => {
        try {
            await axios.delete('/api/cart/clear');
            setCart([]);
            toast.success('Cart cleared');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to clear cart');
        }
    };

    const value = {
        cart,
        cartCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        fetchCart
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};

export default CartContext;