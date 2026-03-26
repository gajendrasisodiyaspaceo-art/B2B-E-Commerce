const yup = require('yup');
const { ROLES } = require('./constants');

const registerSchema = yup.object({
  firstName: yup.string().required('First name is required').trim(),
  lastName: yup.string().required('Last name is required').trim(),
  email: yup.string().email('Invalid email').required('Email is required').lowercase().trim(),
  password: yup.string().required('Password is required').min(8, 'Password must be at least 8 characters'),
  role: yup.string().oneOf([ROLES.BUYER, ROLES.VENDOR], 'Role must be buyer or vendor').required('Role is required'),
  companyName: yup.string().required('Company name is required').trim(),
  companyNameAr: yup.string().trim(),
  industry: yup.string().required('Industry is required').trim(),
  businessAddress: yup.string().required('Business address is required').trim(),
  contactPhone: yup.string().required('Contact phone is required').trim(),
});

const loginSchema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required').lowercase().trim(),
  password: yup.string().required('Password is required'),
});

const categorySchema = yup.object({
  name: yup.string().required('Category name is required').trim(),
  nameAr: yup.string().required('Arabic name is required').trim(),
  parentId: yup.string().uuid().nullable(),
});

const updateUserStatusSchema = yup.object({
  status: yup.string().oneOf(['approved', 'rejected', 'suspended']).required('Status is required'),
  rejectionReason: yup.string().when('status', {
    is: 'rejected',
    then: (schema) => schema.required('Rejection reason is required'),
  }),
});

module.exports = {
  registerSchema,
  loginSchema,
  categorySchema,
  updateUserStatusSchema,
};
