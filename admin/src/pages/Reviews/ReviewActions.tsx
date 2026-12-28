import { Button, Stack } from '@mui/material';
import { useState } from 'react';
import { useAccess } from '../../access/access';
import { useRemoveReviewMutation, useSetReviewHiddenMutation } from '../../api';
import { ConfirmDialog } from '../../components/common';
import type { ReviewView } from '../../contract';

/** Hide / show a review, or remove it (asks first). The boutique's rating follows on the server. */
export function ReviewActions({ review }: { review: ReviewView }) {
  const access = useAccess();
  const [setHidden, hiding] = useSetReviewHiddenMutation();
  const [removeReview] = useRemoveReviewMutation();
  const [confirm, setConfirm] = useState(false);
  // Hooks first; then hide the buttons from an admin who can't moderate (the server refuses anyway).
  if (access.loaded && !access.can('reviews', 'edit')) return null;
  return (
    <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }} onClick={e => e.stopPropagation()}>
      <Button size="small" disabled={hiding.isLoading} onClick={() => void setHidden({ orderId: review.orderId, hidden: !review.hidden }).unwrap().catch(() => undefined)}>
        {review.hidden ? 'Show' : 'Hide'}
      </Button>
      <Button size="small" color="error" onClick={() => setConfirm(true)}>Remove</Button>
      <ConfirmDialog
        open={confirm}
        title={`Remove ${review.customerName}’s review?`}
        message="Her stars and words are cleared for good and the boutique’s rating is worked out again. To only stop showing it, hide it instead."
        confirmLabel="Remove"
        danger
        onClose={() => setConfirm(false)}
        onConfirm={() => void removeReview({ orderId: review.orderId }).unwrap().catch(() => undefined)}
      />
    </Stack>
  );
}
