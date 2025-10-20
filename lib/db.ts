/**
 * Simple in-memory database for user credits
 * In production, replace this with a real database (PostgreSQL, MongoDB, etc.)
 */

export interface User {
  id: string;
  email: string;
  credits: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  type: "purchase" | "usage";
  amount: number;
  balance: number;
  description: string;
  createdAt: Date;
  metadata?: Record<string, any>;
}

// In-memory storage (replace with real database in production)
const users = new Map<string, User>();
const transactions = new Map<string, Transaction>();

/**
 * Get or create a user by email
 */
export async function getOrCreateUser(email: string): Promise<User> {
  const existingUser = Array.from(users.values()).find(
    (u) => u.email === email
  );

  if (existingUser) {
    return existingUser;
  }

  const newUser: User = {
    id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    email,
    credits: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  users.set(newUser.id, newUser);
  return newUser;
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<User | null> {
  return users.get(userId) || null;
}

/**
 * Add credits to user account
 */
export async function addCredits(
  userId: string,
  amount: number,
  description: string,
  metadata?: Record<string, any>
): Promise<User> {
  const user = await getUserById(userId);
  if (!user) {
    throw new Error("User not found");
  }

  user.credits += amount;
  user.updatedAt = new Date();

  // Record transaction
  const transaction: Transaction = {
    id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId,
    type: "purchase",
    amount,
    balance: user.credits,
    description,
    createdAt: new Date(),
    metadata,
  };

  transactions.set(transaction.id, transaction);
  users.set(userId, user);

  return user;
}

/**
 * Deduct credits from user account
 */
export async function deductCredits(
  userId: string,
  amount: number,
  description: string,
  metadata?: Record<string, any>
): Promise<User> {
  const user = await getUserById(userId);
  if (!user) {
    throw new Error("User not found");
  }

  if (user.credits < amount) {
    throw new Error("Insufficient credits");
  }

  user.credits -= amount;
  user.updatedAt = new Date();

  // Record transaction
  const transaction: Transaction = {
    id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId,
    type: "usage",
    amount: -amount,
    balance: user.credits,
    description,
    createdAt: new Date(),
    metadata,
  };

  transactions.set(transaction.id, transaction);
  users.set(userId, user);

  return user;
}

/**
 * Get user transactions
 */
export async function getUserTransactions(
  userId: string,
  limit: number = 50
): Promise<Transaction[]> {
  return Array.from(transactions.values())
    .filter((t) => t.userId === userId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

/**
 * Get user by email
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  return Array.from(users.values()).find((u) => u.email === email) || null;
}
