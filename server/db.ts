import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { AnalysisReport, UserProfile, UsageStatus } from '../src/types/index.js';

export interface UserEntity {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  emailVerified: boolean;
  verificationToken?: string | null;
  resetPasswordToken?: string | null;
  resetPasswordExpires?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SessionEntity {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface UsageEntity {
  id: string;
  userId: string;
  analysisId: string;
  createdAt: string;
}

interface DatabaseSchema {
  users: UserEntity[];
  sessions: SessionEntity[];
  analyses: AnalysisReport[];
  usage: UsageEntity[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const DAILY_LIMIT = 5;

// Ensure storage dir exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadDatabase(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading db.json, initializing fresh store:', err);
  }

  const initialDb: DatabaseSchema = {
    users: [],
    sessions: [],
    analyses: [],
    usage: [],
  };

  saveDatabase(initialDb);
  return initialDb;
}

function saveDatabase(db: DatabaseSchema) {
  try {
    const tempFile = `${DB_FILE}.${Date.now()}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    console.error('Failed to save db.json:', err);
  }
}

// Seed demo user and sample analysis if empty
function initSeed() {
  const db = loadDatabase();
  const demoEmail = 'demo@roastmycode.dev';
  const existingDemo = db.users.find((u) => u.email.toLowerCase() === demoEmail.toLowerCase());

  if (existingDemo) {
    if (!bcrypt.compareSync('DevPass123!', existingDemo.passwordHash)) {
      existingDemo.passwordHash = bcrypt.hashSync('DevPass123!', 10);
      saveDatabase(db);
    }
  } else {
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync('DevPass123!', salt);
    const demoUserId = 'usr_demo_77a92';
    const now = new Date().toISOString();

    const demoUser: UserEntity = {
      id: demoUserId,
      email: demoEmail,
      passwordHash,
      displayName: 'Alex Developer',
      emailVerified: true,
      verificationToken: null,
      resetPasswordToken: null,
      resetPasswordExpires: null,
      createdAt: now,
      updatedAt: now,
    };

    db.users.push(demoUser);

    // Seed a sample initial analysis for the demo user
    const sampleAnalysis: AnalysisReport = {
      id: 'roast_sample_001',
      userId: demoUserId,
      language: 'javascript',
      sourceCode: `function calculateTotal(items) {
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    for (var j = 0; j < items.length; j++) {
      if (i === j) {
        total = total + items[i].price;
      }
    }
  }
  return total;
}`,
      roastMode: 'savage',
      qualityScore: 38,
      summary: 'Accidental quadratic loop complexity for a basic list reduction, accompanied by legacy var scoping and mutation.',
      roast: "You took a routine O(n) sum and turned it into an O(n²) existential crisis for your CPU. That nested loop isn't an algorithm; it's an energy audit violation.",
      categoryScores: {
        correctness: 25,
        readability: 10,
        maintainability: 8,
        performance: 3,
        bestPractices: 4,
      },
      findings: [
        {
          id: 'find_1',
          title: 'Nested loop creates quadratic O(n²) time complexity',
          category: 'Performance',
          severity: 'Critical',
          lineStart: 3,
          lineEnd: 9,
          explanation: 'Running a double iteration over the same array just to check `i === j` causes n² iterations where only n iterations are useful.',
          impact: 'A list of 10,000 cart items will execute 100,000,000 comparisons, freezing the thread.',
          recommendation: 'Eliminate the inner loop completely or use `Array.prototype.reduce`.',
          suggestedFix: 'const total = items.reduce((sum, item) => sum + (item.price || 0), 0);',
          isConfirmedStatic: true,
        },
        {
          id: 'find_2',
          title: 'Legacy function-scoped var declarations',
          category: 'Best practices',
          severity: 'Medium',
          lineStart: 2,
          lineEnd: 4,
          explanation: '`var` hoists variable definitions to the function scope, which can lead to accidental redeclaration and shadowing bugs.',
          impact: 'Potential loop counter bleeding and unexpected scope mutability.',
          recommendation: 'Use `const` for immutables and `let` for loop indexers.',
          suggestedFix: 'let total = 0;\nfor (let i = 0; i < items.length; i++) { ... }',
          isConfirmedStatic: true,
        },
        {
          id: 'find_3',
          title: 'Missing input validation for items array',
          category: 'Correctness',
          severity: 'High',
          lineStart: 1,
          lineEnd: 2,
          explanation: 'If `items` is null, undefined, or missing a price property, the function throws an unhandled TypeError.',
          impact: 'Runtime crash whenever an item or collection is invalid.',
          recommendation: 'Validate that items is an iterable array and item.price is a finite number.',
          suggestedFix: 'if (!Array.isArray(items)) return 0;',
          isConfirmedStatic: false,
        },
      ],
      improvements: [
        'Replace nested loops with Array.prototype.reduce for linear O(n) execution',
        'Add guard clauses to ensure items is a valid Array before operating',
        'Use modern const and let declarations instead of hoisted var',
        'Return 0 safely if the collection is empty',
      ],
      refactoredCode: `/**
 * Calculates the total price of all items in linear O(n) time.
 * @param {Array<{price?: number}>} items
 * @returns {number}
 */
export function calculateTotal(items = []) {
  if (!Array.isArray(items)) {
    return 0;
  }

  return items.reduce((accumulator, item) => {
    const price = typeof item?.price === 'number' && !Number.isNaN(item.price) 
      ? item.price 
      : 0;
    return accumulator + price;
  }, 0);
}`,
      refactoringExplanation: 'Refactored from an O(n²) double loop to an idiomatic, linear O(n) reduce. Added safety checks for missing/non-array inputs and non-numeric prices.',
      status: 'completed',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
    };

    db.analyses.push(sampleAnalysis);
    saveDatabase(db);
  }
}

initSeed();

export const db = {
  // User operations
  findUserById(id: string): UserEntity | undefined {
    const store = loadDatabase();
    return store.users.find((u) => u.id === id);
  },

  findUserByEmail(email: string): UserEntity | undefined {
    const store = loadDatabase();
    return store.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  findUserByVerificationToken(token: string): UserEntity | undefined {
    const store = loadDatabase();
    return store.users.find((u) => u.verificationToken === token);
  },

  findUserByResetToken(token: string): UserEntity | undefined {
    const store = loadDatabase();
    const now = new Date().toISOString();
    return store.users.find(
      (u) =>
        u.resetPasswordToken === token &&
        u.resetPasswordExpires &&
        u.resetPasswordExpires > now
    );
  },

  createUser(params: { email: string; passwordHash: string; displayName: string }): UserEntity {
    const store = loadDatabase();
    const id = `usr_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date().toISOString();
    const verificationToken = crypto.randomBytes(24).toString('hex');

    const newUser: UserEntity = {
      id,
      email: params.email.toLowerCase().trim(),
      passwordHash: params.passwordHash,
      displayName: params.displayName.trim(),
      emailVerified: false,
      verificationToken,
      resetPasswordToken: null,
      resetPasswordExpires: null,
      createdAt: now,
      updatedAt: now,
    };

    store.users.push(newUser);
    saveDatabase(store);
    return newUser;
  },

  updateUser(id: string, updates: Partial<UserEntity>): UserEntity | undefined {
    const store = loadDatabase();
    const index = store.users.findIndex((u) => u.id === id);
    if (index === -1) return undefined;

    store.users[index] = {
      ...store.users[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(store);
    return store.users[index];
  },

  deleteUser(id: string): boolean {
    const store = loadDatabase();
    const initialLen = store.users.length;
    store.users = store.users.filter((u) => u.id !== id);
    store.sessions = store.sessions.filter((s) => s.userId !== id);
    store.analyses = store.analyses.filter((a) => a.userId !== id);
    store.usage = store.usage.filter((us) => us.userId !== id);
    saveDatabase(store);
    return store.users.length < initialLen;
  },

  // Sessions
  createSession(userId: string): SessionEntity {
    const store = loadDatabase();
    const token = crypto.randomBytes(32).toString('hex');
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days

    const session: SessionEntity = {
      token,
      userId,
      createdAt: now.toISOString(),
      expiresAt,
    };

    store.sessions.push(session);
    saveDatabase(store);
    return session;
  },

  findSession(token: string): SessionEntity | undefined {
    const store = loadDatabase();
    const now = new Date().toISOString();
    const session = store.sessions.find((s) => s.token === token && s.expiresAt > now);
    return session;
  },

  deleteSession(token: string) {
    const store = loadDatabase();
    store.sessions = store.sessions.filter((s) => s.token !== token);
    saveDatabase(store);
  },

  // Usage & Quotas
  getUsageForToday(userId: string): UsageStatus {
    const store = loadDatabase();
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const todayIso = today.toISOString();

    const usedToday = store.usage.filter(
      (u) => u.userId === userId && u.createdAt >= todayIso
    ).length;

    const remainingToday = Math.max(0, DAILY_LIMIT - usedToday);

    const tomorrow = new Date(today);
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

    return {
      dailyLimit: DAILY_LIMIT,
      usedToday,
      remainingToday,
      resetAt: tomorrow.toISOString(),
    };
  },

  recordUsage(userId: string, analysisId: string): UsageEntity {
    const store = loadDatabase();
    const record: UsageEntity = {
      id: `usg_${crypto.randomBytes(8).toString('hex')}`,
      userId,
      analysisId,
      createdAt: new Date().toISOString(),
    };
    store.usage.push(record);
    saveDatabase(store);
    return record;
  },

  // Analyses
  createAnalysis(analysis: AnalysisReport): AnalysisReport {
    const store = loadDatabase();
    store.analyses.unshift(analysis);
    saveDatabase(store);
    return analysis;
  },

  getAnalysesForUser(userId: string): AnalysisReport[] {
    const store = loadDatabase();
    return store.analyses.filter((a) => a.userId === userId);
  },

  getAnalysisById(id: string, userId?: string): AnalysisReport | undefined {
    const store = loadDatabase();
    const item = store.analyses.find((a) => a.id === id);
    if (!item) return undefined;
    if (userId && item.userId !== userId) {
      return undefined; // Enforce user isolation
    }
    return item;
  },

  deleteAnalysis(id: string, userId: string): boolean {
    const store = loadDatabase();
    const initialCount = store.analyses.length;
    store.analyses = store.analyses.filter((a) => !(a.id === id && a.userId === userId));
    const deleted = store.analyses.length < initialCount;
    if (deleted) {
      saveDatabase(store);
    }
    return deleted;
  },

  getUserStats(userId: string) {
    const store = loadDatabase();
    const userAnalyses = store.analyses.filter((a) => a.userId === userId);
    const totalCount = userAnalyses.length;
    const avgScore =
      totalCount > 0
        ? Math.round(
            userAnalyses.reduce((sum, a) => sum + (a.qualityScore || 0), 0) / totalCount
          )
        : 0;

    return {
      totalAnalyses: totalCount,
      averageScore: avgScore,
      usage: this.getUsageForToday(userId),
    };
  },
};
