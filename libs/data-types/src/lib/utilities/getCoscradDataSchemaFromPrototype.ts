import { COSCRAD_DATA_TYPE_METADATA } from '../constants';
import { ClassSchema } from '../types';

export type Ctor<T> = new (...args: unknown[]) => T;

/**
 * Gets the class's `Coscrad Data Type` schema using reflection. Returns an
 * empty schema ({}) if no metadata is found.
 */
 
export default <T extends Record<string, unknown>>(target: object): ClassSchema<T> => {
    const metadata = Reflect.getMetadata(COSCRAD_DATA_TYPE_METADATA, target);

    return metadata || {};
};
