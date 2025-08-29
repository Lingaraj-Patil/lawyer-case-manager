// utils/validators.js
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone) => {
  const phoneRegex = /^[+]?[\d\s\-\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

const validateDate = (date) => {
  const parsedDate = new Date(date);
  return !isNaN(parsedDate.getTime()) && parsedDate > new Date();
};

const validateRequiredFields = (fields, body) => {
  const missing = [];
  fields.forEach(field => {
    if (!body[field] || body[field].toString().trim() === '') {
      missing.push(field);
    }
  });
  return missing;
};

module.exports = {
  validateEmail,
  validatePhone,
  validateDate,
  validateRequiredFields
};
