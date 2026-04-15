import api from './api';

// Dashboard
export const getBuyerDashboardApi = () => api.get('/buyer/dashboard');

// Profile
export const getBuyerProfileApi = () => api.get('/buyer/profile');
export const updateBuyerProfileApi = (data) => api.put('/buyer/profile', data);

// Addresses
export const getAddressesApi = () => api.get('/buyer/addresses');
export const createAddressApi = (data) => api.post('/buyer/addresses', data);
export const updateAddressApi = (id, data) => api.put(`/buyer/addresses/${id}`, data);
export const deleteAddressApi = (id) => api.delete(`/buyer/addresses/${id}`);

// Cart
export const getCartApi = () => api.get('/buyer/cart');
export const addToCartApi = (data) => api.post('/buyer/cart', data);
export const updateCartItemApi = (id, data) => api.put(`/buyer/cart/${id}`, data);
export const removeCartItemApi = (id) => api.delete(`/buyer/cart/${id}`);
export const clearCartApi = () => api.delete('/buyer/cart/clear');

// Quotes
export const createQuoteApi = (data) => api.post('/buyer/quotes', data);
export const getQuotesApi = (params) => api.get('/buyer/quotes', { params });
export const getQuoteApi = (id) => api.get(`/buyer/quotes/${id}`);
export const acceptQuoteApi = (id) => api.put(`/buyer/quotes/${id}/accept`);
export const rejectQuoteApi = (id) => api.put(`/buyer/quotes/${id}/reject`);

// Orders
export const placeOrderApi = (data) => api.post('/buyer/orders', data);
export const getOrdersApi = (params) => api.get('/buyer/orders', { params });
export const getOrderApi = (id) => api.get(`/buyer/orders/${id}`);
export const cancelOrderApi = (id) => api.put(`/buyer/orders/${id}/cancel`);
