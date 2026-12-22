(()=>{
const icons={
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
bookmark:'M6 3.5h12v17l-6-4-6 4z', search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15.3 15.3 21 21',
next:'m9 6 6 6-6 6',prev:'m15 6-6 6 6 6', down:'m6 9 6 6 6-6',
arrow:'M4 12h16l-6-6m6 6-6 6', go:'M6 18 18 6M7 6h11v11',
calc:'M6 2.5h12a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V4A1.5 1.5 0 0 1 6 2.5ZM8 6h8v3H8zM8 13h.2m3.7 0h.2m3.7 0h.2M8 17h.2m3.7 0h.2m3.7 0h.2',
check:'m4 13 5 5L20 6',close:'M6 6l12 12M6 18 18 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
wave:'M2 13h4l3-9 5 16 3-10 2 3h3', step:'M5 5l10 7-10 7zM19 5v14', play:'M6 4.5v15l13-7.5z', pause:'M7 5h3v14H7zM15 5h3v14h-3z',
reset:'M3.8 10a8.4 8.4 0 1 1 1.9 8M3.8 4v6h6',list:'M9 6h12M9 12h12M9 18h12M3 6h.5M3 12h.5M3 18h.5',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',map:'M3 9h6v6H3zM15 3h6v6h-6zM15 15h6v6h-6zM9 12h3M15 6h-3v12h3',
paper:'M6 3h8l5 5v13H5V3zM14 3v6h5M9 12h6M9 16h6',light:'M9 18h6M10 21h4M9 15c0-2-4-3-4-7a7 6 0 1 1 14 0c0 4-4 5-4 7',
data:'M4 3h16v18H4zM8 8h8M8 12h8M8 16h5',
edit:'M4 20l1-5L17 3l4 4-12 12zM14 6l4 4M14 20h7',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
download:'M12 3v12l-5-5m5 5 5-5M4 15v5h16v-5',upload:'M12 16V4L7 9m5-5 5 5M4 15v5h16v-5',shuffle:'M3 6h3c6 0 6 12 12 12h3l-3-3m3 3-3 3M3 18h3c6 0 6-12 12-12h3l-3-3m3 3-3 3',
expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
circuit:'M4 4h6v6H4zM14 14h6v6h-6zM4 20v-6h6v6zM10 7h7v7M10 17h4'
}
window.ic=(name,size=18,fill=false)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85"><path d="'+icons[name]+'"/></svg>';
function box(x,y,w,h,r=4,f='.1'){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="currentColor" fill-opacity="'+f+'"/>'}
function txt(x,y,t,s=12,o=1){return '<text x="'+x+'" y="'+y+'" font-family="Consolas,monospace" text-anchor="middle" font-size="'+s+'" font-weight="bold" fill="currentColor" stroke="none" opacity="'+o+'">'+t+'</text>'}
const chips=[
'',
[...'101100100110'].map((v,i)=>txt(13+i%4*20,17+Math.floor(i/4)*21,v,19,v==1?1:.46)).join(''),
box(10,11,66,44,3,.05)+'<path d="M26.5 11v44M43 11v44M59.5 11v44M10 33h66M10 22h66M10 44h66" opacity=".55"/>'+box(14,14,42,16,7,.22)+box(46,25,27,27,7,.2),
'<path d="M3 21h19M3 43h19M61 32h21M22 12h19a20 20 0 0 1 0 40H22z" fill="currentColor" fill-opacity=".10"/>'+txt(39,38,'&amp;',19),
'<path d="M3 16h21M3 31h21M3 46h21M63 23h20M63 39h20"/>'+box(24,7,39,49,6)+txt(43,37,'Σ',21),
'<path d="M4 20h18M4 43h18l8-5-8-5M64 20h18M70 43h12"/><circle cx="67" cy="43" r="3"/>'+box(22,7,42,49,4)+txt(32,24,'D')+txt(54,24,'Q'),
'<path opacity=".35" d="M12 4v56M48 4v56" stroke-dasharray="3 4"/><path class="wave-left" d="M3 10V26"/><path class="wave-zero" d="M3 26H82"/><path class="wave-left" d="M3 38V54"/><path class="wave-zero" d="M3 54H82"/><path d="M3 26h9V10h18v16h18V10h18v16h16M3 54h9V38h36v16h34" stroke-width="3"/>',
'<path d="M23 4v56M36 4v56M49 4v56M62 4v56M10 19h66M10 32h66M10 45h66"/><rect x="16" y="10" rx="5" width="53" height="44" fill="#fafbff"/>'+box(17,11,51,42,5,.1)+box(27,21,31,22,3,.12),
'<path d="M4 33C18 -6 29 3 43 32S67 69 82 29" stroke-dasharray="3.5 3" opacity=".7"/><path d="M4 33h9V18h10V9h9v11h9v12h9v12h10v11h10v-9h9V33h5" stroke-width="2.8"/>'
]
window.art=n=>'<svg class="art" viewBox="0 0 86 64" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+chips[n]+'</svg>';
})()
