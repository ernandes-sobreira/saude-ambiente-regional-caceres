/* Cobertura observada: SIH e SIM não terminam no mesmo ano.
 * Não confundir valores iniciais do arquivo mesclado com zeros observados.
 */
const SAUDE_COBERTURA = (() => {
  const D=window.DADOS;
  const R=D.resumo;
  const start=R.ano_min, endSIH=R.ano_max, endSIM=R.ano_max_obito;
  const end=sis=>sis==='sih'?endSIH:sis==='sim'?endSIM:Math.min(endSIH,endSIM);
  const anos=sis=>Array.from({length:Math.max(0,end(sis)-start+1)},(_,i)=>start+i);
  const periodo=sis=>start+'–'+end(sis);
  const anosSih=new Map();
  function observadosSIH(cod,grupo){
    const key=cod+'|'+grupo;
    if(!anosSih.has(key)){
      const rows=((D.saude_mensal[cod]||{})[grupo])||[];
      anosSih.set(key,new Set(rows.filter(r=>Number.isFinite(r[2])).map(r=>Number(r[0]))));
    }
    return anosSih.get(key);
  }
  function valor(cod,grupo,ano,sis){
    ano=Number(ano);
    if(ano<start || ano>end(sis))return null;
    const v=((D.saude_anual[cod]||{})[grupo]||{})[ano];
    const sih=ano<=endSIH && observadosSIH(cod,grupo).has(ano) && Number.isFinite(v?.sih)?v.sih:null;
    // obitos_anual é a fonte SIM independente: o objeto combinado tem zeros
    // por padrão que não representam uma observação de mortalidade.
    const simSerie=((D.obitos_anual[cod]||{})[grupo])||{};
    const sim=ano<=endSIM && Object.prototype.hasOwnProperty.call(simSerie,ano) && Number.isFinite(simSerie[ano])?simSerie[ano]:null;
    if(sis==='sih')return sih;
    if(sis==='sim')return sim;
    // Soma dos componentes disponíveis na janela comum; alguns agravos
    // existem apenas no SIH. Não imputar o componente ausente como observado.
    return sih==null&&sim==null?null:(sih??0)+(sim??0);
  }
  function agregar(cods,grupos,sis){
    const out={};
    for(const a of anos(sis)){
      let total=0,observados=0;
      for(const cod of cods)for(const grupo of grupos){
        const v=valor(cod,grupo,a,sis);
        if(v!=null){total+=v;observados++;}
      }
      if(observados)out[a]=total;
    }
    return out;
  }
  function serie(cod,grupo,sis){return agregar([cod],[grupo],sis);}
  return {end,anos,periodo,valor,agregar,serie};
})();
