import { PrismaPg } from '@prisma/adapter-pg'; // Import the correct adapter
import { PrismaClient } from './generated/prisma/client.js'

// Ensure your DATABASE_URL environment variable is set
const connectionString = process.env.DATABASE_URL; 

// Instantiate the adapter
const adapter = new PrismaPg({ connectionString });

// Pass the adapter to the PrismaClient constructor
export const prisma = new PrismaClient({ adapter });

   