import { ShimmerGroup } from '../feedback/Shimmer';
import { ScratchCardSkeleton } from '../feedback/skeletons';

/** A scratch-card outline that softly pulses while her cards load. */
export function ScratchCardShimmer() {
  return (
    <ShimmerGroup label="Loading your scratch cards">
      <ScratchCardSkeleton />
    </ShimmerGroup>
  );
}
