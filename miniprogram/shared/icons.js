const art={
 hospital:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
 book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
 office:'<path d="M2 9h20L12 3 2 9Zm3 3v6m5-6v6m4-6v6m5-6v6M3 21h18"/>',
 card:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 15h5"/>',
 student:'<path d="m2 8 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-3v8"/>',
 school:'<path d="M2 21h20M5 20V8l7-4 7 4v12M9 21v-6h6v6M8 10h.5m3.5 0h.5m3.5 0h.5M12 4V1h4"/>',
 food:'<path d="M4 3v6q0 3 3 3t3-3V3M7 3v18m12 0V3q-5 2-5 11h5"/>',
 bed:'<path d="M2 18V5m0 10h20v5m-20-2v2m0-5h20v-3q0-3-3-3h-7v6"/><circle cx="7" cy="10.5" r="2.5"/>',
 gate:'<path d="M4 21V7h16v14M8 21V11h8v10M2 7h20L12 3 2 7Z"/>',
 sport:'<circle cx="12" cy="12" r="9.5"/><path d="M2 12h20M12 2v20M5 5q8 7 0 14M19 5q-8 7 0 14"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 all:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 spark:'<path d="M10 4q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9ZM19 1v6m-3-3h6"/>',
 nav:'<path d="m3 10 18-7-7 18-3-8-8-3Z" fill="currentColor"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',back:'<path d="m14 5-7 7 7 7"/>',
 right:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 target:'<circle cx="12" cy="12" r="7.5"/><path d="M2 12h3m14 0h3M12 2v3m0 14v3"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
 info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.5"/>',
 layers:'<path d="M2 8 12 3l10 5-10 5L2 8Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
 arrow:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
 link:'<path d="M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13q2 0 2-2v-7M10 14 21 3m-7 0h7v7"/>',
 phone:'<path d="M5 3h3l2 5-2 2q2 4 6 6l2-2 5 2v3q0 2-3 2C12 21 3 12 3 6q0-3 2-3Z"/>',
 walk:'<circle cx="14" cy="4" r="2"/><path d="m5 13 2-4 5-2 3 4 4 1m-7-5-2 7 5 3 1 5M5 21l4-4 1-3"/>',
 camera:'<path d="M9 4h6l2 3h4v13H3V7h4Z"/><circle cx="12" cy="13" r="4"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 swap:'<path d="M4 8h16l-4-4m4 12H4l4 4"/>',
 map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
 qr:'<path d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM14 14h2v2h-2zM20 13v4m-7 4h4m4-1v1"/>',
 flight:'<path fill="currentColor" stroke="none" d="M12 23C9 20 2.6 14 2.6 9.6a9.4 9.4 0 0 1 18.8 0C21.4 14 15 20 12 23Z"/><path fill="#fff" stroke="none" transform="rotate(28 12 10)" d="M12 3.1c-.8 0-1.1 1.7-1.1 2.5v2.2L5.5 11v1.3l5.4-1.6v3l-1.8 1.6v.9l2.9-.8 2.9.8v-.9l-1.8-1.6v-3l5.4 1.6V11l-5.4-3.2V5.6c0-.8-.3-2.5-1.1-2.5Z"/>',
 logo:'<path fill="currentColor" stroke="none" d="M12 23C9 20 2.6 14 2.6 9.6a9.4 9.4 0 0 1 18.8 0C21.4 14 15 20 12 23Z"/><path fill="white" stroke="none" d="M6.3 6.6q2.4-.6 5 1v7q-2.6-1.6-5-1Zm11.4 0q-2.4-.6-5 1v7q2.6-1.6 5-1Z"/>'
}
function svg(name,color='currentColor'){
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+art[name].replace(/currentColor/g,color)+'</svg>'
}
module.exports={art,svg}
