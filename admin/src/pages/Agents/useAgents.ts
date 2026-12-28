import { useListAgentsQuery } from '../../api';
import type { DeliveryAgentView } from '../../contract';

const NONE: DeliveryAgentView[] = [];

/** Every delivery partner (on and off duty) for pickers and names: one request, shared by the pages. */
export function useAgents(skip = false): DeliveryAgentView[] {
  return useListAgentsQuery({ limit: 100 }, { skip }).data?.items ?? NONE;
}
