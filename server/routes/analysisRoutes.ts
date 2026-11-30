import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { db } from '../db.js';
import { authenticateUser } from './authRoutes.js';
import { analyzeCodeWithGemini } from '../aiService.js';
import { RoastMode, AnalysisReport } from '../../src/types/index.js';

export const analysisRouter = Router();

const SubmitAnalysisSchema = z.object({
  sourceCode: z
    .string()
    .min(5, 'Submitted code is too short for meaningful analysis')
    .max(30000, 'Submitted code exceeds maximum limit of 30,000 characters'),
  language: z.string().default('javascript'),
  roastMode: z.enum(['savage', 'balanced', 'mentor']).default('savage'),
});

// Curated code samples for testing
const SAMPLE_SNIPPETS: Record<string, { title: string; language: string; code: string; hint: string }> = {
  js_nested: {
    title: 'The O(n²) Array Sum',
    language: 'javascript',
    hint: 'A simple sum over-engineered into a CPU furnace',
    code: `// Computes sum of prices
function getCartTotal(items) {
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
  },
  py_sleep_sync: {
    title: 'Async Sleep Roulette',
    language: 'python',
    hint: 'Blocking sleep inside async functions with raw exceptions',
    code: `import time
import asyncio

async def fetch_user_data(user_id):
    # Quick throttle
    time.sleep(2) # Who needs asyncio.sleep anyway?
    try:
        user = {"id": user_id, "name": "User_" + str(user_id)}
        eval("print('Debug user: ' + str(user))")
        return user
    except:
        pass # Silence is golden
`,
  },
  ts_any_hell: {
    title: 'The TypeScript "Any" Escape Hatch',
    language: 'typescript',
    hint: 'Bypassing every single TypeScript benefit with any assertions',
    code: `interface Order {
  id: string;
  amount: number;
}

function processPayment(data: any): any {
  const result: any = (data as any).checkout;
  if (result == true) {
    return { status: 200, res: (data as any)?.customer?.wallet?.charge() };
  }
  return "Error";
}`,
  },
  cpp_leak: {
    title: 'The Memory Leak Classic',
    language: 'cpp',
    hint: 'Manual heap allocation without delete and raw pointer arithmetic',
    code: `#include <iostream>

int* createBuffer(int size) {
    int* buffer = new int[size];
    for (int i = 0; i <= size; ++i) { // Off-by-one out of bounds!
        buffer[i] = i * 42;
    }
    return buffer; // Caller never deletes this
}

int main() {
    int* p = createBuffer(100);
    std::cout << p[0] << std::endl;
    return 0;
}`,
  },
  java_god_class: {
    title: 'The 30-Level Deep Null Check',
    language: 'java',
    hint: 'Deep pyramid of doom with catch-all generic exceptions',
    code: `public class PaymentHandler {
    public boolean process(Customer c) {
        try {
            if (c != null) {
                if (c.getAccount() != null) {
                    if (c.getAccount().getBilling() != null) {
                        if (c.getAccount().getBilling().getCard() != null) {
                            return c.getAccount().getBilling().getCard().charge(100);
                        }
                    }
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }
}`,
  },
};

// GET Sample Snippets
analysisRouter.get('/samples', (_req: Request, res: Response) => {
  return res.json({ samples: SAMPLE_SNIPPETS });
});

// GET Usage Status
analysisRouter.get('/user/usage', authenticateUser, (req: Request, res: Response) => {
  const user = (req as any).user;
  const usage = db.getUsageForToday(user.id);
  return res.json(usage);
});

// POST Submit Code for Roast
analysisRouter.post('/analysis', authenticateUser, async (req: Request, res: Response) => {
  const user = (req as any).user;

  try {
    const parseResult = SubmitAnalysisSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: parseResult.error.issues[0]?.message || 'Invalid submission payload',
      });
    }

    const { sourceCode, language, roastMode } = parseResult.data;

    // Check usage limits
    const usage = db.getUsageForToday(user.id);
    if (usage.remainingToday <= 0) {
      return res.status(429).json({
        error: 'Daily quota exceeded',
        message: `You have reached your daily limit of ${usage.dailyLimit} free analyses. Your quota resets at ${new Date(usage.resetAt).toLocaleTimeString()}.`,
        usage,
      });
    }

    // Call server-side AI analysis service
    const analysisResult = await analyzeCodeWithGemini({
      sourceCode,
      language,
      roastMode: roastMode as RoastMode,
    });

    // Check if the submission was classified as non-code
    if (!analysisResult.isCodeRelated) {
      return res.status(422).json({
        error: 'Non-code submission rejected',
        rejectionReason:
          analysisResult.rejectionReason ||
          'Submitted text was rejected because it does not appear to be valid source code or programming logic. Roast My Code evaluates code only.',
      });
    }

    if (!analysisResult.report) {
      return res.status(500).json({ error: 'AI engine did not return a valid report.' });
    }

    const reportId = `roast_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date().toISOString();

    const fullReport: AnalysisReport = {
      id: reportId,
      userId: user.id,
      ...analysisResult.report,
      createdAt: now,
      updatedAt: now,
    };

    // Persist report in database
    db.createAnalysis(fullReport);

    // Record usage
    db.recordUsage(user.id, reportId);

    const updatedUsage = db.getUsageForToday(user.id);

    return res.status(201).json({
      report: fullReport,
      usage: updatedUsage,
    });
  } catch (error: any) {
    console.error('Analysis submission error:', error);
    return res.status(500).json({
      error: error.message || 'An unexpected error occurred while analyzing your code.',
    });
  }
});

// GET All Analyses for authenticated user
analysisRouter.get('/analysis', authenticateUser, (req: Request, res: Response) => {
  const user = (req as any).user;
  const analyses = db.getAnalysesForUser(user.id);
  return res.json({ analyses });
});

// GET Analysis by ID (enforces user isolation)
analysisRouter.get('/analysis/:id', authenticateUser, (req: Request, res: Response) => {
  const user = (req as any).user;
  const { id } = req.params;

  const report = db.getAnalysisById(id, user.id);
  if (!report) {
    return res.status(404).json({ error: 'Analysis report not found or unauthorized.' });
  }

  return res.json({ report });
});

// DELETE Analysis by ID
analysisRouter.delete('/analysis/:id', authenticateUser, (req: Request, res: Response) => {
  const user = (req as any).user;
  const { id } = req.params;

  const success = db.deleteAnalysis(id, user.id);
  if (!success) {
    return res.status(404).json({ error: 'Analysis report not found or already deleted.' });
  }

  return res.json({ message: 'Analysis report deleted successfully.' });
});
