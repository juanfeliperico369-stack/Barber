// Qué puntos de la malla forman cada rasgo del dibujo.
export const OVALO = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
export const OJO_I = [[33,246,161,160,159,158,157,173,133],[133,155,154,153,145,144,163,7,33]];
export const OJO_D = [[362,398,384,385,386,387,388,466,263],[263,249,390,373,374,380,381,382,362]];
export const CEJA_I = [70,63,105,66,107,55,65,52,53,46];
export const CEJA_D = [336,296,334,293,300,276,283,282,295,285];
export const LABIO_A = [61,185,40,39,37,0,267,269,270,409,291];
export const LABIO_B = [291,375,321,405,314,17,84,181,91,146,61];
export const LABIO_M = [78,191,80,81,82,13,312,311,310,415,308];
export const NARIZ = [48,64,98,97,2,326,327,294,278];
export const INDICES = [...new Set([...OVALO, ...OJO_I.flat(), ...OJO_D.flat(), ...CEJA_I, ...CEJA_D, ...LABIO_A, ...LABIO_B, ...LABIO_M, ...NARIZ, 168, 6, 1, 4])];
