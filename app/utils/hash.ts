// Hàm băm mật khẩu đơn giản (trong thực tế nên dùng bcrypt)
export function simpleHash(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36) + password.length.toString();
}

// Hàm verify mật khẩu
export function verifyPassword(
  password: string,
  hashedPassword: string
): boolean {
  return simpleHash(password) === hashedPassword;
}
// Tạo ID đơn giản
export const generateId = (): string => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

// Tạo booking code
export const generateBookingCode = (): string => {
  return (
    "BK" +
    Date.now().toString().substr(-6) +
    Math.random().toString(36).substr(2, 3).toUpperCase()
  );
};
