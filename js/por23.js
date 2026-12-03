// 2·3장 등장인물 초상화 등록 (v1)
Object.assign(SPEAK,{
 yuhwa:['유화 부인','p_yuhwa'],oi:['오이','p_oi'],mari:['마리','p_mari'],hyeopbo:['협보','p_hyeopbo'],haeryeon:['해련 공주','p_haeryeon'],
 geomppul:['검은 뿔','p_geomppul'],soegamyeon:['쇠가면','p_soegamyeon'],geomhwal:['검활','p_geomhwal'],heukmadu:['흑마두','p_heukmadu'],
 eomsu:['엄수','p_eomsu'],pibaltop:['피발톱','p_pibaltop'],dueolgul:['두얼굴','p_dueolgul'],yangjin:['한나라 대장군 양진','p_yangjin'],
 gongsongang:['요동 태수 공손강','p_gongsongang'],sungang:['수군 제독 손강','p_sungang'],taru:['타루','p_taru'],sol:['솔','p_sol'],soi:['천군 소이','p_soi'],
 yahwa:['흑무녀 야화','p_yahwa'],bineulson:['비늘손','p_bineulson'],heukma:['흑마','p_heukma'],eunsasul:['은사슬','p_eunsasul'],bakjwi:['박쥐','p_bakjwi']});
['yuhwa','oi','mari','hyeopbo','haeryeon','geomppul','soegamyeon','geomhwal','heukmadu','eomsu','pibaltop','dueolgul','yangjin','gongsongang','sungang','taru','sol','yahwa','bineulson','heukma','eunsasul','bakjwi','soi'].forEach(k=>ST_KEYS.add(k));
/* 낱개 주소 등록 (카드·대화 반신에서 ASSET_LIST로 찾음 — 그림판이 가로채서 보여 줌) */
['yuhwa','oi','mari','hyeopbo','haeryeon','geomppul','soegamyeon','geomhwal','heukmadu','eomsu','pibaltop','dueolgul','yangjin','gongsongang','sungang','taru','sol','yahwa','bineulson','heukma','eunsasul','bakjwi','soi']
 .forEach(k=>{for(const [p,e] of [['p_','jpg'],['pl_','jpg'],['st_','webp']]){const id=p+k;if(!ASSET_LIST[id]){ASSET_LIST[id]=`assets/${id}.${e}`;if(p!=='st_'){const im=new Image();im.onload=()=>{IMG[id]=im};im.src=ASSET_LIST[id]}}}});
