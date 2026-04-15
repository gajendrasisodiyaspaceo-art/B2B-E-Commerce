import api from './api';

export const getPublicProductsApi = (params) => api.get('/public/products', { params });
export const getPublicProductApi = (id) => api.get(`/public/products/${id}`);
export const getPublicCategoriesApi = () => api.get('/public/categories');
