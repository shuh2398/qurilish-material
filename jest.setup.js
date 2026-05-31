// Jest test muhiti uchun zarur env o'zgaruvchilari
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';
process.env.TELEGRAM_BOT_TOKEN = 'test:token';
process.env.JWT_SECRET = 'test_jwt_secret_at_least_16_chars';
process.env.NODE_ENV = 'test';
