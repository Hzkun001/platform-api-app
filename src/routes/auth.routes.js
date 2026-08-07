const express = require('express');
const Joi = require('joi');
const authService = require('../services/auth.service');
const { successResponse } = require('../utils/responseFormatter');
const { validate } = require('../utils/validator');

const router = express.Router();

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  name: Joi.string().trim().min(2).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

router.post('/register', validate(registerSchema, 'body'), async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    return successResponse(res, result, 'Registration successful', { code: 201 });
  } catch (err) {
    next(err);
  }
});

router.post('/login', validate(loginSchema, 'body'), async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    return successResponse(res, result, 'Login successful');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
