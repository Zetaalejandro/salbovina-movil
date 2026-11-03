import { useState } from 'react'
export function EvidenceInput({value,onChange}:{value?:string;onChange:(value:string)=>void}){
  const [error,setError]=useState('')
  async function capture(file?:File){
    if(!file)return
    setError('')
    try{
      if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)throw Error('Usa JPG, PNG o WebP de máximo 5 MB.')
      const bitmap=await createImageBitmap(file)
      if(bitmap.width*bitmap.height>30000000){bitmap.close();throw Error('La imagen supera 30 megapíxeles.')}
      const canvas=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height))
      canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale
      canvas.getContext('2d')!.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
      const data=canvas.toDataURL('image/jpeg',0.7)
      if(data.length>900000)throw Error('La foto sigue siendo muy grande. Usa una imagen más pequeña.')
      onChange(data)
    }catch(e){setError(e instanceof Error?e.message:'Imagen no válida.')}
  }
  return <div className="evidence-input"><label className="form-label">Fotografía opcional · máximo 5 MB<input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={e=>{void capture(e.target.files?.[0]);e.target.value=''}}/></label><small>Evita rostros y datos innecesarios. Se elimina metadata al convertir la imagen.</small>{error&&<p role="alert" className="form-error">{error}</p>}{value&&<><img src={value} alt="Evidencia adjunta"/><button type="button" className="secondary-button" onClick={()=>onChange('')}>Quitar foto</button></>}</div>
}
