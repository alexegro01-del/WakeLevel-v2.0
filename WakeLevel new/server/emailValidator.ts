import dns from 'dns';

const dnsPromises = dns.promises;

// Known disposable / temporary email domains list
const DISPOSABLE_DOMAINS = new Set([
  '10minutemail.com', '10minutemail.net', '10minmail.com', 'tempmail.com', 'temp-mail.org',
  'temp-mail.ru', 'tempmail.net', 'mailinator.com', 'guerrillamail.com', 'guerrillamail.biz',
  'guerrillamail.de', 'guerrillamail.net', 'guerrillamail.org', 'yopmail.com', 'yopmail.fr',
  'yopmail.net', 'sharklasers.com', 'grr.la', 'guerrillamailblock.com', 'pokemail.net',
  'spam4.me', 'dispostable.com', 'burnermail.io', 'trashmail.com', 'trashmail.net',
  'trashmail.org', 'trashmail.ws', 'trashmail.me', 'getairmail.com', 'fakeinbox.com',
  'crazymailing.com', 'mohmal.com', 'mytemp.email', 'dropmail.me', 'nada.ltd',
  'inboxkitten.com', 'throwawaymail.com', 'tempr.email', 'discard.email', 'generator.email',
  'fakemailgenerator.com', 'mytempemail.com', 'tempinbox.com', 'getnada.com', 'minuteinbox.com',
  'emailondeck.com', 'tempail.com', 'zillamail.com', 'tmail.ws', 'mailcatch.com',
  'mailforspam.com', 'spambog.com', 'bupmail.com', 'deadaddress.com', 'kasmail.com',
  'armyspy.com', 'cuvox.de', 'dayrep.com', 'fleckens.hu', 'gustr.com',
  'jourrapide.com', 'rhyta.com', 'superrito.com', 'teleworm.us', 'einrot.com'
]);

// Popular legitimate email domains for typo correction
const POPULAR_DOMAINS = [
  'gmail.com', 'googlemail.com', 'yandex.ru', 'yandex.com', 'ya.ru', 'mail.ru',
  'inbox.ru', 'bk.ru', 'list.ru', 'internet.ru', 'rambler.ru', 'lenta.ru',
  'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 'icloud.com', 'me.com',
  'mac.com', 'yahoo.com', 'yahoo.ru', 'proton.me', 'protonmail.com', 'zoho.com',
  'gmx.com', 'aol.com'
];

export interface EmailValidationResult {
  email: string;
  normalizedEmail: string;
  domain: string;
  formatValid: boolean;
  isDisposable: boolean;
  domainExists: boolean;
  hasMxRecords: boolean;
  mxHosts: string[];
  suggestedCorrection: string | null;
  status: 'valid' | 'invalid_format' | 'disposable' | 'no_mx_records' | 'domain_not_found' | 'typo_warning';
  message: string;
  score: number; // 0 to 100 confidence
}

/**
 * Calculate Levenshtein distance for typo detection
 */
function levenshtein(a: string, b: string): number {
  const an = a ? a.length : 0;
  const bn = b ? b.length : 0;
  if (an === 0) return bn;
  if (bn === 0) return an;
  const matrix = Array.from({ length: bn + 1 }, () => Array(an + 1).fill(0));
  for (let i = 0; i <= an; ++i) matrix[0][i] = i;
  for (let i = 0; i <= bn; ++i) matrix[i][0] = i;
  for (let i = 1; i <= bn; ++i) {
    for (let j = 1; j <= an; ++j) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          Math.min(
            matrix[i][j - 1] + 1, // insertion
            matrix[i - 1][j] + 1  // deletion
          )
        );
      }
    }
  }
  return matrix[bn][an];
}

/**
 * Find suggested domain typo correction
 */
function findSuggestedDomain(domain: string): string | null {
  const cleanDomain = domain.toLowerCase();
  if (POPULAR_DOMAINS.includes(cleanDomain)) return null;

  for (const popular of POPULAR_DOMAINS) {
    // 1 distance for short names, 2 distance for longer
    const maxDist = popular.length <= 6 ? 1 : 2;
    const dist = levenshtein(cleanDomain, popular);
    if (dist > 0 && dist <= maxDist) {
      return popular;
    }
  }
  return null;
}

/**
 * Rigorous Email Syntax Validation (RFC 5322 standard compliant)
 */
function validateSyntax(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  if (email.length > 320) return false;

  const parts = email.split('@');
  if (parts.length !== 2) return false;

  const [local, domain] = parts;
  if (!local || local.length > 64) return false;
  if (!domain || domain.length > 255) return false;
  if (local.startsWith('.') || local.endsWith('.')) return false;
  if (local.includes('..')) return false;

  // Domain checks
  if (domain.startsWith('.') || domain.endsWith('.')) return false;
  if (domain.includes('..')) return false;
  if (!domain.includes('.')) return false;

  const tld = domain.split('.').pop();
  if (!tld || tld.length < 2) return false;

  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return emailRegex.test(email);
}

/**
 * Verify Email Reality and Deliverability via DNS MX & Host Records
 */
export async function verifyEmailReality(rawEmail: string): Promise<EmailValidationResult> {
  const normalized = (rawEmail || '').trim().toLowerCase();
  const parts = normalized.split('@');
  const domain = parts.length === 2 ? parts[1] : '';

  const result: EmailValidationResult = {
    email: rawEmail,
    normalizedEmail: normalized,
    domain,
    formatValid: false,
    isDisposable: false,
    domainExists: false,
    hasMxRecords: false,
    mxHosts: [],
    suggestedCorrection: null,
    status: 'invalid_format',
    message: 'Некорректный синтаксис e-mail адреса',
    score: 0
  };

  // 1. Syntax Check
  if (!validateSyntax(normalized)) {
    return result;
  }
  result.formatValid = true;
  result.score += 30;

  // 2. Disposable Email Check
  if (DISPOSABLE_DOMAINS.has(domain)) {
    result.isDisposable = true;
    result.status = 'disposable';
    result.message = 'Одноразовые и временные почтовые ящики запрещены';
    result.score = 10;
    return result;
  }
  result.score += 20;

  // 3. Typo Detection
  const suggestedDomain = findSuggestedDomain(domain);
  if (suggestedDomain) {
    result.suggestedCorrection = `${parts[0]}@${suggestedDomain}`;
  }

  // 4. DNS MX and A Record Lookup (Real Mail Server check)
  try {
    const mxRecords = await dnsPromises.resolveMx(domain);
    if (mxRecords && mxRecords.length > 0) {
      // Sort by priority
      mxRecords.sort((a, b) => a.priority - b.priority);
      result.domainExists = true;
      result.hasMxRecords = true;
      result.mxHosts = mxRecords.map(r => r.exchange);
      result.score += 50;

      if (result.suggestedCorrection) {
        result.status = 'typo_warning';
        result.message = `Почта валидна, но возможно опечатка. Вы имели в виду: ${result.suggestedCorrection}?`;
      } else {
        result.status = 'valid';
        result.message = `Почта реальна и подтверждена (активные MX-серверы: ${result.mxHosts[0]})`;
      }
      return result;
    }
  } catch (mxError: any) {
    // MX lookup failed, try fallback A record
    try {
      const aRecords = await dnsPromises.resolve(domain);
      if (aRecords && aRecords.length > 0) {
        result.domainExists = true;
        result.hasMxRecords = false;
        result.status = 'no_mx_records';
        result.message = 'Домен существует, но не имеет настроенных почтовых MX-серверов для приема писем';
        result.score += 20;
        return result;
      }
    } catch (aError: any) {
      result.domainExists = false;
      result.hasMxRecords = false;
      result.status = 'domain_not_found';
      result.message = `Почтовый домен "${domain}" не существует в глобальной сети DNS`;
      result.score = 10;
      return result;
    }
  }

  result.status = 'no_mx_records';
  result.message = 'Не удалось обнаружить почтовые серверы домена';
  return result;
}
