import { Keyboard } from 'grammy';

export const mainKeyboard = new Keyboard()
  .text('Profil')
  .text("To'lov")
  .row()
  .text("Yig'ilishlar")
  .text('Muammolar')
  .row()
  .text('Xaridlar')
  .text('Yordam')
  .resized();

// Kontakt so'rovchi klaviatura (ro'yxatdan o'tish uchun)
export const contactKeyboard = new Keyboard()
  .requestContact('📞 Telefon raqamim bilan ulanish')
  .resized()
  .oneTime();
