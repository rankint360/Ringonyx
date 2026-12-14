export async function streamCSV(res,{fields,rows},filename='ringonyx-export.csv'){
 const cell=value=>'"'+String(value??'').replaceAll('"','""').replace(/^(\s*[=+@-])/,'\'$1')+'"';
 res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="'+filename+'"','Cache-Control':'no-store'});
 async function write(row){if(res.destroyed)return false;if(!res.write(row.map(cell).join(',')+'\r\n'))await new Promise(resolve=>{const done=()=>{res.off('drain',done);res.off('close',done);res.off('error',done);resolve();};res.once('drain',done);res.once('close',done);res.once('error',done);});return !res.destroyed;}
 try{if(await write(fields))for(const row of rows){if(!await write(fields.map(f=>row[f])))break;}}finally{rows.return?.();}res.end();
}
