/* Referências de apresentação jurídica, revisão 27/12/2026. A base de resultados e o índice não são recalculados.
 * Resolução CONAMA 506/2024, art. 4, PI-2 vigente desde 01/01/2025, Anexo I.
 * https://conama.mma.gov.br/index.php?id=756&option=com_sisconama&view=atonormativo
 */
(function(){
 const m=window.DADOS.meta;
 Object.assign(m.referencias,{CONAMA_PM25:17,CONAMA_PM10:35});
 const ref=m.legislacao.find(x=>x.sigla==='CONAMA 491/2018');
 if(ref)Object.assign(ref,{sigla:'CONAMA 506/2024',resumo:'Estabelece padrões nacionais de qualidade do ar. PI-2 desde 01/01/2025: PM2.5 ≤ 17 e PM10 ≤ 35 µg/m³ em média anual. PI-1 histórico: 20 e 40; padrão final de 5 e 15 tem data de vigência a definir. Comparar dados históricos com PI-2 não certifica conformidade atual.',url:'https://conama.mma.gov.br/index.php?id=756&option=com_sisconama&view=atonormativo'});
 const oms=m.legislacao.find(x=>x.sigla==='OMS / WHO 2021');
 if(oms)oms.resumo='Recomenda PM2.5 ≤ 5 µg/m³ e PM10 ≤ 15 µg/m³ (média anual). São diretrizes de saúde, não um certificado de conformidade legal.';
})();
