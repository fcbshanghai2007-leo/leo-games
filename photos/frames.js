/* Tags, cute frames and the tap-to-enlarge window, shared by the photo wall and the timeline. */
const TAGS = {
  smile:{icon:'😆',zh:'开心大笑',en:'Big smiles',stickers:['🌈','💛']},
  funny:{icon:'🤪',zh:'搞怪',en:'Silly',stickers:['🤪','🎈']},
  barca:{icon:'⚽',zh:'巴萨',en:'Barça',stickers:['⚽','💙']},
  moody:{icon:'🥺',zh:'小情绪',en:'Big feelings',stickers:['💧','🍭']},
  dress:{icon:'🦸',zh:'变装',en:'Dress-up',stickers:['🦸','⚡']},
  play:{icon:'🎡',zh:'出去玩',en:'Out and about',stickers:['🎡','⭐']},
  party:{icon:'🎂',zh:'过节生日',en:'Celebrations',stickers:['🎉','🎁']},
  together:{icon:'🤗',zh:'合影',en:'Together',stickers:['💕','🤗']},
  daily:{icon:'🏠',zh:'日常',en:'Everyday',stickers:['🏠','🍪']},
  baby:{icon:'👶',zh:'宝宝时期',en:'Baby days',stickers:['🍼','🧸']},
};
const monthName=d=>new Date(d+'-01T00:00').toLocaleDateString(lang==='zh'?'zh-CN':'en-US',{year:'numeric',month:'long'});
function picHTML(p){
  const i=PHOTOS.indexOf(p),tag=p.tags&&p.tags[0],s=tag?TAGS[tag].stickers:['⭐','🎀'],f=tag==='barca'?4:[0,1,2,3,5,6][i%6];
  const cap=p[lang]||(p.date?monthName(p.date):'');
  return `<button class="pic f${f}" data-i="${i}"><i>${s[0]}</i><img src="${PHOTO_DIR+p.src}" alt="${cap}" loading="lazy" style="object-position:${p.pos||'50% 30%'}"><i>${s[1]}</i><b>${cap}</b></button>`;
}
const big=document.getElementById('big');
document.addEventListener('click',e=>{
  const b=e.target.closest('.pic');
  if(b){const p=PHOTOS[b.dataset.i],c=[p[lang],p.date&&monthName(p.date),...(p.tags||[]).map(t=>TAGS[t].icon+TAGS[t][lang])].filter(Boolean).join(' · ');
    document.getElementById('bigImg').src=PHOTO_DIR+p.src;document.getElementById('bigImg').alt=document.getElementById('bigCap').textContent=c;big.showModal();}
  else if(e.target===big||e.target.id==='close')big.close();
});
