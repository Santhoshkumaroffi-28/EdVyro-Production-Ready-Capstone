const { z } = require('zod');

const applicationSchema = z.object({
  applicantName: z.string().trim().min(2).max(80),
  applicantEmail: z.string().trim().email().max(254),
  portfolioUrl: z.union([z.literal(''), z.string().url().max(2048)]).optional()
}).strict().superRefine((value, ctx) => {
  if (value.portfolioUrl && value.portfolioUrl.trim()) {
    try {
      const url = new URL(value.portfolioUrl);
      if (url.protocol !== 'https:') ctx.addIssue({ code: 'custom', path: ['portfolioUrl'], message: 'Portfolio URL must use HTTPS.' });
    } catch {
      ctx.addIssue({ code: 'custom', path: ['portfolioUrl'], message: 'Enter a valid portfolio URL.' });
    }
  }
});

module.exports = { applicationSchema };
