// src/utils/hash.ts
// import bcrypt from 'bcrypt';

// const SALT_ROUNDS = 10;

// export const hashPassword = (plain: string) => bcrypt.hash(plain, SALT_ROUNDS);
// export const comparePasswords = (plain: string, hash: string) => bcrypt.compare(plain, hash);

import bcrypt from 'bcrypt';

export const hashPassword = async (password: string) => {
  return await bcrypt.hash(password, 10);
};

export const comparePasswords = async (plainText: string, hash: string) => {
  return await bcrypt.compare(plainText, hash);
};
