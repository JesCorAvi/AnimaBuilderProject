/**
 * Esquema Zod estricto para anexos estadísticos de personajes de la Wiki
 * (`src/content/wiki/statblocks/<slug>.json`). Reutiliza `BestiaryEntrySchema`
 * y `BestiaryLoreEntrySchema` directamente para garantizar paridad visual y
 * exportación `.xlsm`/JSON idénticas al Bestiario oficial.
 *
 * Módulo puro (sin React ni DOM).
 */
import { z } from 'zod';
import { BestiaryEntrySchema, BestiaryLoreEntrySchema } from '@/engine/bestiary';
import { WikiStatblockBucketSchema } from './schemas';

export const WikiStatblockOriginSchema = z.enum(['oficial', 'fanmade']);
export type WikiStatblockOrigin = z.infer<typeof WikiStatblockOriginSchema>;

export const WikiAuthorReviewVerdictSchema = z.enum([
  'fiel',
  'parcial',
  'discrepante',
  'sin_evaluar',
]);
export type WikiAuthorReviewVerdict = z.infer<typeof WikiAuthorReviewVerdictSchema>;

export const WikiAuthorReviewSchema = z.object({
  source: z.string().min(1),
  verdict: WikiAuthorReviewVerdictSchema,
  summary: z.string().min(1),
});
export type WikiAuthorReview = z.infer<typeof WikiAuthorReviewSchema>;

export const WikiNpcStatblockFileSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    entry: BestiaryEntrySchema,
    lore: BestiaryLoreEntrySchema.optional(),
    sourceNote: z.string().optional(),
    statblockOrigin: WikiStatblockOriginSchema.default('oficial'),
    authorReview: WikiAuthorReviewSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.statblockOrigin === 'fanmade') {
      if (data.lore !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['lore'],
          message:
            'Una ficha fan-made no puede incluir campo "lore" en el JSON; el lore vive únicamente en el artículo oficial.',
        });
      }
      if (!data.sourceNote || data.sourceNote.trim().length < 5) {
        ctx.addIssue({
          code: 'custom',
          path: ['sourceNote'],
          message: 'Una ficha fan-made exige "sourceNote" no vacío citando el suplemento y página.',
        });
      }
      if (!data.authorReview) {
        ctx.addIssue({
          code: 'custom',
          path: ['authorReview'],
          message:
            'Una ficha fan-made exige "authorReview" explícito (verdict + source + summary).',
        });
      }
    }
    if (data.authorReview && data.authorReview.verdict !== 'sin_evaluar' && !data.authorReview.source.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['authorReview', 'source'],
        message: 'Cuando authorReview.verdict no es "sin_evaluar", "source" debe citar la fuente oficial.',
      });
    }
  });
export type WikiNpcStatblockFile = z.infer<typeof WikiNpcStatblockFileSchema>;

export const WikiStatblockBucketPayloadSchema = z.object({
  bucket: WikiStatblockBucketSchema,
  statblocks: z.record(z.string(), WikiNpcStatblockFileSchema),
});
export type WikiStatblockBucketPayload = z.infer<typeof WikiStatblockBucketPayloadSchema>;
