export const nutrientFields=[['calories','Calorias','kcal'],['protein','Proteína','g'],['carbs','Carboidratos','g'],['fat','Gorduras','g'],['fiber','Fibras','g']];
export const hasNutrient=(row,key)=>typeof row[key]==='number'&&Number.isFinite(row[key]);
export function nutritionTotals(rows){return Object.fromEntries(nutrientFields.map(([key])=>[key,{value:rows.reduce((total,r)=>total+(hasNutrient(r,key)?r[key]:0),0),known:rows.filter(r=>hasNutrient(r,key)).length,count:rows.length}]))}
export function scaledNutrition(row,factor=1){return Object.fromEntries(nutrientFields.filter(([key])=>hasNutrient(row,key)).map(([key])=>[key,Math.round(row[key]*factor*100)/100]))}
export function macroLine(row){return nutrientFields.filter(([key])=>hasNutrient(row,key)).map(([key,,unit])=>`${Number(row[key]).toLocaleString('pt-BR',{maximumFractionDigits:1})} ${unit}${key==='calories'?'':' '+{protein:'P',carbs:'C',fat:'G',fiber:'F'}[key]}`).join(' · ')}
