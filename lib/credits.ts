import { UserCredits, CreditTransaction } from '@/types/credits';

class CreditsService {
  // Simulate database storage (in production, use a real database)
  private static userCredits: Map<string, UserCredits> = new Map();
  private static transactions: CreditTransaction[] = [];

  static async getUserCredits(userId: string): Promise<UserCredits> {
    const existing = this.userCredits.get(userId);
    if (existing) {
      return existing;
    }

    // New user gets 5 free credits
    const newUserCredits: UserCredits = {
      userId,
      credits: 5,
      totalCreditsUsed: 0,
      lastUpdated: new Date(),
    };

    this.userCredits.set(userId, newUserCredits);
    return newUserCredits;
  }

  static async addCredits(
    userId: string, 
    amount: number, 
    stripePaymentIntentId?: string
  ): Promise<UserCredits> {
    const userCredits = await this.getUserCredits(userId);
    userCredits.credits += amount;
    userCredits.lastUpdated = new Date();
    
    this.userCredits.set(userId, userCredits);

    // Record transaction
    const transaction: CreditTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      type: 'purchase',
      amount,
      description: `Purchased ${amount} credits`,
      timestamp: new Date(),
      stripePaymentIntentId,
    };

    this.transactions.push(transaction);
    return userCredits;
  }

  static async deductCredits(
    userId: string, 
    amount: number, 
    description: string
  ): Promise<{ success: boolean; userCredits?: UserCredits; error?: string }> {
    const userCredits = await this.getUserCredits(userId);
    
    if (userCredits.credits < amount) {
      return {
        success: false,
        error: 'Insufficient credits',
      };
    }

    userCredits.credits -= amount;
    userCredits.totalCreditsUsed += amount;
    userCredits.lastUpdated = new Date();
    
    this.userCredits.set(userId, userCredits);

    // Record transaction
    const transaction: CreditTransaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      type: 'usage',
      amount: -amount,
      description,
      timestamp: new Date(),
    };

    this.transactions.push(transaction);

    return {
      success: true,
      userCredits,
    };
  }

  static async getTransactions(userId: string, limit = 10): Promise<CreditTransaction[]> {
    return this.transactions
      .filter(tx => tx.userId === userId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }
}

export default CreditsService;
