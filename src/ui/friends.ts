// Neighborhood children illustrated as warm, inked picture-book portraits.
const children = [
  { skin:'#75452f', shade:'#5d3526', hair:'#30251e', shirt:'#ad6e50', style:'afro', bg:'#d9c99d' },
  { skin:'#b9784f', shade:'#96603e', hair:'#3e2923', shirt:'#7e9270', style:'curly', bg:'#e5d2ad' },
  { skin:'#e0b58c', shade:'#c39770', hair:'#34302b', shirt:'#9485a3', style:'bob', bg:'#d5cbb0' },
  { skin:'#f0d0aa', shade:'#d3ae87', hair:'#a66f43', shirt:'#7d9690', style:'short', bg:'#e2c5a5' },
];

export function friendsMarkup(): string {
  const portraits=children.map((ch,i)=>{
    let back='',front='';
    if(ch.style==='afro'){
      back='<path d="M8 25 Q3 18 9 14 Q8 6 16 7 Q21 1 27 5 Q35 3 37 11 Q45 14 40 21 Q44 29 36 32 L12 33Z" fill="'+ch.hair+'" stroke="#513827" stroke-width="1.2"/><path d="M11 17 Q13 11 17 12 M20 8 Q24 7 26 10 M32 10 Q36 13 35 16 M37 23 L39 25 M10 25 L12 28" fill="none" stroke="#70513a" stroke-width="1.3" stroke-linecap="round"/>';
      front='<path d="M13 21 Q13 11 24 12 Q34 11 35 21 Q29 17 27 16 Q20 19 13 21Z" fill="'+ch.hair+'"/>';
    }else if(ch.style==='curly'){
      back='<path d="M13 18 Q5 22 10 28 Q5 34 13 36 Q18 32 15 27 M35 18 Q43 22 38 28 Q43 34 35 36 Q30 32 33 27" fill="'+ch.hair+'" stroke="#513827" stroke-width="2"/><path d="M9 23 L13 24 M35 24 L39 23" stroke="#c99d59" stroke-width="2.5"/>';
      front='<path d="M12 23 Q9 9 20 10 Q25 5 30 10 Q39 10 36 24 L31 16 Q23 19 18 15Z" fill="'+ch.hair+'" stroke="#513827" stroke-width="1"/>';
    }else if(ch.style==='bob'){
      back='<path d="M11 35 L11 21 Q11 8 24 8 Q37 8 37 21 L37 35 Q32 37 30 33 L17 33 Q14 37 11 35Z" fill="'+ch.hair+'" stroke="#513827" stroke-width="1.2"/>';
      front='<path d="M12 23 L13 14 Q24 6 35 14 L36 23 L31 17 L14 18Z" fill="'+ch.hair+'"/><path d="M30 12 L35 10 L35 15Z" fill="#c58b70"/>';
    }else{
      front='<path d="M12 23 Q10 8 25 9 Q37 9 36 23 L31 16 Q22 18 17 15 L14 23Z" fill="'+ch.hair+'" stroke="#513827" stroke-width="1"/><path d="M18 13 Q24 10 30 13" fill="none" stroke="#c99a65" stroke-width="1.5"/>';
    }
    return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><defs><clipPath id="friend-'+i+'"><circle cx="24" cy="24" r="22"/></clipPath></defs><circle cx="24" cy="24" r="23" fill="#f4e5c5" stroke="#795332" stroke-width="1.5"/><g clip-path="url(#friend-'+i+')"><circle cx="24" cy="24" r="21" fill="'+ch.bg+'"/>'+back+
      '<path d="M8 48 Q10 35 24 35 Q38 35 40 48Z" fill="'+ch.shirt+'" stroke="#513827" stroke-width="1.2"/>'+
      '<path d="M18 36 L24 41 L30 36 M15 47 L17 40 M33 47 L31 40" fill="none" stroke="#f1dfb8" stroke-width="1.5"/>'+
      '<circle cx="12.5" cy="24" r="2.5" fill="'+ch.skin+'"/><circle cx="35.5" cy="24" r="2.5" fill="'+ch.skin+'"/>'+
      '<path d="M13 22 Q13 12 24 12 Q35 12 35 22 L34 28 Q31 36 24 36 Q16 35 14 28Z" fill="'+ch.skin+'" stroke="#513827" stroke-width="1.1"/>'+
      '<path d="M32 25 Q32 32 25 34" fill="none" stroke="'+ch.shade+'" stroke-width="2" stroke-linecap="round"/>'+front+
      '<ellipse cx="19.5" cy="24" rx="1.5" ry="2" fill="#30251f"/><ellipse cx="28.5" cy="24" rx="1.5" ry="2" fill="#30251f"/>'+
      '<circle cx="19.9" cy="23.4" r=".5" fill="#fff3d4"/><circle cx="28.9" cy="23.4" r=".5" fill="#fff3d4"/>'+
      '<ellipse cx="16.5" cy="28" rx="2.5" ry="1.4" fill="#c77e60" opacity=".65"/><ellipse cx="31.5" cy="28" rx="2.5" ry="1.4" fill="#c77e60" opacity=".65"/>'+
      '<path d="M20 29 Q24 34 28.5 29Z" fill="#fff0d0" stroke="#513827" stroke-width="1" stroke-linejoin="round"/>'+
      '</g><circle cx="24" cy="24" r="21" fill="none" stroke="#f4e5c5" stroke-width="1" stroke-dasharray="2 2"/></svg>';
  }).join('');
  return '<div class="friends" role="img" aria-label="Cinnamon\'s diverse neighborhood friends">'+portraits+'<span>A cozy world for every little friend</span></div>';
}
