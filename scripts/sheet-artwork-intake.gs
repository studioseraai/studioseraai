// Deploy as a PRIVATE, standalone Apps Script project owned by the gallery.
// Script Properties: SERAAI_SHEET_ID, SERAAI_SHEET_TOKEN, SERAAI_INTAKE_URL.
// Never put these properties in cells or share this script project with sheet editors.
function syncReadyArtworks(){
 const lock=LockService.getScriptLock();if(!lock.tryLock(1000))return;
 try{
  const props=PropertiesService.getScriptProperties();
  const id=props.getProperty('SERAAI_SHEET_ID'),token=props.getProperty('SERAAI_SHEET_TOKEN'),url=props.getProperty('SERAAI_INTAKE_URL');
  if(!id||!token||!url||!/^https:\/\//.test(url))throw Error('Missing sync configuration');
  const sheet=SpreadsheetApp.openById(id).getSheetByName('Artwork Entry');
  if(!sheet)throw Error('Artwork Entry tab missing');
  const expected=['Submit','Old Inventory No.','Artist Name','Artwork Title','Medium','Surface','Width (cm)','Height (cm)','Style','Theme','Year','Price (PKR)','Location','Availability','Condition','Ownership','Notes','SS ID','Sync Status','Sync Message','Synced At'];
  const headers=sheet.getRange(1,1,1,21).getDisplayValues()[0];
  if(headers.some((v,i)=>v!==expected[i]))throw Error('Artwork Entry headers changed');
  const n=sheet.getLastRow()-1;if(n<1)return;
  const vals=sheet.getRange(2,1,n,21).getValues(), display=sheet.getRange(2,1,n,21).getDisplayValues();
  const fields=['legacyInventoryId','artist','title','medium','surface','width','height','style','theme','year','price','location','status','condition','ownership','notes'];
  let count=0;
  for(let i=0;i<n&&count<25;i++){
   if(String(vals[i][0]).trim()!=='Ready'||vals[i][17]||vals[i][18]==='Synced')continue;
   count++;
   const row={};fields.forEach((f,j)=>row[f]=j===0?display[i][j+1]:String(vals[i][j+1]??'').trim());
   if(vals.filter((v,j)=>String(display[j][1]).trim().toLowerCase()===row.legacyInventoryId.trim().toLowerCase()).length>1){
    sheet.getRange(i+2,19,1,2).setValues([['Error','Duplicate Old Inventory No. in sheet']]);continue;
   }
   let out;
   try{
    const response=UrlFetchApp.fetch(url,{method:'post',contentType:'application/json',headers:{'x-intake-token':token},payload:JSON.stringify({source:id,row}),muteHttpExceptions:true,followRedirects:false});
    out=JSON.parse(response.getContentText());
    if(response.getResponseCode()!==200)out={status:'Error',message:out.error||'Sync request failed'};
   }catch(e){out={status:'Error',message:'Connection failed; retry after checking status'};}
   // Avoid writing into another row if someone edits/sorts while the request is in flight.
   const current=sheet.getRange(i+2,1,1,17).getDisplayValues()[0];
   if(current.some((v,j)=>v!==display[i][j]))continue;
   const ok=out.status==='Synced'&&/^SS-[0-9]+$/.test(out.ssId||'');
   sheet.getRange(i+2,18,1,4).setValues([[ok?out.ssId:'',ok?'Synced':'Error',String(out.message||'Unexpected response').slice(0,250),ok?new Date():'']]);
  }
 }finally{lock.releaseLock();}
}
function installIntakeTrigger(){
 ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='syncReadyArtworks').forEach(t=>ScriptApp.deleteTrigger(t));
 ScriptApp.newTrigger('syncReadyArtworks').timeBased().everyMinutes(5).create();
}
