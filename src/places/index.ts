import type { Place } from '../engine/types';
import { bus } from './bus';
import { classroom } from './classroom';
import { cinema } from './cinema';
import { elevator } from './elevator';
import { library } from './library';

/** Add a new place by writing a file like bus.ts and listing it here. */
export const PLACES: Place[] = [bus, classroom, cinema, elevator, library];
export const getPlace = (id: string): Place => PLACES.find((p) => p.id === id) ?? PLACES[0];
