import { createApi } from './apiFactory';
import { getBaseURL } from './getBaseURL';
import { createKyInstance } from './instance';

const instance = createKyInstance(getBaseURL());

export const api = createApi(instance);
