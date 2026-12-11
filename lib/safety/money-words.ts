// Spots messages that talk about paying money or bank details, so we can show a warning
// next to them. Offer amounts on their own ("N$ 1,200,000") are normal and not flagged.

const MONEY_PATTERNS = [
  /\bdeposits?\b/i,
  /\bbank(ing)?\b/i,
  /\beft\b/i,
  /\be-?wallet\b/i,
  /\beasy ?wallet\b/i,
  /\bblue ?wallet\b/i,
  /\bpay ?to ?cell\b/i,
  /\bmobile money\b/i,
  /\bwestern union\b/i,
  /\bmoneygram\b/i,
  /\b(holding|reservation|admin|viewing|booking) fee\b/i,
  /\bsend (me |us )?(the )?(money|cash|funds|payment)\b/i,
  /\bpay (me|us|now|first|upfront|up front|in advance)\b/i,
  /\baccount (number|no|details)\b/i,
  /\btransfer (the )?(money|funds|cash)\b/i,
  /\bproof of payment\b/i,
  /\bpop\b/i,
]

export function mentionsMoney(text: string | null | undefined): boolean {
  if (!text) return false
  return MONEY_PATTERNS.some((p) => p.test(text))
}
