import { createServerApi } from './server';
import { createSampleApi } from './sample';

// The public showcase never reads account tokens or sends API requests.
export const api =
  import.meta.env.MODE === 'showcase' ? createSampleApi() : createServerApi();
