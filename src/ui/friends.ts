// Friendly neighborhood children, drawn locally as inline SVG.
const children = [
  { skin:'#75452f', hair:'#2d211e', shirt:'#ef8d72', style:'afro' },
  { skin:'#b9784f', hair:'#3e2923', shirt:'#8fcbb8', style:'curly' },
  { skin:'#e8bd91', hair:'#292b35', shirt:'#b5a0e4', style:'bob' },
  { skin:'#f5d5b8', hair:'#b9783e', shirt:'#8fc5e5', style:'short' },
];

export function friendsMarkup(): string {
  const portraits=children.map(ch=>{
    let back='', front='';
    if(ch.style==='afro'){
      back=`<circle cx="24" cy="21" r="18" fill="${ch.hair}"/>`;
      front=`<path d="M13 20 Q14 8 24 10 Q35 8 35 21 Q29 14 24 16 Q18 14 13 20Z" fill="${ch.hair}"/>`;
    }else if(ch.style==='curly'){
      back=`<path d="M13 20 Q7 29 12 36 L18 33 M35 20 Q41 29 36 36 L30 33" fill="${ch.hair}" stroke="${ch.hair}" stroke-width="5" stroke-linecap="round"/>`;
      front=`<path d="M12 23 Q9 9 20 10 Q25 5 30 10 Q39 10 36 24 L31 16 Q23 19 18 15Z" fill="${ch.hair}"/>`;
    }else if(ch.style==='bob'){
      back=`<path d="M11 35 L11 21 Q11 8 24 8 Q37 8 37 21 L37 35Z" fill="${ch.hair}"/>`;
      front=`<path d="M12 23 L13 14 Q24 6 35 14 L36 23 L31 17 L14 18Z" fill="${ch.hair}"/>`;
    }else{
      front=`<path d="M12 23 Q10 8 25 9 Q37 9 36 23 L31 16 Q22 18 17 15 L14 23Z" fill="${ch.hair}"/>`;
    }
    return `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="24" fill="#fff1d8"/>${back}<path d="M9 48 Q10 35 24 35 Q38 35 39 48Z" fill="${ch.shirt}"/><circle cx="24" cy="23" r="12" fill="${ch.skin}"/>${front}<circle cx="19.5" cy="24" r="1.4" fill="#30251f"/><circle cx="28.5" cy="24" r="1.4" fill="#30251f"/><path d="M19.5 28.5 Q24 33 28.5 28.5" fill="none" stroke="#432c24" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }).join('');
  return `<div class="friends" role="img" aria-label="Cinnamon's diverse neighborhood friends">${portraits}<span>A cozy world for every little friend</span></div>`;
}
