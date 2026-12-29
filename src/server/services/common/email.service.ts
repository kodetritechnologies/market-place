import { formatEmailSubject, maskEmail } from '../../helpers/email.helper.js';
import { logger } from '../../utils/logger.js';

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  previewText: string;
}): Promise<{ delivered: boolean; mode: 'log' }> {
  logger.info('Transactional email dispatched (sandbox logger)', {
    to: maskEmail(params.to),
    subject: formatEmailSubject(params.subject),
    preview: params.previewText,
  });
  return { delivered: true, mode: 'log' };
}
