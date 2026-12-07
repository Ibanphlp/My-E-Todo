import "dotenv/config";

const secret = process.env.SECRET;

if (!secret) {
    throw new Error("SECRET is missing in backend/.env");
}

export const SECRET: string = secret;