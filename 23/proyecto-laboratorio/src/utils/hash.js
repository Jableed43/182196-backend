import bcrypt from "bcrypt"

const ROUNDS = Number(process.env.BCRYPT_ROUNDS) || 10;

export const hashear = async (password) => await bcrypt.hash(password, ROUNDS);

export const comparar = async (password, hash) => await bcrypt.compare(password, hash);