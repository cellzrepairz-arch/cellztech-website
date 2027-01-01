export type UltraPromo = {
  id: string;
  startsOn: string;
  endsOn: string;
  copy: Record<'en'|'pl'|'es'|'uk',{title:string;details:string;terms:string}>;
};
export function chicagoDate(ms:number):string;
export function validatePromos(config:unknown):UltraPromo[];
export function activePromos(config:unknown,now:number):UltraPromo[];
