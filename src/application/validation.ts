import { z } from 'zod'
import type { Collections, Kind } from '../domain/entities'
const text=z.string().max(4000),date=z.iso.date(),km=z.number().int().nonnegative().max(100000000)
const evidence=z.string().max(900000).refine(v=>v===''||/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v)).optional()
const schemas={
 incidents:z.object({id:text,date:z.iso.datetime(),km,notes:text.min(8),category:text.min(1),severity:z.enum(['critica','alta','menor']),hasFault:z.literal(true),results:z.record(z.string(),z.literal('falla')),evidence}),
 vehicles:z.object({id:text,plate:z.string().regex(/^[A-Z0-9-]{4,10}$/),brand:text.min(1),model:text.min(1),year:z.number().int().min(1950).max(2100),km}),
 drivers:z.object({id:text,name:text.min(1),vehicleId:text}),
 inspections:z.object({id:text,date:z.iso.datetime(),km,notes:text,hasFault:z.boolean(),results:z.record(z.string(),z.enum(['bien','falla','na'])),evidence}),
 maintenances:z.object({id:text,date:z.iso.datetime(),km,cost:z.number().finite().min(0).max(999999999999),kind:text.min(1),description:text,evidence,workshop:text.optional(),nextDate:z.union([date,z.literal('')]).optional()}),
 faultReviews:z.object({inspectionId:text,status:z.enum(['pendiente','en_revision','atendida']),note:text.min(8)}),
 documents:z.object({id:text,driverId:text.optional(),vehicleId:text.min(1),kind:text.min(1),expires:date,warningDays:z.number().int().min(0).max(365),notes:text,evidence}).refine(v=>v.kind!=='Licencia de conducción'||Boolean(v.driverId)),
 trainings:z.object({id:text,title:text.min(1),date,participants:text.min(1),content:text.min(1),completed:z.boolean(),evidence}).refine(v=>!v.completed||Boolean(v.evidence)),
}
export function validateRecord<K extends Kind>(kind:K,payload:Collections[K]){if(!schemas[kind].safeParse(payload).success)throw Error('Revisa los campos obligatorios, fechas, valores y evidencia del registro.')}
export const inspectionDraft=z.object({entryId:z.uuid(),step:z.number().int().min(0).max(4),km:z.string().max(20),notes:text,results:z.record(z.string(),z.enum(['bien','falla','na'])),evidence:z.string().max(900000)})
export const maintenanceDraft=z.object({entryId:z.uuid(),kind:text,km:z.string().max(20),cost:z.string().max(20),description:text,evidence:z.string().max(900000),workshop:text,nextDate:z.string().max(10)})
